import uuid
from concurrent.futures import ThreadPoolExecutor

from django.db import connection
from django.test import TestCase, TransactionTestCase
from django.urls import reverse

from .models import Order, Product, User
from .services import CannotBuy, checkout


class Shop(TestCase):
    def setUp(self):
        self.asha = User.objects.create_user("asha", password="long-enough-1")
        self.rice = Product.objects.create(name="Rice", price=80, stock=3)
        self.tea = Product.objects.create(name="Tea", price=60, stock=10)

    def test_buying_with_the_real_pages(self):
        for p in (self.rice, self.rice, self.tea):
            self.client.post(reverse("change_cart", args=[p.pk]), {"do": "add"})
        self.assertContains(self.client.get(reverse("cart")), "Total: 220 taka")
        self.client.force_login(self.asha)                         # the cart stays after the login
        answer = self.client.post(reverse("place_order"), {"address": "House 7, Dhaka", "key": uuid.uuid4()}, follow=True)
        self.assertContains(answer, "Total: 220 taka")
        self.rice.refresh_from_db()
        self.assertEqual(self.rice.stock, 1)

    def test_the_old_bill_keeps_the_old_price(self):
        order = checkout(self.asha, {self.rice.pk: 1}, "Dhaka", uuid.uuid4())
        Product.objects.update(price=999)
        self.assertEqual((order.total, order.lines.get().price), (80, 80))

    def test_same_key_same_order(self):
        key = uuid.uuid4()
        orders = {checkout(self.asha, {self.rice.pk: 1}, "Dhaka", key).pk for _ in range(3)}
        self.rice.refresh_from_db()
        self.assertEqual((len(orders), self.rice.stock), (1, 2))

    def test_all_or_nothing(self):
        with self.assertRaisesMessage(CannotBuy, "Only 3 of Rice left"):
            checkout(self.asha, {self.tea.pk: 2, self.rice.pk: 4}, "Dhaka", uuid.uuid4())
        self.tea.refresh_from_db()
        self.assertEqual((self.tea.stock, Order.objects.count()), (10, 0))

    def test_nobody_sees_the_order_of_another(self):
        order = checkout(self.asha, {self.rice.pk: 1}, "Dhaka", uuid.uuid4())
        self.client.force_login(User.objects.create_user("eve"))
        self.assertEqual(self.client.get(reverse("order", args=[order.pk])).status_code, 404)

    def test_the_list_stays_quick(self):
        Product.objects.bulk_create(Product(name=f"P{i}", price=1, stock=1) for i in range(50))
        with self.assertNumQueries(2):                             # count and one page
            self.client.get(reverse("products"))


class Crowd(TransactionTestCase):
    def test_12_customers_want_5_pieces(self):
        p = Product.objects.create(name="Honey", price=500, stock=5)
        users = [User.objects.create(username=f"u{i}") for i in range(12)]

        def buy(u):
            try:
                return bool(checkout(u, {p.pk: 1}, "Dhaka", uuid.uuid4()))
            except CannotBuy:
                return False
            finally:
                connection.close()

        with ThreadPoolExecutor(12) as pool:
            results = list(pool.map(buy, users))
        p.refresh_from_db()
        self.assertEqual((results.count(True), p.stock, Order.objects.count()), (5, 0, 5))
