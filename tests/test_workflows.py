"""HTTP workflow tests using an isolated temporary database."""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
import unittest
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


class WorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        cls.base = f'http://127.0.0.1:{port}/api'
        env = dict(os.environ, SUPERMARKET_DB='sqlite',
                   SUPERMARKET_SQLITE_PATH=str(Path(cls.temp.name) / 'test.sqlite3'))
        cls.server = subprocess.Popen([sys.executable, '-m', 'uvicorn', 'app:app', '--host',
                                       '127.0.0.1', '--port', str(port)], cwd=ROOT, env=env,
                                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(120):
            if cls.server.poll() is not None:
                raise RuntimeError('测试服务启动失败')
            try:
                cls.request('/config')
                return
            except (URLError, TimeoutError):
                time.sleep(.25)
        cls.server.terminate()
        raise RuntimeError('测试服务启动超时')

    @classmethod
    def tearDownClass(cls):
        cls.server.terminate()
        cls.server.wait(timeout=15)
        cls.temp.cleanup()

    @classmethod
    def request(cls, path, data=None, method=None):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8') if data is not None else None
        req = Request(cls.base + path, data=body, method=method,
                      headers={'Content-Type': 'application/json'})
        try:
            with urlopen(req, timeout=10) as response:
                return response.status, json.load(response)
        except HTTPError as exc:
            with exc:
                return exc.code, json.load(exc)

    def test_01_dashboard_and_master_data(self):
        code, dashboard = self.request('/dashboard')
        self.assertEqual(code, 200)
        self.assertGreater(dashboard['today']['orders'], 0)
        self.assertEqual(len(dashboard['analytics']['daily']), 7)
        code, created = self.request('/entities/categories', dict(name='测试分类', parent_id=None, sort_order=99))
        self.assertEqual(code, 200)
        category_id = created['id']
        code, _ = self.request(f'/entities/categories/{category_id}',
                               dict(name='测试分类更新', parent_id=category_id, sort_order=99), 'PUT')
        self.assertEqual(code, 400)
        code, _ = self.request(f'/entities/categories/{category_id}',
                               dict(name='测试分类更新', parent_id=None, sort_order=99), 'PUT')
        self.assertEqual(code, 200)
        code, _ = self.request(f'/entities/categories/{category_id}', method='DELETE')
        self.assertEqual(code, 200)

    def test_02_purchase_sale_and_rollback(self):
        _, lookups = self.request('/lookups')
        store, staff, member = lookups['stores'][0]['id'], lookups['staff'][0]['id'], lookups['members'][0]['id']
        relation = lookups['supplies'][0]
        product, supplier = relation['product_id'], relation['supplier_id']

        def stock():
            _, rows = self.request(f'/inventory?store_id={store}')
            return next(r['quantity'] for r in rows if r['product_id'] == product)

        before = stock()
        code, purchase = self.request('/orders/purchases', dict(store_id=store, staff_id=staff,
            supplier_id=supplier, items=[dict(product_id=product, quantity=5)]))
        self.assertEqual(code, 200)
        self.assertEqual(stock(), before + 5)
        _, detail = self.request(f"/orders/purchases/{purchase['id']}")
        self.assertEqual(detail['items'][0]['quantity'], 5)
        _, members_before = self.request('/entities/members')
        points_before = next(r['points'] for r in members_before if r['id'] == member)
        code, sale = self.request('/orders/sales', dict(store_id=store, staff_id=staff, member_id=member,
            discount_cents=0, items=[dict(product_id=product, quantity=2)]))
        self.assertEqual(code, 200)
        self.assertEqual(stock(), before + 3)
        _, detail = self.request(f"/orders/sales/{sale['id']}")
        _, members_after = self.request('/entities/members')
        points_after = next(r['points'] for r in members_after if r['id'] == member)
        self.assertEqual(points_after, points_before + detail['header']['earned_points'])
        _, orders_before = self.request(f'/orders/sales?store_id={store}')
        code, _ = self.request('/orders/sales', dict(store_id=store, staff_id=staff, member_id=member,
            items=[dict(product_id=product, quantity=100000)]))
        self.assertEqual(code, 400)
        self.assertEqual(stock(), before + 3)
        _, orders_after = self.request(f'/orders/sales?store_id={store}')
        self.assertEqual(len(orders_before), len(orders_after))

    def test_03_inventory_adjustment_and_reports(self):
        _, lookups = self.request('/lookups')
        store, product = lookups['stores'][0]['id'], lookups['products'][0]['id']
        code, _ = self.request('/inventory/adjust', dict(store_id=store, product_id=product, quantity=17, note='测试盘点'))
        self.assertEqual(code, 200)
        _, rows = self.request(f'/inventory?store_id={store}')
        self.assertEqual(next(r['quantity'] for r in rows if r['product_id'] == product), 17)
        _, movements = self.request(f'/movements?store_id={store}')
        self.assertEqual(movements[0]['note'], '测试盘点')
        code, report = self.request(f'/reports?days=30&store_id={store}')
        self.assertEqual(code, 200)
        self.assertEqual(len(report['daily']), 30)
        self.assertEqual(len(report['stores']), 1)


if __name__ == '__main__':
    unittest.main()
