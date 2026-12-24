import uuid

from django import forms
from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.core.paginator import Paginator
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET, require_POST

from .models import Product, User
from .services import CannotBuy, checkout


class JoinForm(UserCreationForm):
    class Meta:
        model = User
        fields = ["username", "phone"]


class OrderForm(forms.Form):
    address = forms.CharField(min_length=5, max_length=200)
    key = forms.UUIDField()


def get_cart(request) -> dict[int, int]:
    return {int(k): v for k, v in request.session.get("cart", {}).items()}


def basket(request):
    """For all templates: how many things are in the cart?"""
    return {"in_cart": sum(get_cart(request).values()) if hasattr(request, "session") else 0}


def products(request):
    found = Product.objects.filter(live=True, name__icontains=request.GET.get("q", ""))
    return render(request, "store/products.html", {"page": Paginator(found, 12).get_page(request.GET.get("page"))})


def join(request):
    form = JoinForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        login(request, form.save())
        return redirect("products")
    return render(request, "registration/login.html", {"form": form, "title": "New account"})


@require_POST
def change_cart(request, pk):
    get_object_or_404(Product, pk=pk, live=True)
    cart = get_cart(request)
    cart[pk] = max(0, min(20, cart.get(pk, 0) + (1 if request.POST.get("do") == "add" else -1)))
    request.session["cart"] = {str(k): v for k, v in cart.items() if v}
    return redirect(request.POST.get("back") == "cart" and "cart" or "products")


def cart(request):
    mine = get_cart(request)
    lines = [{"product": p, "count": mine[p.pk], "sum": p.price * mine[p.pk]} for p in Product.objects.filter(pk__in=mine)]
    return render(request, "store/cart.html", {"lines": lines, "total": sum(x["sum"] for x in lines), "key": uuid.uuid4()})


@require_POST
@login_required
def place_order(request):
    form = OrderForm(request.POST)
    if not form.is_valid():
        messages.error(request, "Please write your address")
        return redirect("cart")
    try:
        order = checkout(request.user, get_cart(request), **form.cleaned_data)
    except CannotBuy as e:
        messages.error(request, str(e))
        return redirect("cart")
    request.session["cart"] = {}
    return redirect("order", order.pk)


@login_required
def order(request, pk):
    o = get_object_or_404(request.user.orders.prefetch_related("lines__product"), pk=pk)
    return render(request, "store/order.html", {"order": o})


@require_GET
def api_products(request):
    return JsonResponse({"products": [{"id": p.pk, "name": p.name, "price": p.price, "in_stock": p.stock > 0} for p in Product.objects.filter(live=True)]})
