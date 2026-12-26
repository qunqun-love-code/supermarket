"""Business operations shared by the API and the sample data."""
from datetime import datetime


def timestamp():
    return datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def require_row(db, table, row_id, label, active=False):
    row = db.one(f'SELECT * FROM {table} WHERE id = ?', (row_id,))
    if not row or (active and not row.get('active', 1)):
        raise ValueError(f'{label}不存在或已停用')
    return row


def change_stock(db, store_id, product_id, delta, source_type, source_id, note, when):
    if delta < 0:
        cursor = db.execute(
            'UPDATE store_inventory SET quantity = quantity + ?, updated_at = ? '
            'WHERE store_id = ? AND product_id = ? AND quantity >= ?',
            (delta, when, store_id, product_id, -delta),
        )
        if cursor.rowcount != 1:
            raise ValueError('库存不足，请调整商品数量')
    else:
        cursor = db.execute(
            'UPDATE store_inventory SET quantity = quantity + ?, updated_at = ? '
            'WHERE store_id = ? AND product_id = ?',
            (delta, when, store_id, product_id),
        )
        if cursor.rowcount == 0:
            db.insert('store_inventory', dict(store_id=store_id, product_id=product_id,
                                              quantity=delta, updated_at=when))
    db.insert('stock_movements', dict(store_id=store_id, product_id=product_id,
              quantity_change=delta, source_type=source_type, source_id=source_id,
              note=note, created_at=when))


def parse_items(items):
    if not isinstance(items, list) or not 1 <= len(items) <= 100:
        raise ValueError('请填写 1 至 100 条商品明细')
    parsed, seen = [], set()
    for item in items:
        if not isinstance(item, dict):
            raise ValueError('商品明细格式不正确')
        try:
            product_id, quantity = int(item['product_id']), int(item['quantity'])
        except (KeyError, ValueError, TypeError, OverflowError):
            raise ValueError('商品和数量不能为空') from None
        if product_id < 1 or quantity < 1 or quantity > 100000 or product_id in seen:
            raise ValueError('数量须为正整数，且同一订单不能重复选择商品')
        if str(item['quantity']) != str(quantity):
            raise ValueError('商品数量须为整数')
        seen.add(product_id)
        parsed.append((product_id, quantity, item))
    return parsed


def order_context(db, payload):
    try:
        store_id, staff_id = int(payload['store_id']), int(payload['staff_id'])
    except (KeyError, ValueError, TypeError):
        raise ValueError('请选择门店和员工') from None
    require_row(db, 'stores', store_id, '门店', True)
    staff = require_row(db, 'staff', staff_id, '员工', True)
    if staff['store_id'] != store_id:
        raise ValueError('所选员工不属于该门店')
    return store_id, staff_id


def create_purchase(db, payload, when=None):
    when = when or timestamp()
    store_id, staff_id = order_context(db, payload)
    try:
        supplier_id = int(payload['supplier_id'])
    except (KeyError, ValueError, TypeError):
        raise ValueError('请选择供应商') from None
    require_row(db, 'suppliers', supplier_id, '供应商', True)
    lines = []
    for product_id, quantity, item in parse_items(payload.get('items')):
        require_row(db, 'products', product_id, '商品', True)
        relation = db.one('SELECT supply_price_cents FROM product_suppliers WHERE product_id = ? AND supplier_id = ?',
                          (product_id, supplier_id))
        if not relation:
            raise ValueError('所选商品尚未与该供应商建立供货关系')
        price = item.get('unit_price_cents', relation['supply_price_cents'])
        if not isinstance(price, int) or isinstance(price, bool) or not 0 <= price <= 10000000:
            raise ValueError('采购单价不正确')
        lines.append((product_id, quantity, price))
    total = sum(q * p for _, q, p in lines)
    if total > 2000000000:
        raise ValueError('订单金额超出范围')
    order_id = db.insert('purchase_orders', dict(store_id=store_id, supplier_id=supplier_id,
                         staff_id=staff_id, total_cents=total, created_at=when, status='已入库'))
    for product_id, quantity, price in lines:
        db.insert('purchase_items', dict(purchase_id=order_id, product_id=product_id,
                  quantity=quantity, unit_price_cents=price, subtotal_cents=quantity * price))
        change_stock(db, store_id, product_id, quantity, '采购', order_id, '采购入库', when)
    return order_id


def create_sale(db, payload, when=None):
    when = when or timestamp()
    store_id, staff_id = order_context(db, payload)
    member_id = payload.get('member_id') or None
    if member_id is not None:
        try:
            member_id = int(member_id)
        except (ValueError, TypeError):
            raise ValueError('会员选择不正确') from None
        require_row(db, 'members', member_id, '会员', True)
    lines = []
    for product_id, quantity, _ in parse_items(payload.get('items')):
        product = require_row(db, 'products', product_id, '商品', True)
        lines.append((product_id, quantity, product['sale_price_cents']))
    total = sum(q * p for _, q, p in lines)
    discount = payload.get('discount_cents', 0)
    if (not isinstance(discount, int) or isinstance(discount, bool) or
            not 0 <= discount <= total or total > 2000000000):
        raise ValueError('折扣或订单金额不正确')
    paid = total - discount
    points = paid // 100 if member_id else 0
    order_id = db.insert('sales_orders', dict(store_id=store_id, member_id=member_id,
                         staff_id=staff_id, total_cents=total, discount_cents=discount,
                         paid_cents=paid, earned_points=points, created_at=when, status='已完成'))
    for product_id, quantity, price in lines:
        change_stock(db, store_id, product_id, -quantity, '销售', order_id, '销售出库', when)
        db.insert('sales_items', dict(sales_id=order_id, product_id=product_id,
                  quantity=quantity, unit_price_cents=price, subtotal_cents=quantity * price))
    if member_id:
        db.execute('UPDATE members SET points = points + ? WHERE id = ?', (points, member_id))
    return order_id


def adjust_stock(db, payload):
    try:
        store_id = int(payload['store_id'])
        product_id = int(payload['product_id'])
        quantity = int(payload['quantity'])
    except (KeyError, ValueError, TypeError):
        raise ValueError('请选择门店、商品并填写数量') from None
    if str(payload['quantity']) != str(quantity) or not 0 <= quantity <= 1000000:
        raise ValueError('库存数量须为 0 至 1000000 的整数')
    note = str(payload.get('note', '')).strip()
    if not note or len(note) > 200:
        raise ValueError('请填写不超过 200 字的调整原因')
    require_row(db, 'stores', store_id, '门店', True)
    require_row(db, 'products', product_id, '商品', True)
    row = db.one('SELECT quantity FROM store_inventory WHERE store_id = ? AND product_id = ?', (store_id, product_id))
    previous = row['quantity'] if row else 0
    when = timestamp()
    if quantity != previous or not row:
        change_stock(db, store_id, product_id, quantity - previous, '调整', None, note, when)
    return quantity
