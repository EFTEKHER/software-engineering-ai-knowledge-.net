from django.urls import path

from . import views

urlpatterns = [
    path("", views.products, name="products"),
    path("join/", views.join, name="join"),
    path("cart/", views.cart, name="cart"),
    path("cart/<int:pk>/", views.change_cart, name="change_cart"),
    path("order/", views.place_order, name="place_order"),
    path("orders/<int:pk>/", views.order, name="order"),
    path("api/products/", views.api_products),
]
