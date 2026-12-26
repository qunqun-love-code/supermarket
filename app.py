from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import date, timedelta
from pathlib import Path

from fastapi import Body, FastAPI, HTTPException, Query
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from db import initialize, session
from entities import ENTITIES, table_for, validate
from service import adjust_stock, create_purchase, create_sale, require_row

ROOT = Path(__file__).resolve().parent


@asynccontextmanager
async def lifespan(app):
    initialize()
    yield


app = FastAPI(title='连锁超市管理系统', lifespan=lifespan)


@app.exception_handler(ValueError)
async def value_error(request, exc):
    return JSONResponse(status_code=400, content={'detail': str(exc)})


@app.get('/api/config')
def config():
    return ENTITIES


@app.get('/api/lookups')
def lookups():
    with session() as db:
        result = {kind: db.all(f'SELECT * FROM {table_for(kind)} ORDER BY id') for kind in ENTITIES}
        return result


@app.get('/api/entities/{kind}')
def list_entities(kind: str):
    table = table_for(kind)
    with session() as db:
        return db.all(f'SELECT * FROM {table} ORDER BY id DESC')


@app.post('/api/entities/{kind}')
def add_entity(kind: str, payload: dict = Body(...)):
    table = table_for(kind)
    with session(write=True) as db:
        values = validate(db, kind, payload)
        return {'id': db.insert(table, values)}


@app.put('/api/entities/{kind}/{row_id}')
def update_entity(kind: str, row_id: int, payload: dict = Body(...)):
    table = table_for(kind)
    with session(write=True) as db:
        require_row(db, table, row_id, '记录')
        values = validate(db, kind, payload, row_id)
        assignments = ', '.join(f'{key} = ?' for key in values)
        db.execute(f'UPDATE {table} SET {assignments} WHERE id = ?', [*values.values(), row_id])
        return {'id': row_id}


@app.delete('/api/entities/{kind}/{row_id}')
def delete_entity(kind: str, row_id: int):
    table = table_for(kind)
    with session(write=True) as db:
        require_row(db, table, row_id, '记录')
        db.execute(f'DELETE FROM {table} WHERE id = ?', (row_id,))
    return {'ok': True}


def scope(store_id, column='store_id'):
    if store_id is None:
        return '', []
    if store_id < 1:
        raise ValueError('门店编号不正确')
    return f' AND {column} = ?', [store_id]


@app.get('/api/inventory')
def inventory(store_id: int | None = None):
    clause, params = scope(store_id)
    with session() as db:
        return db.all('SELECT * FROM v_inventory WHERE 1=1' + clause + ' ORDER BY quantity, id', params)


@app.get('/api/movements')
def movements(store_id: int | None = None):
    clause, params = scope(store_id, 'm.store_id')
    with session() as db:
        rows = db.all('SELECT m.*, s.name AS store_name, p.name AS product_name FROM stock_movements m '
                      'JOIN stores s ON s.id = m.store_id JOIN products p ON p.id = m.product_id '
                      'WHERE 1=1' + clause + ' ORDER BY m.id DESC', params)
        return rows[:500]


@app.post('/api/inventory/adjust')
def inventory_adjust(payload: dict = Body(...)):
    with session(write=True) as db:
        return {'quantity': adjust_stock(db, payload)}


@app.post('/api/orders/{kind}')
def add_order(kind: str, payload: dict = Body(...)):
    if kind not in ('sales', 'purchases'):
        raise HTTPException(404, '订单类型不存在')
    with session(write=True) as db:
        order_id = (create_sale if kind == 'sales' else create_purchase)(db, payload)
        return {'id': order_id}


@app.get('/api/orders/{kind}')
def list_orders(kind: str, store_id: int | None = None):
    clause, params = scope(store_id, 'o.store_id')
    with session() as db:
        if kind == 'sales':
            return db.all('SELECT o.* FROM v_sales o WHERE 1=1' + clause + ' ORDER BY o.created_at DESC, o.id DESC', params)
        if kind == 'purchases':
            return db.all('SELECT o.*, s.name AS store_name, p.name AS supplier_name, e.name AS staff_name '
                          'FROM purchase_orders o JOIN stores s ON s.id = o.store_id '
                          'JOIN suppliers p ON p.id = o.supplier_id JOIN staff e ON e.id = o.staff_id '
                          'WHERE 1=1' + clause + ' ORDER BY o.created_at DESC, o.id DESC', params)
    raise HTTPException(404, '订单类型不存在')


@app.get('/api/orders/{kind}/{order_id}')
def order_detail(kind: str, order_id: int):
    if kind not in ('sales', 'purchases'):
        raise HTTPException(404, '订单类型不存在')
    table, items, key = (('sales_orders', 'sales_items', 'sales_id') if kind == 'sales'
                         else ('purchase_orders', 'purchase_items', 'purchase_id'))
    with session() as db:
        header = require_row(db, table, order_id, '订单')
        header['store_name'] = require_row(db, 'stores', header['store_id'], '门店')['name']
        header['staff_name'] = require_row(db, 'staff', header['staff_id'], '员工')['name']
        if kind == 'purchases':
            header['supplier_name'] = require_row(db, 'suppliers', header['supplier_id'], '供应商')['name']
        elif header['member_id']:
            header['member_name'] = require_row(db, 'members', header['member_id'], '会员')['name']
        lines = db.all(f'SELECT i.*, p.name AS product_name, p.unit FROM {items} i '
                       f'JOIN products p ON p.id = i.product_id WHERE i.{key} = ? ORDER BY i.id', (order_id,))
        return dict(header=header, items=lines)


def analytics(db, days, store_id=None):
    start = date.today() - timedelta(days=days - 1)
    clause, params = scope(store_id, 'o.store_id')
    sales = db.all('SELECT o.* FROM v_sales o WHERE o.created_at >= ?' + clause,
                   [start.isoformat(), *params])
    purchases = db.all('SELECT o.* FROM purchase_orders o WHERE o.created_at >= ?' + clause,
                       [start.isoformat(), *params])
    daily = {(start + timedelta(days=i)).isoformat(): dict(sales_cents=0, orders=0, purchase_cents=0)
             for i in range(days)}
    for row in sales:
        bucket = daily.get(row['created_at'][:10])
        if bucket is not None:
            bucket['sales_cents'] += row['paid_cents']
            bucket['orders'] += 1
    for row in purchases:
        bucket = daily.get(row['created_at'][:10])
        if bucket is not None:
            bucket['purchase_cents'] += row['total_cents']
    categories = db.all(
        'SELECT c.name, SUM(i.subtotal_cents) AS amount FROM sales_items i '
        'JOIN sales_orders o ON o.id = i.sales_id JOIN products p ON p.id = i.product_id '
        'JOIN product_categories c ON c.id = p.category_id WHERE o.created_at >= ?' + clause +
        ' GROUP BY c.name ORDER BY amount DESC', [start.isoformat(), *params])
    top = db.all(
        'SELECT p.id, p.name, SUM(i.quantity) AS quantity, SUM(i.subtotal_cents) AS amount '
        'FROM sales_items i JOIN sales_orders o ON o.id = i.sales_id JOIN products p ON p.id = i.product_id '
        'WHERE o.created_at >= ?' + clause + ' GROUP BY p.id, p.name ORDER BY amount DESC',
        [start.isoformat(), *params])
    by_store = defaultdict(lambda: dict(sales_cents=0, orders=0))
    for row in sales:
        bucket = by_store[row['store_id']]
        bucket['sales_cents'] += row['paid_cents']
        bucket['orders'] += 1
    stores = db.all('SELECT id, name FROM stores ORDER BY id')
    store_rows = [dict(**s, **by_store[s['id']]) for s in stores if store_id is None or s['id'] == store_id]
    return dict(daily=[dict(date=k, **v) for k, v in daily.items()], categories=categories,
                top_products=top[:10], stores=store_rows,
                sales_cents=sum(r['paid_cents'] for r in sales), orders=len(sales),
                purchase_cents=sum(r['total_cents'] for r in purchases))


@app.get('/api/dashboard')
def dashboard(store_id: int | None = None):
    with session() as db:
        data = analytics(db, 7, store_id)
        today = date.today().isoformat()
        yesterday = (date.today() - timedelta(days=1)).isoformat()
        clause, params = scope(store_id)
        low = db.all('SELECT * FROM v_inventory WHERE quantity < 20' + clause + ' ORDER BY quantity, id', params)
        recent = db.all('SELECT * FROM v_sales WHERE 1=1' + clause + ' ORDER BY created_at DESC, id DESC', params)
        members = db.one('SELECT COUNT(*) AS n FROM members WHERE active = 1')['n']
        new_members = db.one('SELECT COUNT(*) AS n FROM members WHERE active = 1 AND registered_on = ?', (today,))['n']
        days = {r['date']: r for r in data['daily']}
        return dict(analytics=data, today=days[today], yesterday=days[yesterday], low_count=len(low),
                    low_stock=low[:5], recent=recent[:6], members=members, new_members=new_members)


@app.get('/api/reports')
def reports(days: int = Query(30, ge=1, le=90), store_id: int | None = None):
    with session() as db:
        return analytics(db, days, store_id)


app.mount('/', StaticFiles(directory=ROOT / 'web', html=True, check_dir=False), name='web')


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='127.0.0.1', port=8000)
