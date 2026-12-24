"""The rules for buying. The page, the API and the tests all come through here."""
from django.db import transaction

from .models import Line, Order, Product


class CannotBuy(Exception):
    """The text is meant for the customer."""


@transaction.atomic
def checkout(customer, cart: dict[int, int], address: str, key) -> Order:
    wanted = {pk: n for pk, n in cart.items() if n > 0}
    if not wanted:
        raise CannotBuy("Your cart is empty")

    # hold the products, always in the same order, so that nobody waits for ever
    products = {p.pk: p for p in Product.objects.select_for_update().filter(pk__in=wanted).order_by("pk")}

    # the same button pressed twice? here is your order
    if old := Order.objects.filter(customer=customer, key=key).first():
        return old

    for pk, n in wanted.items():
        p = products.get(pk)
        if not p or not p.live:
            raise CannotBuy("A product is no longer for sale")
        if p.stock < n:
            raise CannotBuy(f"Only {p.stock} of {p.name} left" if p.stock else f"{p.name} is sold out")
        p.stock -= n

    Product.objects.bulk_update(products.values(), ["stock"])
    order = Order.objects.create(customer=customer, key=key, address=address, total=sum(products[pk].price * n for pk, n in wanted.items()))
    Line.objects.bulk_create(Line(order=order, product=products[pk], count=n, price=products[pk].price) for pk, n in wanted.items())
    return order
