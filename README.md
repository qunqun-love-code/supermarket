# 连锁超市管理系统

根据《数据库大作业.doc》的实体与业务需求制作的网站。前端使用原生 HTML、CSS 和 JavaScript，后端使用 FastAPI，默认连接项目内的 SQLite 数据库。

## 启动

使用 Python 3.10 或更新版本。在项目目录打开 PowerShell，执行

```powershell
python -m pip install -r requirements.txt
python app.py
```

浏览器打开 [http://127.0.0.1:8000](http://127.0.0.1:8000)。也可以双击 **启动网站.bat**，前提是已安装 Python 和上述依赖。

首次启动会创建 `data/supermarket.sqlite3` 并写入演示数据。项目中已生成一份可直接使用的数据库。之后启动会保留现有数据。若需单独演示，可通过 `SUPERMARKET_SQLITE_PATH` 指定另一个数据库文件路径。

## 功能

- 经营总览展示销售额、订单、库存预警、会员、销售趋势和品类分布，可按门店筛选。
- 基础资料支持门店、商品、分类、供应商、供货关系、员工、会员和岗位角色的维护与查询。
- 采购订单确认后增加对应门店库存，记录采购明细和库存流水。
- 销售订单确认后扣减库存，按实付金额累计会员积分。库存不足时整笔订单回滚。
- 库存管理支持门店筛选、低库存查询、盘点调整和流水查询。
- 经营报表支持 7、30、90 日统计、门店对比和畅销商品排行。

岗位角色目前用于维护员工岗位资料。此版本未实现账号登录和按角色控制页面访问，适合本地课程演示。

## 数据库

- `schema.sql` 是 SQLite 建表、索引和视图脚本。
- `sqlserver_schema.sql` 是 SQL Server 对应脚本，可在目标数据库中执行。
- `docs/数据字典.md` 包含字段、主外键和类型说明。
- `docs/设计说明.md` 包含关系图、业务流程及测试说明。

如需使用 SQL Server，先在 SQL Server Management Studio 中创建空数据库并执行 `sqlserver_schema.sql`，然后安装 `requirements-sqlserver.txt` 中的依赖。将已有的目标数据库连接字符串设置为环境变量 `SUPERMARKET_SQLSERVER_CONNECTION`，并将 `SUPERMARKET_DB` 设为 `sqlserver` 后启动网站。首次连接空库时会写入演示数据。

本机 SQL Server 服务存在，但当前运行会话未能建立数据库连接。因此 SQL Server 适配和脚本尚未经过实际服务器执行验证，已验证的运行环境为 SQLite。

## 测试

```powershell
python -m unittest discover -s tests -v
```

测试使用独立临时数据库，覆盖资料维护、采购入库、销售扣库、会员积分、库存不足回滚、库存调整与报表查询。

## 项目结构

```text
app.py                 HTTP 接口与统计
db.py                  数据库连接与事务
entities.py            基础资料字段及校验
service.py             采购、销售和库存业务
seed.py                演示数据
web/                   前端页面、样式和交互
data/                  SQLite 数据库文件
tests/                 HTTP 流程测试
```
