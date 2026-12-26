"""Database access for the application."""
from contextlib import contextmanager
from pathlib import Path
import os
import re
import sqlite3

ROOT = Path(__file__).resolve().parent
BACKEND = os.environ.get('SUPERMARKET_DB', 'sqlite').lower()
DB_PATH = Path(os.environ.get('SUPERMARKET_SQLITE_PATH', str(ROOT / 'data' / 'supermarket.sqlite3')))


class Database:
    def __init__(self, connection):
        self.connection = connection

    def execute(self, sql, params=()):
        cursor = self.connection.cursor()
        cursor.execute(sql, tuple(params))
        return cursor

    def all(self, sql, params=()):
        cursor = self.execute(sql, params)
        names = [column[0] for column in cursor.description]
        return [dict(zip(names, row)) for row in cursor.fetchall()]

    def one(self, sql, params=()):
        rows = self.all(sql, params)
        return rows[0] if rows else None

    def insert(self, table, values):
        columns = list(values)
        marks = ','.join('?' for _ in columns)
        output = ' OUTPUT INSERTED.id' if BACKEND == 'sqlserver' else ''
        cursor = self.execute(
            f"INSERT INTO {table} ({','.join(columns)}){output} VALUES ({marks})",
            list(values.values()),
        )
        return int(cursor.fetchone()[0] if BACKEND == 'sqlserver' else cursor.lastrowid)


@contextmanager
def session(write=False):
    if BACKEND == 'sqlserver':
        import pyodbc
        connection = pyodbc.connect(os.environ['SUPERMARKET_SQLSERVER_CONNECTION'], autocommit=False)
    elif BACKEND == 'sqlite':
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        connection = sqlite3.connect(DB_PATH, timeout=20)
        connection.execute('PRAGMA foreign_keys = ON')
        if write:
            connection.execute('BEGIN IMMEDIATE')
    else:
        raise ValueError('未知数据库类型')
    try:
        yield Database(connection)
        connection.commit()
    except Exception as exc:
        connection.rollback()
        if isinstance(exc, sqlite3.IntegrityError) or type(exc).__name__ == 'IntegrityError':
            raise ValueError('数据重复或仍被其他记录引用，请检查后重试') from exc
        raise
    finally:
        connection.close()


def initialize():
    if BACKEND == 'sqlite':
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        with sqlite3.connect(DB_PATH) as connection:
            connection.execute('PRAGMA foreign_keys = ON')
            connection.executescript((ROOT / 'schema.sql').read_text(encoding='utf-8'))
    elif BACKEND == 'sqlserver':
        with session(write=True) as db:
            script = (ROOT / 'sqlserver_schema.sql').read_text(encoding='utf-8')
            for batch in re.split(r'^\s*GO\s*$', script, flags=re.MULTILINE | re.IGNORECASE):
                if batch.strip():
                    db.execute(batch)
    else:
        raise ValueError('未知数据库类型')
    from seed import seed
    with session(write=True) as db:
        if not db.one('SELECT id FROM stores'):
            seed(db)
