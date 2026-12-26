"""Representative local demonstration data, generated once for a new database."""
from datetime import datetime, timedelta
from random import Random
from service import create_purchase, create_sale, change_stock


def seed(db):
    rng = Random(47)
    now = datetime.now()
    today = now.date()
    day = lambda n: (today - timedelta(days=n)).isoformat()
    store_ids = []
    for name, address, phone, opened in [
        ('人民广场旗舰店', '上海市黄浦区南京西路 88 号', '021-6308 1101', '2021-05-18'),
        ('徐汇滨江店', '上海市徐汇区龙腾大道 236 号', '021-6428 2202', '2022-08-09'),
        ('浦东世纪店', '上海市浦东新区世纪大道 1550 号', '021-5830 3303', '2023-03-12'),
    ]:
        store_ids.append(db.insert('stores', dict(name=name, address=address, phone=phone, opened_on=opened, active=1)))
    role_ids = [db.insert('roles', dict(name=n, description=d)) for n, d in [
        ('总部经理', '总部业务资料与经营分析'), ('门店经理', '门店日常业务管理'),
        ('采购员', '采购与入库业务'), ('收银员', '销售与会员业务')]]
    staff_ids = []
    for i, (name, role) in enumerate([('林晓', 1), ('陈晨', 2), ('王宁', 1), ('周敏', 3), ('张悦', 1), ('李珊', 3)]):
        staff_ids.append(db.insert('staff', dict(name=name, store_id=store_ids[i // 2], role_id=role_ids[role],
                          position=['门店经理', '收银员', '门店经理', '采购员', '门店经理', '采购员'][i],
                          phone=f'1380000{1200+i:04d}', hired_on=day(300+i*30), active=1)))
    members = []
    for i, name in enumerate(['顾雅琪', '沈子涵', '许文博', '陆佳怡', '赵明远', '吴雨桐', '唐可欣', '苏晨宇', '邵思远', '何静怡', '郑嘉禾', '宋雨薇']):
        members.append(db.insert('members', dict(name=name, phone=f'1390000{2000+i:04d}',
                       level=['普通会员', '银卡会员', '金卡会员'][i % 3], points=100+i*83,
                       registered_on=day(40+i*7), active=1)))
    suppliers = [db.insert('suppliers', dict(name=n, contact=c, phone=f'021-6000 {4100+i}', address=a, active=1))
                 for i, (n, c, a) in enumerate([
                     ('沪上鲜源食品', '沈经理', '上海市闵行区食品产业园'),
                     ('华东粮油配送', '吴经理', '上海市宝山区物流园'),
                     ('森禾日化供应', '许经理', '上海市松江区工业园'),
                     ('优选饮品贸易', '陆经理', '上海市浦东新区仓储中心')])]
    categories = [db.insert('product_categories', dict(name=n, parent_id=None, sort_order=i))
                  for i, n in enumerate(['生鲜果蔬', '乳品烘焙', '粮油调味', '休闲食品', '饮料酒水', '日用百货'])]
    items = [
        ('精品草莓', 0, '盒', 2990, 1850, 0), ('进口香蕉', 0, 'kg', 890, 520, 0),
        ('云南小番茄', 0, '盒', 1290, 780, 0), ('鲜牛奶 950mL', 1, '瓶', 1790, 1120, 0),
        ('原味酸奶', 1, '杯', 690, 410, 0), ('全麦吐司', 1, '袋', 1590, 960, 0),
        ('东北大米 5kg', 2, '袋', 6990, 4600, 1), ('一级葵花籽油 5L', 2, '桶', 8990, 6200, 1),
        ('鲜味生抽 500mL', 2, '瓶', 1290, 750, 1), ('每日坚果', 3, '袋', 2590, 1680, 1),
        ('海盐苏打饼干', 3, '盒', 990, 560, 1), ('原味薯片', 3, '袋', 890, 490, 1),
        ('天然矿泉水 550mL', 4, '瓶', 250, 130, 3), ('鲜榨橙汁 1L', 4, '瓶', 1690, 990, 3),
        ('无糖乌龙茶', 4, '瓶', 590, 320, 3), ('柔韧抽纸', 5, '提', 1990, 1150, 2),
        ('洗衣液 2kg', 5, '瓶', 3990, 2450, 2), ('厨房清洁海绵', 5, '包', 790, 380, 2),
    ]
    products, product_supplier = [], {}
    for name, cat, unit, price, cost, supplier in items:
        pid = db.insert('products', dict(name=name, category_id=categories[cat], unit=unit,
                        sale_price_cents=price, cost_price_cents=cost, active=1))
        products.append(pid)
        product_supplier[pid] = suppliers[supplier]
        db.insert('product_suppliers', dict(product_id=pid, supplier_id=suppliers[supplier], supply_price_cents=cost))
    for store_id in store_ids:
        for pid in products:
            change_stock(db, store_id, pid, 5000, '调整', None, '期初库存', day(31) + ' 08:00:00')
    for days_ago in range(29, -1, -1):
        date = today - timedelta(days=days_ago)
        for si, store_id in enumerate(store_ids):
            if days_ago % 6 == 0:
                for supplier in suppliers:
                    selected = [p for p in products if product_supplier[p] == supplier][:2]
                    create_purchase(db, dict(store_id=store_id, staff_id=staff_ids[si*2+1],
                        supplier_id=supplier, items=[dict(product_id=p, quantity=30) for p in selected]),
                        date.isoformat() + ' 08:30:00')
            count = (5 + rng.randrange(5) + (2 if si == 0 else 0))
            for j in range(count):
                selected = rng.sample(products, rng.randint(2, 4))
                if days_ago == 0:
                    elapsed = max(0, (now - datetime.combine(today, datetime.min.time())).total_seconds() - 10)
                    when = datetime.combine(today, datetime.min.time()) + timedelta(seconds=elapsed * (j+1)/count)
                else:
                    when = datetime.combine(date, datetime.min.time()) + timedelta(hours=9, minutes=j*40+si*6)
                create_sale(db, dict(store_id=store_id, staff_id=staff_ids[si*2],
                    member_id=rng.choice(members) if rng.random() < .72 else None,
                    discount_cents=0, items=[dict(product_id=p, quantity=rng.randint(2, 9)) for p in selected]),
                    when.strftime('%Y-%m-%d %H:%M:%S'))
    for si, store_id in enumerate(store_ids):
        for pi, pid in enumerate(products):
            target = ([12, 86, 18, 64, 95, 9, 52, 38, 78, 46, 105, 17, 130, 62, 83, 56, 73, 41][pi]
                      + si * 7)
            previous = db.one('SELECT quantity FROM store_inventory WHERE store_id = ? AND product_id = ?', (store_id, pid))['quantity']
            change_stock(db, store_id, pid, target - previous, '调整', None, '演示库存盘点', now.strftime('%Y-%m-%d %H:%M:%S'))
