PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS stores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    opened_on TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    store_id INTEGER NOT NULL REFERENCES stores(id),
    role_id INTEGER NOT NULL REFERENCES roles(id),
    position TEXT NOT NULL,
    phone TEXT NOT NULL,
    hired_on TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    level TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
    registered_on TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS product_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    parent_id INTEGER REFERENCES product_categories(id),
    sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES product_categories(id),
    unit TEXT NOT NULL,
    sale_price_cents INTEGER NOT NULL CHECK (sale_price_cents >= 0),
    cost_price_cents INTEGER NOT NULL CHECK (cost_price_cents >= 0),
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS product_suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id),
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    supply_price_cents INTEGER NOT NULL CHECK (supply_price_cents >= 0),
    UNIQUE (product_id, supplier_id)
);
CREATE TABLE IF NOT EXISTS store_inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    store_id INTEGER NOT NULL REFERENCES stores(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at TEXT NOT NULL,
    UNIQUE (store_id, product_id)
);
CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    store_id INTEGER NOT NULL REFERENCES stores(id),
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    staff_id INTEGER NOT NULL REFERENCES staff(id),
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    created_at TEXT NOT NULL,
    status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS purchase_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_id INTEGER NOT NULL REFERENCES purchase_orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
    subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0)
);
CREATE TABLE IF NOT EXISTS sales_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    store_id INTEGER NOT NULL REFERENCES stores(id),
    member_id INTEGER REFERENCES members(id),
    staff_id INTEGER NOT NULL REFERENCES staff(id),
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    discount_cents INTEGER NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
    paid_cents INTEGER NOT NULL CHECK (paid_cents >= 0),
    earned_points INTEGER NOT NULL DEFAULT 0 CHECK (earned_points >= 0),
    created_at TEXT NOT NULL,
    status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sales_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sales_id INTEGER NOT NULL REFERENCES sales_orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
    subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0)
);
CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    store_id INTEGER NOT NULL REFERENCES stores(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity_change INTEGER NOT NULL,
    source_type TEXT NOT NULL,
    source_id INTEGER,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_sales_store_date ON sales_orders(store_id, created_at);
CREATE INDEX IF NOT EXISTS ix_purchase_store_date ON purchase_orders(store_id, created_at);
CREATE INDEX IF NOT EXISTS ix_sales_items_order ON sales_items(sales_id);
CREATE INDEX IF NOT EXISTS ix_purchase_items_order ON purchase_items(purchase_id);
CREATE INDEX IF NOT EXISTS ix_stock_movement_store ON stock_movements(store_id, created_at);
CREATE VIEW IF NOT EXISTS v_inventory AS
SELECT i.id, i.store_id, s.name AS store_name, i.product_id, p.name AS product_name,
       p.unit, c.name AS category_name, i.quantity, i.updated_at
FROM store_inventory i JOIN stores s ON s.id = i.store_id
JOIN products p ON p.id = i.product_id JOIN product_categories c ON c.id = p.category_id;
CREATE VIEW IF NOT EXISTS v_sales AS
SELECT o.id, o.store_id, s.name AS store_name, o.member_id, m.name AS member_name,
       o.staff_id, e.name AS staff_name, o.total_cents, o.discount_cents,
       o.paid_cents, o.earned_points, o.created_at, o.status
FROM sales_orders o JOIN stores s ON s.id = o.store_id
JOIN staff e ON e.id = o.staff_id LEFT JOIN members m ON m.id = o.member_id;
