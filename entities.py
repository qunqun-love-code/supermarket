"""Master-data definitions shared with the web interface."""
from datetime import date
from service import require_row


def field(key, label, kind='text', **extra):
    return dict(key=key, label=label, type=kind, **extra)


active = field('active', '启用状态', 'active', default=1)
ENTITIES = {
    'stores': dict(label='门店管理', singular='门店', fields=[
        field('name', '门店名称'), field('address', '门店地址'), field('phone', '联系电话'),
        field('opened_on', '开业日期', 'date'), active],
        columns=['name', 'address', 'phone', 'opened_on', 'active']),
    'categories': dict(table='product_categories', label='商品分类', singular='分类', fields=[
        field('name', '分类名称'), field('parent_id', '上级分类', 'ref', ref='categories', optional=True),
        field('sort_order', '排序', 'number', default=0)], columns=['name', 'parent_id', 'sort_order']),
    'products': dict(label='商品管理', singular='商品', fields=[
        field('name', '商品名称'), field('category_id', '商品分类', 'ref', ref='categories'),
        field('unit', '计量单位'), field('sale_price_cents', '销售价格', 'money'),
        field('cost_price_cents', '采购价格', 'money'), active],
        columns=['name', 'category_id', 'unit', 'sale_price_cents', 'cost_price_cents', 'active']),
    'suppliers': dict(label='供应商管理', singular='供应商', fields=[
        field('name', '供应商名称'), field('contact', '联系人'), field('phone', '联系电话'),
        field('address', '联系地址'), active], columns=['name', 'contact', 'phone', 'address', 'active']),
    'supplies': dict(table='product_suppliers', label='供货关系', singular='供货关系', fields=[
        field('product_id', '商品', 'ref', ref='products'), field('supplier_id', '供应商', 'ref', ref='suppliers'),
        field('supply_price_cents', '供货价格', 'money')], columns=['product_id', 'supplier_id', 'supply_price_cents']),
    'staff': dict(label='员工管理', singular='员工', fields=[
        field('name', '员工姓名'), field('store_id', '所属门店', 'ref', ref='stores'),
        field('role_id', '岗位角色', 'ref', ref='roles'), field('position', '职位'),
        field('phone', '联系电话'), field('hired_on', '入职日期', 'date'), active],
        columns=['name', 'store_id', 'position', 'role_id', 'phone', 'active']),
    'members': dict(label='会员管理', singular='会员', fields=[
        field('name', '会员姓名'), field('phone', '联系电话'),
        field('level', '会员等级', 'choice', options=['普通会员', '银卡会员', '金卡会员']),
        field('points', '会员积分', 'number', default=0), field('registered_on', '注册日期', 'date'), active],
        columns=['name', 'phone', 'level', 'points', 'registered_on', 'active']),
    'roles': dict(label='岗位角色', singular='角色', fields=[
        field('name', '角色名称'), field('description', '角色说明')],
        columns=['name', 'description']),
}


def table_for(kind):
    if kind not in ENTITIES:
        raise ValueError('未知资料类型')
    return ENTITIES[kind].get('table', kind)


def validate(db, kind, payload, row_id=None):
    table_for(kind)
    values = {}
    for f in ENTITIES[kind]['fields']:
        key, typ, label = f['key'], f['type'], f['label']
        value = payload.get(key, f.get('default'))
        if value is None or value == '':
            if f.get('optional'):
                values[key] = None
                continue
            raise ValueError(f'请填写{label}')
        if typ in ('number', 'money', 'ref', 'active'):
            try:
                number = int(value)
            except (ValueError, TypeError, OverflowError):
                raise ValueError(f'{label}须为整数') from None
            if isinstance(value, bool) or str(number) != str(value):
                raise ValueError(f'{label}须为整数')
            if number < (1 if typ == 'ref' else 0) or number > (1 if typ == 'active' else 10000000):
                raise ValueError(f'{label}超出范围')
            if typ == 'ref':
                require_row(db, table_for(f['ref']), number, label)
            values[key] = number
        else:
            value = str(value).strip()
            if not value or len(value) > 200:
                raise ValueError(f'{label}须为 1 至 200 个字符')
            if typ == 'date':
                try:
                    if date.fromisoformat(value).isoformat() != value:
                        raise ValueError()
                except ValueError:
                    raise ValueError(f'{label}日期格式不正确') from None
            if typ == 'choice' and value not in f['options']:
                raise ValueError(f'{label}选项不正确')
            values[key] = value
    if kind == 'categories' and row_id and values.get('parent_id'):
        parent = values['parent_id']
        seen = {row_id}
        while parent:
            if parent in seen:
                raise ValueError('分类层级不能形成循环')
            seen.add(parent)
            parent = require_row(db, 'product_categories', parent, '上级分类')['parent_id']
    return values
