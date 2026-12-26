"""Generate a SQL Server equivalent of the SQLite schema."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
source = (root / 'schema.sql').read_text(encoding='utf-8')
statements = []
for statement in source.split(';'):
    statement = statement.strip()
    if not statement or statement.startswith('PRAGMA'):
        continue
    statement = statement.replace('INTEGER PRIMARY KEY AUTOINCREMENT', 'INT IDENTITY(1,1) PRIMARY KEY')
    statement = re.sub(r'\bINTEGER\b', 'INT', statement)
    statement = re.sub(r'\bTEXT\b', 'NVARCHAR(400)', statement)
    table = re.match(r'CREATE TABLE IF NOT EXISTS (\w+)', statement)
    index = re.match(r'CREATE INDEX IF NOT EXISTS (\w+) ON (\w+)', statement)
    view = re.match(r'CREATE VIEW IF NOT EXISTS (\w+)', statement)
    if table:
        name = table.group(1)
        statement = statement.replace('CREATE TABLE IF NOT EXISTS', 'CREATE TABLE', 1)
        statement = f"IF OBJECT_ID(N'dbo.{name}', N'U') IS NULL\n{statement}"
    elif index:
        name, table_name = index.groups()
        statement = statement.replace('CREATE INDEX IF NOT EXISTS', 'CREATE INDEX', 1)
        statement = (f"IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'{name}' "
                     f"AND object_id = OBJECT_ID(N'dbo.{table_name}'))\n{statement}")
    elif view:
        statement = statement.replace('CREATE VIEW IF NOT EXISTS', 'CREATE OR ALTER VIEW', 1)
    statements.append(statement + ';')
(root / 'sqlserver_schema.sql').write_text('\nGO\n\n'.join(statements) + '\nGO\n', encoding='utf-8')
