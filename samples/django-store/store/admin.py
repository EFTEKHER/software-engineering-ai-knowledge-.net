from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Line, Order, Product, User

admin.site.register(User, UserAdmin)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "price", "stock", "live"]
    list_editable = ["price", "stock", "live"]
    search_fields = ["name"]


class LineInline(admin.TabularInline):
    model = Line
    extra = 0
    fields = ["product", "count", "price"]

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False                                               # a bill stays as it is


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "customer", "total", "state", "created"]
    list_editable = ["state"]
    list_filter = ["state", "created"]
    list_select_related = ["customer"]
    readonly_fields = ["customer", "total", "key", "created"]
    inlines = [LineInline]

    def has_add_permission(self, request):
        return False
