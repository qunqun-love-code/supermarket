"""Build a Chinese data dictionary from the SQLite schema."""
from pathlib import Path
import sqlite3

ROOT = Path(__file__).resolve().parent
TABLES = {
    'stores':'门店', 'roles':'岗位角色', 'staff':'员工', 'members':'会员',
    'suppliers':'供应商', 'product_categories':'商品分类', 'products':'商品',
    'product_suppliers':'供货关系', 'store_inventory':'门店库存',
    'purchase_orders':'采购订单', 'purchase_items':'采购明细',
    'sales_orders':'销售订单', 'sales_items':'销售明细', 'stock_movements':'库存流水',
}
FIELDS = {
    'id':'主键编号', 'name':'名称', 'address':'地址', 'phone':'联系电话',
    'opened_on':'开业日期', 'active':'启用状态，1 为启用，0 为停用',
    'description':'说明', 'store_id':'门店编号', 'role_id':'岗位角色编号', 'position':'职位',
    'hired_on':'入职日期', 'level':'会员等级', 'points':'会员积分',
    'registered_on':'注册日期', 'contact':'联系人', 'parent_id':'上级分类编号',
    'sort_order':'排序值', 'category_id':'分类编号', 'unit':'计量单位',
    'sale_price_cents':'销售价格，单位为分', 'cost_price_cents':'采购价格，单位为分',
    'product_id':'商品编号', 'supplier_id':'供应商编号', 'supply_price_cents':'供货价格，单位为分',
    'quantity':'数量', 'updated_at':'更新时间', 'staff_id':'经办员工编号',
    'total_cents':'订单总金额，单位为分', 'created_at':'业务发生时间', 'status':'业务状态',
    'purchase_id':'采购订单编号', 'unit_price_cents':'成交单价，单位为分',
    'subtotal_cents':'明细小计，单位为分', 'member_id':'会员编号，可为空',
    'discount_cents':'折扣金额，单位为分', 'paid_cents':'实付金额，单位为分',
    'earned_points':'本单获得积分', 'sales_id':'销售订单编号',
    'quantity_change':'库存变动量，正数增加，负数减少', 'source_type':'业务来源类型',
    'source_id':'来源订单编号，调整时可为空', 'note':'变动说明',
}

connection = sqlite3.connect(':memory:')
connection.executescript((ROOT / 'schema.sql').read_text(encoding='utf-8'))
lines = ['# 数据字典', '', '字段类型以 SQLite 实现为准。SQL Server 对应脚本见 sqlserver_schema.sql。', '']
for table, label in TABLES.items():
    lines += [f'## {label}（{table}）', '', '| 字段 | 含义 | 类型 | 约束 |', '| --- | --- | --- | --- |']
    refs = {r[3]:f'{r[2]}.{r[4]}' for r in connection.execute(f'PRAGMA foreign_key_list({table})')}
    for _, name, typ, required, default, pk in connection.execute(f'PRAGMA table_info({table})'):
        constraints = ['主键'] if pk else ['非空'] if required else ['可为空']
        if name in refs:
            constraints.append('外键 → ' + refs[name])
        if default is not None:
            constraints.append('默认 ' + str(default))
        lines.append(f'| {name} | {FIELDS.get(name, name)} | {typ} | {"，".join(constraints)} |')
    lines.append('')
lines += ['## 视图', '', '- v_inventory 汇总门店、商品、分类和库存数量。', '- v_sales 汇总销售订单及门店、员工、会员名称。', '',
          '数量和金额的非负限制、状态取值及唯一性约束见 schema.sql。', '']
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / '数据字典.md').write_text('\n'.join(lines), encoding='utf-8')
connection.close()
