IF OBJECT_ID(N'dbo.stores', N'U') IS NULL
CREATE TABLE stores (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL,
    address NVARCHAR(400) NOT NULL,
    phone NVARCHAR(400) NOT NULL,
    opened_on NVARCHAR(400) NOT NULL,
    active INT NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
GO

IF OBJECT_ID(N'dbo.roles', N'U') IS NULL
CREATE TABLE roles (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL UNIQUE,
    description NVARCHAR(400) NOT NULL
);
GO

IF OBJECT_ID(N'dbo.staff', N'U') IS NULL
CREATE TABLE staff (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL,
    store_id INT NOT NULL REFERENCES stores(id),
    role_id INT NOT NULL REFERENCES roles(id),
    position NVARCHAR(400) NOT NULL,
    phone NVARCHAR(400) NOT NULL,
    hired_on NVARCHAR(400) NOT NULL,
    active INT NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
GO

IF OBJECT_ID(N'dbo.members', N'U') IS NULL
CREATE TABLE members (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL,
    phone NVARCHAR(400) NOT NULL UNIQUE,
    level NVARCHAR(400) NOT NULL,
    points INT NOT NULL DEFAULT 0 CHECK (points >= 0),
    registered_on NVARCHAR(400) NOT NULL,
    active INT NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
GO

IF OBJECT_ID(N'dbo.suppliers', N'U') IS NULL
CREATE TABLE suppliers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL,
    contact NVARCHAR(400) NOT NULL,
    phone NVARCHAR(400) NOT NULL,
    address NVARCHAR(400) NOT NULL,
    active INT NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
GO

IF OBJECT_ID(N'dbo.product_categories', N'U') IS NULL
CREATE TABLE product_categories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL UNIQUE,
    parent_id INT REFERENCES product_categories(id),
    sort_order INT NOT NULL DEFAULT 0
);
GO

IF OBJECT_ID(N'dbo.products', N'U') IS NULL
CREATE TABLE products (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(400) NOT NULL,
    category_id INT NOT NULL REFERENCES product_categories(id),
    unit NVARCHAR(400) NOT NULL,
    sale_price_cents INT NOT NULL CHECK (sale_price_cents >= 0),
    cost_price_cents INT NOT NULL CHECK (cost_price_cents >= 0),
    active INT NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
GO

IF OBJECT_ID(N'dbo.product_suppliers', N'U') IS NULL
CREATE TABLE product_suppliers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id),
    supplier_id INT NOT NULL REFERENCES suppliers(id),
    supply_price_cents INT NOT NULL CHECK (supply_price_cents >= 0),
    UNIQUE (product_id, supplier_id)
);
GO

IF OBJECT_ID(N'dbo.store_inventory', N'U') IS NULL
CREATE TABLE store_inventory (
    id INT IDENTITY(1,1) PRIMARY KEY,
    store_id INT NOT NULL REFERENCES stores(id),
    product_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at NVARCHAR(400) NOT NULL,
    UNIQUE (store_id, product_id)
);
GO

IF OBJECT_ID(N'dbo.purchase_orders', N'U') IS NULL
CREATE TABLE purchase_orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    store_id INT NOT NULL REFERENCES stores(id),
    supplier_id INT NOT NULL REFERENCES suppliers(id),
    staff_id INT NOT NULL REFERENCES staff(id),
    total_cents INT NOT NULL CHECK (total_cents >= 0),
    created_at NVARCHAR(400) NOT NULL,
    status NVARCHAR(400) NOT NULL
);
GO

IF OBJECT_ID(N'dbo.purchase_items', N'U') IS NULL
CREATE TABLE purchase_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    purchase_id INT NOT NULL REFERENCES purchase_orders(id),
    product_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price_cents INT NOT NULL CHECK (unit_price_cents >= 0),
    subtotal_cents INT NOT NULL CHECK (subtotal_cents >= 0)
);
GO

IF OBJECT_ID(N'dbo.sales_orders', N'U') IS NULL
CREATE TABLE sales_orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    store_id INT NOT NULL REFERENCES stores(id),
    member_id INT REFERENCES members(id),
    staff_id INT NOT NULL REFERENCES staff(id),
    total_cents INT NOT NULL CHECK (total_cents >= 0),
    discount_cents INT NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
    paid_cents INT NOT NULL CHECK (paid_cents >= 0),
    earned_points INT NOT NULL DEFAULT 0 CHECK (earned_points >= 0),
    created_at NVARCHAR(400) NOT NULL,
    status NVARCHAR(400) NOT NULL
);
GO

IF OBJECT_ID(N'dbo.sales_items', N'U') IS NULL
CREATE TABLE sales_items (
    id INT IDENTITY(1,1) PRIMARY KEY,
    sales_id INT NOT NULL REFERENCES sales_orders(id),
    product_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price_cents INT NOT NULL CHECK (unit_price_cents >= 0),
    subtotal_cents INT NOT NULL CHECK (subtotal_cents >= 0)
);
GO

IF OBJECT_ID(N'dbo.stock_movements', N'U') IS NULL
CREATE TABLE stock_movements (
    id INT IDENTITY(1,1) PRIMARY KEY,
    store_id INT NOT NULL REFERENCES stores(id),
    product_id INT NOT NULL REFERENCES products(id),
    quantity_change INT NOT NULL,
    source_type NVARCHAR(400) NOT NULL,
    source_id INT,
    note NVARCHAR(400) NOT NULL,
    created_at NVARCHAR(400) NOT NULL
);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_sales_store_date' AND object_id = OBJECT_ID(N'dbo.sales_orders'))
CREATE INDEX ix_sales_store_date ON sales_orders(store_id, created_at);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_purchase_store_date' AND object_id = OBJECT_ID(N'dbo.purchase_orders'))
CREATE INDEX ix_purchase_store_date ON purchase_orders(store_id, created_at);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_sales_items_order' AND object_id = OBJECT_ID(N'dbo.sales_items'))
CREATE INDEX ix_sales_items_order ON sales_items(sales_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_purchase_items_order' AND object_id = OBJECT_ID(N'dbo.purchase_items'))
CREATE INDEX ix_purchase_items_order ON purchase_items(purchase_id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_stock_movement_store' AND object_id = OBJECT_ID(N'dbo.stock_movements'))
CREATE INDEX ix_stock_movement_store ON stock_movements(store_id, created_at);
GO

CREATE OR ALTER VIEW v_inventory AS
SELECT i.id, i.store_id, s.name AS store_name, i.product_id, p.name AS product_name,
       p.unit, c.name AS category_name, i.quantity, i.updated_at
FROM store_inventory i JOIN stores s ON s.id = i.store_id
JOIN products p ON p.id = i.product_id JOIN product_categories c ON c.id = p.category_id;
GO

CREATE OR ALTER VIEW v_sales AS
SELECT o.id, o.store_id, s.name AS store_name, o.member_id, m.name AS member_name,
       o.staff_id, e.name AS staff_name, o.total_cents, o.discount_cents,
       o.paid_cents, o.earned_points, o.created_at, o.status
FROM sales_orders o JOIN stores s ON s.id = o.store_id
JOIN staff e ON e.id = o.staff_id LEFT JOIN members m ON m.id = o.member_id;
GO
