import uuid

from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator
from django.db import models


class User(AbstractUser):
    phone = models.CharField(max_length=11, blank=True)


class Product(models.Model):
    name = models.CharField(max_length=80, unique=True)
    price = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    stock = models.PositiveIntegerField(default=0)
    live = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Order(models.Model):
    class State(models.TextChoices):
        NEW = "new", "We are packing it"
        SENT = "sent", "On its way"
        DONE = "done", "Delivered"

    customer = models.ForeignKey(User, models.PROTECT, related_name="orders")
    key = models.UUIDField(default=uuid.uuid4)                     # the same button pressed twice
    state = models.CharField(max_length=10, choices=State, default=State.NEW)
    address = models.CharField(max_length=200)
    total = models.PositiveIntegerField()
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-id"]
        constraints = [models.UniqueConstraint(fields=["customer", "key"], name="each_key_once")]

    def __str__(self):
        return f"Order {self.pk}"


class Line(models.Model):
    order = models.ForeignKey(Order, models.CASCADE, related_name="lines")
    product = models.ForeignKey(Product, models.PROTECT)
    count = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    price = models.PositiveIntegerField()  # as it was on that day
