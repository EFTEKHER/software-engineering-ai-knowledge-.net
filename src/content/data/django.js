const r = String.raw;
export default {
  basic: [
["Your first Django page · প্রথম Django পাতা","Django brings nearly everything along: database, forms, login, an admin area. A project holds the settings, an app holds one topic.","Django প্রায় সব সাথে আনে: database, form, login, admin। Project রাখে setting, app রাখে এক বিষয়।","A furnished flat. You move in and only bring your own things.","সাজানো flat। উঠে পড়েন, শুধু নিজের জিনিস আনেন।",r`# === shop/views.py
from django.http import HttpResponse, JsonResponse


def home(request):
    return HttpResponse("<h1>Welcome to my shop</h1>")


def hello(request, name):
    return HttpResponse(f"Hello {name}!")


def search(request):
    return JsonResponse({"you search": request.GET.get("q", ""), "method": request.method})

# === shop/urls.py
from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("hello/<slug:name>/", views.hello, name="hello"),
    path("search/", views.search, name="search"),
]`,"Forgetting to put the app into INSTALLED_APPS. Then Django does not see your tables.","App-টা INSTALLED_APPS-এ না দেওয়া। তখন Django আপনার table দেখে না।","What are project and app?","Project আর app কী?","The project is the whole website. An app is a part like shop, blog or accounts.","Project পুরো website। App হলো shop, blog বা accounts-এর মতো এক অংশ।",{"lang": "python", "noTry": 1, "note": ["Start: pip install django, django-admin startproject config ., python manage.py startapp shop, put \"shop\" into INSTALLED_APPS, add path(\"\", include(\"shop.urls\")) in config/urls.py, then python manage.py runserver. All lessons here build on such a project.", "শুরু: pip install django, django-admin startproject config ., python manage.py startapp shop, INSTALLED_APPS-এ \"shop\" দিন, config/urls.py-তে path(\"\", include(\"shop.urls\")) দিন, তারপর python manage.py runserver। এখানের সব পাঠ এমন project-এর উপর।"], "check": "from pyweb_lab import *\ndjango(\"curl localhost:5000/ #! curl -s $B/\", \"curl localhost:5000/hello/Asha/ #! curl -s $B/hello/Asha/\", \"curl -i localhost:5000/hello/Asha #! curl -si $B/hello/Asha | grep -E 'HTTP|Location'\", \"curl 'localhost:5000/search/?q=tea' #! curl -s \\\"$B/search/?q=tea\\\"\")"}],
["Models: tables in Python · Model: Python-এ table","A model class is a table. makemigrations writes down what has changed, migrate carries it out.","Model class একটা table। makemigrations কী বদলেছে লেখে, migrate সেটা চালায়।","The plan of a house and the building log: first draw, then build, and every step is written down.","বাড়ির নকশা আর নির্মাণ খাতা: আগে আঁকা, পরে বানানো, প্রতি ধাপ লেখা।",r`# === shop/models.py
from django.core.validators import MinValueValidator
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=40, unique=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    class State(models.TextChoices):
        DRAFT = "draft", "Not visible yet"
        LIVE = "live", "In the shop"

    name = models.CharField(max_length=80)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    taka = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    stock = models.PositiveIntegerField(default=0)
    state = models.CharField(max_length=10, choices=State, default=State.DRAFT)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        constraints = [models.UniqueConstraint(fields=["name", "category"], name="name_once_per_category")]

    def __str__(self):
        return f"{self.name}, {self.taka} taka"

# === try.py
from shop.models import Category, Product

drinks = Category.objects.create(name="Drinks")
tea = Product.objects.create(name="Tea", category=drinks, taka=60, stock=5)
Product.objects.create(name="Coffee", category=drinks, taka=200, state="live")
print(tea, "|", tea.get_state_display(), "|", drinks.products.count(), "products")

tea.taka = 65
tea.save()
print(Product.objects.get(pk=tea.pk))
try:
    drinks.delete()
except Exception as e:
    print(type(e).__name__, "- there are still products in it")`,"Deleting migration files when something is stuck. They are the history of your database. Put them into Git.","আটকালে migration file মোছা। এগুলো database-এর ইতিহাস। Git-এ রাখুন।","null=True or blank=True?","null=True, না blank=True?","null is about the database, blank is about forms. For texts take only blank=True.","null database-এর ব্যাপার, blank form-এর। লেখার জন্য শুধু blank=True নিন।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(shell=True, show=True)"}],
["The admin: an office for free · Admin: বিনা খরচে অফিস","Django builds a complete administration from your models: lists, search, filters, forms and rights.","Django আপনার model থেকে পুরো administration বানায়: list, search, filter, form আর অধিকার।","You rent a shop, and the back office with desk and cupboard is already there.","দোকান ভাড়া নিলেন, পেছনের অফিস টেবিল-আলমারিসহ আগেই তৈরি।",r`# === shop/models.py
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=40, unique=True)

    class Meta:
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=80)
    category = models.ForeignKey(Category, on_delete=models.PROTECT)
    taka = models.PositiveIntegerField()
    stock = models.PositiveIntegerField(default=0)
    live = models.BooleanField(default=False)

    def __str__(self):
        return self.name

# === shop/admin.py
from django.contrib import admin

from .models import Category, Product

admin.site.register(Category)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "taka", "how_much", "live"]
    list_editable = ["taka", "live"]
    list_filter = ["live", "category"]
    list_select_related = ["category"]
    search_fields = ["name"]
    actions = ["show"]

    @admin.display(description="Stock", ordering="stock")
    def how_much(self, p):
        return "SOLD OUT" if p.stock == 0 else f"only {p.stock}" if p.stock < 5 else p.stock

    @admin.action(description="Put into the shop")
    def show(self, request, products):
        self.message_user(request, f"{products.update(live=True)} products are visible now")`,"Giving the admin to customers. It is for your own staff. Customers get their own pages.","Customer-দের admin দেওয়া। এটা নিজের কর্মীদের জন্য। Customer-এর আলাদা পাতা।","How do I get the first login?","প্রথম login পাব কীভাবে?","python manage.py createsuperuser asks for name and password.","python manage.py createsuperuser নাম আর password জিজ্ঞেস করে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(users=True, seed=\"from shop.models import *\\nc=[Category.objects.create(name=n) for n in ('Food','Drinks')]\\n[Product.objects.create(name=n,category=c[k],taka=t,stock=s,live=l) for n,k,t,s,l in (('Rice',0,80,40,True),('Lentils',0,120,3,True),('Tea',1,60,0,True),('Honey',0,500,8,False))]\\n\", pages=[(\"the list\", \"/admin/login/?next=/admin/shop/product/\", 'await p.fill(\"#id_username\", \"boss\"); await p.fill(\"#id_password\", \"lab-boss-123\"); await p.click(\"[type=submit]\"); await p.waitForSelector(\"#result_list\");'), (\"one product\", \"/admin/shop/product/1/change/\", \"\")], size=(900, 560))"}],
["Ask the database: QuerySets · Database-কে জিজ্ঞেস: QuerySet","A QuerySet is a question that you build step by step. Django only asks the database when you need the answer.","QuerySet হলো ধাপে ধাপে গড়া প্রশ্ন। উত্তর লাগলে তবেই Django database-কে জিজ্ঞেস করে।","A shopping list: you write and cross out at home, and go to the market only once.","বাজারের তালিকা: ঘরে বসে লেখেন-কাটেন, বাজারে যান একবার।",r`# === shop/models.py
from django.db import models


class Customer(models.Model):
    name = models.CharField(max_length=40)


class Order(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="orders")
    taka = models.PositiveIntegerField()
    paid = models.BooleanField(default=False)


class Product(models.Model):
    name = models.CharField(max_length=40)
    stock = models.PositiveIntegerField()

# === try.py
from django.db import connection
from django.db.models import Count, F, Q, Sum
from django.test.utils import CaptureQueriesContext
from shop.models import Customer, Order, Product

for name, orders in {"Asha": [120, 300], "Babul": [40], "Chan": []}.items():
    c = Customer.objects.create(name=name)
    Order.objects.bulk_create(Order(customer=c, taka=t, paid=t > 100) for t in orders)

print(list(Order.objects.filter(taka__gte=100, customer__name__startswith="A").values_list("taka", flat=True)))
print(Order.objects.exclude(paid=True).count(), Order.objects.filter(Q(taka__lt=50) | Q(taka__gt=200)).count())
print(Order.objects.aggregate(Sum("taka")))
print(list(Customer.objects.annotate(n=Count("orders"), taka=Sum("orders__taka", default=0)).order_by("-taka").values("name", "n", "taka")))

def count(f):
    with CaptureQueriesContext(connection) as q:
        f()
    return len(q)

print("queries, slow:", count(lambda: [o.customer.name for o in Order.objects.all()]))
print("queries, select_related:", count(lambda: [o.customer.name for o in Order.objects.select_related("customer")]))
print("queries, prefetch_related:", count(lambda: [len(c.orders.all()) for c in Customer.objects.prefetch_related("orders")]))

Product.objects.create(name="Tea", stock=1)
sell = lambda: Product.objects.filter(name="Tea", stock__gte=1).update(stock=F("stock") - 1)
print("sold:", sell(), "sold again:", sell())`,"Changing the stock with product.stock -= 1 and save(). Two buyers at once, and one sale is lost. Use F().","product.stock -= 1 আর save() দিয়ে stock বদল। একসাথে দুই ক্রেতা, এক বিক্রি হারায়। F() নিন।","How do I see the SQL?","SQL দেখব কীভাবে?","print(queryset.query), or the Django Debug Toolbar.","print(queryset.query), বা Django Debug Toolbar।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(shell=True)"}],
  ],
  mid: [
["Pages: class-based views and templates · পাতা: class-based view ও template","For lists, details and forms Django has finished classes. You only say which model and which template.","List, বিস্তারিত আর form-এর জন্য Django-র তৈরি class আছে। শুধু বলেন কোন model, কোন template।","Ready-made curry paste. You add your vegetables, and it is still your dish.","তৈরি মসলার paste। আপনি সবজি দেন, তবু রান্না আপনারই।",r`# === shop/models.py
from django.db import models
from django.urls import reverse


class Product(models.Model):
    name = models.CharField(max_length=60)
    taka = models.PositiveIntegerField()
    about = models.TextField(blank=True)

    def get_absolute_url(self):
        return reverse("product", args=[self.pk])

# === shop/views.py
from django.views.generic import DetailView, ListView

from .models import Product


class ProductList(ListView):
    model = Product
    ordering = "name"
    paginate_by = 3

    def get_queryset(self):
        return super().get_queryset().filter(name__icontains=self.request.GET.get("q", ""))


class ProductDetail(DetailView):
    model = Product

# === shop/urls.py
from django.urls import path

from .views import ProductDetail, ProductList

urlpatterns = [path("", ProductList.as_view(), name="products"), path("products/<int:pk>/", ProductDetail.as_view(), name="product")]

# === shop/templates/base.html
<!doctype html><meta name="viewport" content="width=device-width"><title>{% block title %}Shop{% endblock %}</title>
<style>body { font: 18px system-ui; padding: 14px; background: #f5f7fa } .p { display: block; background: #fff; padding: 12px; margin: 8px 0; border-radius: 10px; text-decoration: none; color: #123 } input { font: inherit; padding: 8px }</style>
{% block main %}{% endblock %}

# === shop/templates/shop/product_list.html
{% extends "base.html" %}
{% block main %}
  <form><input name="q" value="{{ request.GET.q }}" placeholder="Search"></form>
  {% for p in object_list %}<a class="p" href="{{ p.get_absolute_url }}">{{ p.name }} <b>{{ p.taka }} taka</b></a>{% empty %}<p>Nothing found</p>{% endfor %}
  {% if is_paginated %}Page {{ page_obj.number }} of {{ paginator.num_pages }}
    {% if page_obj.has_next %}<a href="{% querystring page=page_obj.next_page_number %}">next</a>{% endif %}{% endif %}
{% endblock %}

# === shop/templates/shop/product_detail.html
{% extends "base.html" %}
{% block title %}{{ object.name }}{% endblock %}
{% block main %}<a href="{% url 'products' %}">back</a><h2>{{ object.name }}</h2><p>{{ object.about }}</p><b>{{ object.taka }} taka</b>{% endblock %}`,"Using a class for everything. If you fight against it, write a small function instead.","সব কিছুতে class। এর সাথে লড়াই লাগলে ছোট function লিখুন।","Where do I change what the list shows?","List কী দেখাবে, কোথায় বদলাব?","In get_queryset. What else the template needs goes into get_context_data.","get_queryset-এ। Template-এর বাড়তি জিনিস get_context_data-তে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(seed=\"from shop.models import *\\n[Product.objects.create(name=n,taka=t,about=a) for n,t,a in (('Rice',80,'From Dinajpur'),('Rice cake',120,'Sweet, for winter'),('Tea',60,'From Sylhet'),('Honey',500,'From the Sundarbans'),('Oil',210,'Mustard'))]\", pages=[(\"page 1\", \"/\", \"\"), (\"search\", \"/?q=rice\", \"\"), (\"one product\", None, 'await p.click(\"a.p\");')], size=(380, 430))"}],
["Forms from models · Model থেকে form","A ModelForm takes its fields and rules from the model. You only add what is special.","ModelForm ঘর আর নিয়ম model থেকে নেয়। শুধু বিশেষটুকু যোগ করেন।","The tailor already has your measures. You only say: a bit longer, please.","দর্জির কাছে মাপ আছে। শুধু বলেন: একটু লম্বা।",r`# === shop/models.py
from django.db import models


class Booking(models.Model):
    phone = models.CharField(max_length=11)
    start = models.DateField("From")
    end = models.DateField("Until")
    confirmed = models.BooleanField(default=False)

# === shop/forms.py
import re

from django import forms
from django.utils import timezone

from .models import Booking

DATE = forms.DateInput(attrs={"type": "date"}, format="%Y-%m-%d")


class BookingForm(forms.ModelForm):
    phone = forms.CharField(max_length=20)

    class Meta:
        model = Booking
        fields = ["phone", "start", "end"]                # confirmed is our business
        widgets = {"start": DATE, "end": DATE}

    def clean_phone(self):
        phone = re.sub(r"\D", "", self.cleaned_data["phone"])
        if not re.fullmatch(r"01[3-9]\d{8}", phone):
            raise forms.ValidationError("11 digits, starts with 01")
        return phone

    def clean(self):
        data = super().clean()
        start, end = data.get("start"), data.get("end")
        if start and start < timezone.localdate():
            self.add_error("start", "This day is over")
        if start and end and end <= start:
            raise forms.ValidationError("The end must come after the start")
        return data

# === shop/views.py
from django.contrib import messages
from django.shortcuts import redirect, render

from .forms import BookingForm


def book(request):
    form = BookingForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        b = form.save()
        messages.success(request, f"Booked for {b.phone}, {(b.end - b.start).days} nights")
        return redirect("book")
    return render(request, "book.html", {"form": form}, status=422 if form.errors else 200)

# === shop/urls.py
from django.urls import path

from .views import book

urlpatterns = [path("", book, name="book")]

# === shop/templates/book.html
<!doctype html><meta name="viewport" content="width=device-width">
<style>body { font: 18px system-ui; padding: 14px } input, button { font: inherit; padding: 8px; display: block } .errorlist { color: #b00; padding: 0; list-style: none; margin: 4px 0 } .ok { background: #d9f5e5; padding: 10px }</style>
{% for m in messages %}<p class="ok">{{ m }}</p>{% endfor %}
<h2>Book a room</h2>
<form method="post" novalidate>{% csrf_token %}{{ form.as_div }}<br><button>Book</button></form>`,"fields = \"__all__\". One day somebody adds \"is_vip\" to the model, and everybody can tick it.","fields = \"__all__\"। একদিন কেউ model-এ \"is_vip\" যোগ করে, আর সবাই tick দিতে পারে।","clean_phone or clean?","clean_phone, না clean?","clean_phone looks at one field, clean at several together.","clean_phone এক ঘর দেখে, clean কয়েকটা একসাথে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(pages=[(\"wrong\", \"/\", 'await p.fill(\"[name=phone]\", \"123\"); await p.fill(\"[name=start]\", \"2030-05-10\"); await p.fill(\"[name=end]\", \"2030-05-08\"); await p.click(\"button\");'), (\"right\", \"/\", 'await p.fill(\"[name=phone]\", \"01711-222333\"); await p.fill(\"[name=start]\", \"2030-05-10\"); await p.fill(\"[name=end]\", \"2030-05-12\"); await p.click(\"button\");')], size=(400, 520))"}],
["Login, rights and own data · Login, অধিকার ও নিজের data","Users, sessions, password reset and groups are finished. Your job is to show everybody only his own things.","User, session, password reset আর group তৈরি আছে। আপনার কাজ সবাইকে শুধু নিজের জিনিস দেখানো।","A bank with lockers. The key fits only one of them.","Locker-ওয়ালা bank। চাবি শুধু একটায় লাগে।",r`# === shop/models.py
from django.conf import settings
from django.db import models


class Note(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notes")
    text = models.CharField(max_length=200)

# === shop/views.py
from django.contrib.auth.decorators import login_required, permission_required
from django.contrib.auth.mixins import LoginRequiredMixin
from django.http import JsonResponse
from django.views.generic import View
from django.shortcuts import get_object_or_404


@login_required
def notes(request):
    return JsonResponse({"user": request.user.username, "notes": list(request.user.notes.values("id", "text"))})


class NoteDetail(LoginRequiredMixin, View):
    def get(self, request, pk):
        note = get_object_or_404(request.user.notes, pk=pk)
        return JsonResponse({"text": note.text})


@login_required
@permission_required("shop.view_note", raise_exception=True)
def report(request):
    return JsonResponse({"all": "numbers"})

# === shop/urls.py
from django.contrib.auth.views import LoginView, LogoutView
from django.urls import path

from .views import NoteDetail, notes, report

urlpatterns = [
    path("", notes),
    path("notes/<int:pk>/", NoteDetail.as_view()),
    path("report/", report),
    path("accounts/login/", LoginView.as_view(template_name="login.html"), name="login"),
    path("accounts/logout/", LogoutView.as_view(), name="logout"),
]

# === shop/templates/login.html
<form method="post">{% csrf_token %}{{ form.as_p }}<button>Log in</button></form>`,"Beginning a real project with the normal User and changing it later. Make your own user model on the first day.","সাধারণ User দিয়ে আসল project শুরু, পরে বদল। প্রথম দিনই নিজের user model বানান।","Where does Django keep passwords?","Django password কোথায় রাখে?","Nowhere. It keeps a slow hash with salt, and checks against that.","কোথাও না। Salt-সহ ধীর hash রাখে, তার সাথে মেলায়।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(\"curl -i localhost:5000/ #! curl -si $B/ | grep -E 'HTTP|Location'\", \"asha logs in #! T=$(curl -s -c j $B/accounts/login/ | grep -oE 'value=\\\"[^\\\"]{40,}' | cut -c8-); curl -s -b j -c j -o /dev/null -w '%{http_code}' -d \\\"csrfmiddlewaretoken=$T&username=asha&password=lab-asha-123\\\" $B/accounts/login/\", \"her notes #! curl -s -b j $B/\", \"a note of babul: curl -b jar localhost:5000/notes/2/ #! curl -s -o /dev/null -w '%{http_code}' -b j $B/notes/2/\", \"the report #! curl -s -o /dev/null -w '%{http_code}' -b j $B/report/\", users=True, seed=\"from shop.models import *; from django.contrib.auth.models import User\\nNote.objects.create(owner=User.objects.get(username='asha'),text='Buy rice'); Note.objects.create(owner=User.objects.get(username='babul'),text='Secret of Babul')\\n\", settings='LOGIN_REDIRECT_URL = \"/\"')"}],
["How Django middleware works · Django middleware কীভাবে চলে","Middleware is a chain around all views. Each link sees the request on the way in and the answer on the way out.","Middleware হলো সব view-র চারপাশের শিকল। প্রতি কড়া ঢোকার সময় request আর বেরোনোর সময় উত্তর দেখে।","Layers of an onion. You go in from the outside, and out again in the opposite order.","পেঁয়াজের স্তর। বাইরে থেকে ঢোকেন, উল্টো ক্রমে বেরোন।",r`# === shop/middleware.py
import sys
import time

from django.http import HttpResponseForbidden, JsonResponse


def timing(get_response):
    print("setup: once, when the server starts", file=sys.stderr)

    def middleware(request):
        start = time.perf_counter()
        print("in ", request.path, file=sys.stderr)
        response = get_response(request)                  # all inner layers and the view
        response["x-quick"] = "yes" if time.perf_counter() - start < 0.5 else "no"
        print("out", response.status_code, file=sys.stderr)
        return response

    return middleware


class NoBots:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if "BadBot" in request.headers.get("user-agent", ""):
            return HttpResponseForbidden("no bots, please")          # the view is never reached
        return self.get_response(request)


class JsonErrors:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, e):
        if "json" in request.headers.get("accept", ""):
            return JsonResponse({"error": "Something went wrong"}, status=500)

# === shop/views.py
from django.http import HttpResponse


def home(request):
    return HttpResponse("page")


def crash(request):
    raise RuntimeError("secret details")

# === shop/urls.py
from django.urls import path

from .views import crash, home

urlpatterns = [path("", home), path("crash/", crash)]`,"Wrong order in MIDDLEWARE. Whoever needs request.user must stand below AuthenticationMiddleware.","MIDDLEWARE-এ ভুল ক্রম। যার request.user লাগে, তাকে AuthenticationMiddleware-এর নিচে থাকতে হবে।","What runs only once?","কোনটা একবারই চলে?","The outer function, at the start of the server. The inner one runs for each request.","বাইরের function, server শুরুর সময়। ভেতরেরটা প্রতি request-এ।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(\"curl -i localhost:5000/ #! curl -si $B/ | grep -iE 'HTTP|x-|page'\", \"curl localhost:5000/ -H 'user-agent: BadBot' #! curl -s -w ' %{http_code}' $B/ -H 'user-agent: BadBot'\", \"curl localhost:5000/crash/ -H 'accept: application/json' #! curl -s -w ' %{http_code}' $B/crash/ -H 'accept: application/json'\", settings='MIDDLEWARE = [\"shop.middleware.timing\", \"shop.middleware.NoBots\", *MIDDLEWARE, \"shop.middleware.JsonErrors\"]', log=\"in|out|setup\")"}],
  ],
  adv: [
["A REST API with Django REST Framework · Django REST Framework দিয়ে REST API","A serializer translates between objects and JSON and checks the input. A viewset makes the usual five addresses of it.","Serializer object আর JSON-এর মাঝে অনুবাদ করে, input যাচাই করে। Viewset তা থেকে সাধারণ পাঁচ ঠিকানা বানায়।","A translator at the border who also checks the papers.","সীমান্তের দোভাষী, কাগজও দেখে।",r`# === shop/models.py
from django.core.validators import MinValueValidator
from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=60, unique=True)
    taka = models.IntegerField(validators=[MinValueValidator(1)])
    stock = models.PositiveIntegerField(default=0)

# === shop/api.py
from django.db.models import F
from rest_framework import filters, permissions, routers, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["id", "name", "taka", "in_stock"]

    def get_in_stock(self, p) -> bool:
        return p.stock > 0


class StaffWrites(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.method in permissions.SAFE_METHODS or bool(request.user and request.user.is_staff)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.order_by("id")
    serializer_class = ProductSerializer
    permission_classes = [StaffWrites]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields, ordering_fields = ["name"], ["taka", "name"]

    @action(detail=True, methods=["post"])
    def sell(self, request, pk=None):
        class Input(serializers.Serializer):
            n = serializers.IntegerField(min_value=1)

        data = Input(data=request.data)
        data.is_valid(raise_exception=True)
        n = data.validated_data["n"]
        done = Product.objects.filter(pk=pk, stock__gte=n).update(stock=F("stock") - n)
        return Response({"sold": n}) if done else Response({"error": "not enough"}, status=409)


router = routers.DefaultRouter()
router.register("products", ProductViewSet)

# === shop/urls.py
from django.urls import include, path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .api import router

urlpatterns = [path("api/", include(router.urls)), path("api/token/", TokenObtainPairView.as_view()), path("api/token/refresh/", TokenRefreshView.as_view())]`,"Forgetting permission_classes. Then the whole world may write. Set a strict default in the settings.","permission_classes ভুলে যাওয়া। তখন সারা দুনিয়া লিখতে পারে। Settings-এ কড়া default দিন।","How do React or Flutter log in here?","React বা Flutter এখানে login করে কীভাবে?","With a token. djangorestframework-simplejwt gives a short access token and a refresh token.","Token দিয়ে। djangorestframework-simplejwt ছোট access token আর refresh token দেয়।",{"lang": "python", "noTry": 1, "note": ["pip install djangorestframework djangorestframework-simplejwt, put rest_framework into INSTALLED_APPS and set in REST_FRAMEWORK: JWTAuthentication, IsAuthenticated as default, PAGE_SIZE.", "pip install djangorestframework djangorestframework-simplejwt, INSTALLED_APPS-এ rest_framework, আর REST_FRAMEWORK-এ দিন: JWTAuthentication, default হিসেবে IsAuthenticated, PAGE_SIZE।"], "check": "from pyweb_lab import *\ndjango(\"curl localhost:5000/api/products/ #! curl -s $B/api/products/\", \"write without login #! curl -s -w ' %{http_code}' $B/api/products/ -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Honey\\\",\\\"taka\\\":500}'\", \"get a token #! curl -s $B/api/token/ -H \\\"$J\\\" -d '{\\\"username\\\":\\\"boss\\\",\\\"password\\\":\\\"lab-boss-123\\\"}' | python3 -c 'import json,sys;print(json.load(sys.stdin)[\\\"access\\\"])' > t; cut -c1-20 t\", \"write with the token #! curl -s -w ' %{http_code}' $B/api/products/ -H \\\"$J\\\" -H \\\"Authorization: Bearer $(cat t)\\\" -d '{\\\"name\\\":\\\"Honey\\\",\\\"taka\\\":500}'\", \"nonsense #! curl -s -w ' %{http_code}' $B/api/products/ -H \\\"$J\\\" -H \\\"Authorization: Bearer $(cat t)\\\" -d '{\\\"name\\\":\\\"\\\",\\\"taka\\\":-5}'\", \"curl 'localhost:5000/api/products/?search=tea&ordering=-taka' #! curl -s \\\"$B/api/products/?search=tea&ordering=-taka\\\"\", \"curl localhost:5000/api/products/1/sell/ -d n=99 #! curl -s -w ' %{http_code}' -X POST $B/api/products/1/sell/ -H \\\"$J\\\" -H \\\"Authorization: Bearer $(cat t)\\\" -d '{\\\"n\\\":99}'\", users=True, seed=\"from shop.models import *\\n[Product.objects.create(name=n,taka=t,stock=5) for n,t in (('Rice',80),('Tea',60),('Green tea',140))]\\n\", settings='INSTALLED_APPS += [\"rest_framework\"]; REST_FRAMEWORK = { \"DEFAULT_AUTHENTICATION_CLASSES\": [\"rest_framework_simplejwt.authentication.JWTAuthentication\"], \"DEFAULT_PERMISSION_CLASSES\": [\"rest_framework.permissions.IsAuthenticated\"], \"DEFAULT_PAGINATION_CLASS\": \"rest_framework.pagination.PageNumberPagination\", \"PAGE_SIZE\": 2, \"DEFAULT_RENDERER_CLASSES\": [\"rest_framework.renderers.JSONRenderer\"], }')"}],
["Money and stock: transactions · টাকা ও stock: transaction","atomic makes several steps one: all or nothing. select_for_update holds the rows while you calculate.","atomic কয়েক ধাপকে এক করে: সব, না হয় কিছুই না। select_for_update হিসাবের সময় row ধরে রাখে।","Moving money between two drawers. You do not stop halfway with the notes in your hand.","দুই drawer-এর মাঝে টাকা সরানো। হাতে নোট নিয়ে মাঝপথে থামেন না।",r`# === shop/models.py
from django.db import models, transaction


class NotEnough(Exception):
    pass


class Account(models.Model):
    owner = models.CharField(max_length=40)
    taka = models.IntegerField()

    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(taka__gte=0), name="never_below_zero")]


class Move(models.Model):
    key = models.CharField(max_length=40, unique=True)            # the same button pressed twice
    source = models.ForeignKey(Account, models.PROTECT, related_name="out")
    target = models.ForeignKey(Account, models.PROTECT, related_name="into")
    taka = models.PositiveIntegerField()


@transaction.atomic
def send(key, source_id, target_id, taka):
    accounts = {a.pk: a for a in Account.objects.select_for_update().filter(pk__in=[source_id, target_id]).order_by("pk")}
    if (old := Move.objects.filter(key=key).first()):
        return old
    source, target = accounts[source_id], accounts[target_id]
    if source.taka < taka:
        raise NotEnough(f"{source.owner} has only {source.taka}")
    source.taka -= taka
    target.taka += taka
    source.save()
    target.save()
    transaction.on_commit(lambda: SENT.append(f"{taka} to {target.owner}"))
    return Move.objects.create(key=key, source=source, target=target, taka=taka)


SENT = []                                                         # in real life: an SMS

# === try.py
from concurrent.futures import ThreadPoolExecutor
from django.db import connection
from django.db.models import Sum
from shop.models import Account, Move, NotEnough, SENT, send

a, b = Account.objects.create(owner="Asha", taka=1000), Account.objects.create(owner="Babul", taka=1000)

def one(i):
    try:
        return send(f"k{i % 60}", *((a.pk, b.pk) if i % 2 else (b.pk, a.pk)), 50) and "ok"
    except NotEnough:
        return "not enough"
    finally:
        connection.close()

with ThreadPoolExecutor(16) as pool:
    results = list(pool.map(one, range(120)))                    # 60 different moves, each pressed twice

print("answers:", len(results), "moves:", Move.objects.count(), "messages:", len(SENT))
print("together:", Account.objects.aggregate(s=Sum("taka"))["s"], "taka")
try:
    send("big", a.pk, b.pk, 99999)
except NotEnough as e:
    print("refused:", e)`,"Sending the mail inside the transaction. If it is taken back, the mail is already gone. Use on_commit.","Transaction-এর ভেতরে mail পাঠানো। ফেরত হলে mail তো চলে গেছে। on_commit নিন।","Why sort the accounts before locking?","Lock-এর আগে account সাজানো কেন?","Asha to Babul and Babul to Asha at the same time: both would hold one and wait for the other for ever.","Asha থেকে Babul আর Babul থেকে Asha একসাথে: দুজনেই একটা ধরে অন্যটার জন্য চিরকাল বসে থাকত।",{"lang": "python", "noTry": 1, "note": ["Here Django talks to a real PostgreSQL. SQLite has no row locks.", "এখানে Django আসল PostgreSQL-এর সাথে কথা বলে। SQLite-এ row lock নেই।"], "check": "from pyweb_lab import *\ndjango(shell=True, settings='DATABASES = {\"default\": {\"ENGINE\": \"django.db.backends.postgresql\", \"NAME\": \"djlab\", \"USER\": \"postgres\", \"PASSWORD\": \"pass\", \"HOST\": \"localhost\", \"OPTIONS\": {\"pool\": False}}}', prepare=\"docker exec pg psql -qU postgres -c 'DROP DATABASE IF EXISTS djlab WITH (FORCE)' -c 'CREATE DATABASE djlab'\")"}],
["Later and regularly: Celery · পরে ও নিয়মিত: Celery","Celery does slow work in the background, and Celery Beat starts work by the clock.","Celery পেছনে ধীর কাজ করে, Celery Beat ঘড়ি ধরে কাজ শুরু করে।","The post room of a company: you lay the letter down and go on working.","Company-র post room: চিঠি রেখে নিজের কাজে ফেরেন।",r`# === config/celery.py
import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
app = Celery("config")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

# === config/__init__.py
from .celery import app as celery_app

# === shop/models.py
from django.db import models


class Order(models.Model):
    mailed = models.BooleanField(default=False)
    reminders = models.PositiveIntegerField(default=0)

# === shop/tasks.py
from celery import shared_task
from django.db.models import F

from .models import Order


@shared_task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=5)
def confirm(self, order_id):
    if self.request.retries == 0:
        raise ConnectionError("mail server is busy")               # the first try fails on purpose
    if Order.objects.filter(pk=order_id, mailed=False).update(mailed=True):       # never twice
        print("mail to customer of order", order_id)


@shared_task
def remind():
    Order.objects.filter(reminders__lt=2).update(reminders=F("reminders") + 1)

# === shop/views.py
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt

from .models import Order
from .tasks import confirm


@csrf_exempt                                                       # only for this lesson with curl
@transaction.atomic
def orders(request):
    order = Order.objects.create()
    transaction.on_commit(lambda: confirm.delay(order.pk))
    return JsonResponse({"order": order.pk}, status=201)


def one(request, pk):
    o = get_object_or_404(Order, pk=pk)
    return JsonResponse({"mailed": o.mailed, "reminders": o.reminders})

# === shop/urls.py
from django.urls import path

from .views import one, orders

urlpatterns = [path("orders/", orders), path("orders/<int:pk>/", one)]`,"Handing whole objects to a task. Hand over the id, the task then reads the fresh state.","Task-কে পুরো object দেওয়া। id দিন, task তখন টাটকা অবস্থা পড়ে।","Does every project need Celery?","প্রতি project-এ Celery লাগে?","No. For small ones a management command with cron is enough, or the tasks that Django itself brings since version 6.","না। ছোটতে cron-সহ management command যথেষ্ট, বা version 6 থেকে Django-র নিজের task।",{"lang": "python", "noTry": 1, "note": ["pip install celery redis. Start: celery -A config worker -B. In config/__init__.py: from .celery import app as celery_app", "pip install celery redis। চালু: celery -A config worker -B। config/__init__.py-তে: from .celery import app as celery_app"], "check": "from pyweb_lab import *\ndjango(\"curl -X POST localhost:5000/orders/ #! curl -s -w ' %{http_code}' -X POST $B/orders/\", \"a moment later #! sleep 3; curl -s $B/orders/1/\", \"what did the worker do? #! grep -oE '(Task shop.*(received|retry|succeeded)|mail to .*)' worker.txt | sed -E 's/\\\\[[0-9a-f-]{36}\\\\]//' | sort | uniq -c\", settings='CELERY_BROKER_URL = \"redis://localhost:6379/3\"\\nCELERY_BEAT_SCHEDULE = {\"tidy\": {\"task\": \"shop.tasks.remind\", \"schedule\": 1.0}}', before=[\"docker exec rd redis-cli -n 3 flushdb\", \"(celery -A config worker -B -s /tmp/beat --concurrency=1 -l info > worker.txt 2>&1 &) ; sleep 4\"], after=[\"stop the worker #! echo ok; kill $(pgrep -f 'celery -A config') 2>/dev/null\"], base_edit=True)"}],
["Fast and safe in real life · আসল জীবনে দ্রুত ও নিরাপদ","Cache what is asked often, count queries, and let Django check its own settings before going online.","যা বারবার চাওয়া হয় cache করুন, query গুনুন, online-এর আগে Django-কে নিজের setting যাচাই করতে দিন।","Before a long trip the workshop goes through a list: brakes, oil, lights.","লম্বা যাত্রার আগে garage তালিকা ধরে দেখে: brake, তেল, বাতি।",r`# === shop/models.py
from django.core.cache import cache
from django.db import models
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver


class Product(models.Model):
    name = models.CharField(max_length=60)
    taka = models.PositiveIntegerField(db_index=True)


@receiver([post_save, post_delete], sender=Product)
def forget(**kwargs):
    cache.delete("best")

# === shop/views.py
from django.core.cache import cache
from django.db import connection
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Product


def best(request):
    before = len(connection.queries)
    rows = cache.get_or_set("best", lambda: list(Product.objects.order_by("-taka").values("name", "taka")[:2]), timeout=300)
    return JsonResponse({"best": rows, "queries": len(connection.queries) - before})


@csrf_exempt
def raise_price(request):
    p = Product.objects.get(name="P0")
    p.taka = 999
    p.save()
    return JsonResponse({"ok": True})

# === shop/urls.py
from django.urls import path

from .views import best, raise_price

urlpatterns = [path("best/", best), path("raise/", raise_price)]

# === config/production.py
import os

from .settings import *  # noqa: F403

DEBUG = False
SECRET_KEY = os.environ["SECRET_KEY"] + "-from-the-environment-abcdefghijkl"
ALLOWED_HOSTS = ["shop.example.com"]
SECURE_SSL_REDIRECT = SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = SECURE_HSTS_PRELOAD = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
MAILERS = {"default": {"BACKEND": "django.core.mail.backends.smtp.EmailBackend", "OPTIONS": {"host": "smtp.example.com", "use_tls": True}}}`,"DEBUG = True on the internet. Each error then shows your code and settings to the whole world.","Internet-এ DEBUG = True। তখন প্রতি error সারা দুনিয়াকে আপনার code আর setting দেখায়।","Where does the SECRET_KEY belong?","SECRET_KEY কোথায় থাকবে?","In the environment, never in Git. Whoever has it can forge sessions.","Environment-এ, কখনো Git-এ নয়। যার কাছে আছে, সে session জাল করতে পারে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\ndjango(\"curl localhost:5000/best/ #! curl -s $B/best/\", \"once more #! curl -s $B/best/\", \"after a price change #! curl -s -X POST $B/raise/; curl -s $B/best/\", seed=\"from shop.models import *\\nfor i in range(200): Product.objects.create(name=f'P{i}', taka=i+1)\\n\", settings='CACHES = {\"default\": {\"BACKEND\": \"django.core.cache.backends.redis.RedisCache\", \"LOCATION\": \"redis://localhost:6379/4\"}}', before=[\"docker exec rd redis-cli -n 4 flushdb\"], after=[\"DEBUG=True: python manage.py check --deploy #! python manage.py check --deploy 2>&1 | grep -oE 'security.W[0-9]+\\\\) .{0,75}' | head -6\", \"with production settings #! python manage.py check --deploy --settings=config.production 2>&1 | tail -1\"])"}],
  ],
  job: [
["Project: an online shop · Project: online দোকান","A complete shop: products, cart, order, stock, admin, API and tests. First the tables and the rules.","সম্পূর্ণ দোকান: product, cart, order, stock, admin, API, test। আগে table আর নিয়ম।","Before opening a shop you decide where the goods come in and who holds the key of the till.","দোকান খোলার আগে ঠিক করেন মাল কোথায় ঢোকে, till-এর চাবি কার কাছে।",r`# === store/models.py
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
# === store/services.py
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
    return order`,"Reading the price in an old order from the product. Then old bills change when prices change. Copy the price into the line.","পুরোনো order-এর দাম product থেকে পড়া। দাম বদলালে পুরোনো bill-ও বদলায়। দামটা লাইনে copy করুন।","Why a file services.py?","services.py file কেন?","The rules for buying are used by the page, the API and the tests. So they belong to none of them.","কেনার নিয়ম পাতা, API আর test সবাই ব্যবহার করে। তাই কারও একার নয়।",{"lang": "python", "noTry": 1, "note": ["The full project is on GitHub in samples/django-store.", "পুরো project GitHub-এ samples/django-store-এ।"], "check": "from pyweb_lab import *\nstore_rules()"}],
["Project: cart, order page, admin · Project: cart, order পাতা, admin","The cart lies in the session, the order in the database. Customers see only their own orders, the staff works in the admin.","Cart থাকে session-এ, order database-এ। Customer শুধু নিজের order দেখে, কর্মী admin-এ কাজ করে।","The shopping basket belongs to the visitor, the bill to the shop.","ঝুড়ি visitor-এর, bill দোকানের।",r`# === store/views.py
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
# === store/admin.py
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
<!-- === store/templates/store/cart.html -->
{% extends "store/base.html" %}
{% block main %}
  <h2>Your cart</h2>
  {% for l in lines %}
    <div class="card"><span><b>{{ l.product.name }}</b><br>{{ l.count }} x {{ l.product.price }} = {{ l.sum }} taka</span>
      <form method="post" action="{% url 'change_cart' l.product.pk %}">{% csrf_token %}<input type="hidden" name="back" value="cart">
        <button name="do" value="less" aria-label="one less">-</button> <button name="do" value="add" aria-label="one more">+</button></form></div>
  {% empty %}<p>Still empty.</p>{% endfor %}
  {% if lines %}
    <h3>Total: {{ total }} taka</h3>
    <form method="post" action="{% url 'place_order' %}">{% csrf_token %}
      <input type="hidden" name="key" value="{{ key }}">
      <label>Address <input name="address" required minlength="5"></label>
      <button>Order now, pay at the door</button>
    </form>
  {% endif %}
{% endblock %}`,"Changing the cart with a GET link. A search engine then follows the links and fills carts.","GET link দিয়ে cart বদলানো। Search engine link ধরে cart ভরে ফেলে।","What if somebody clicks \"Order\" twice?","কেউ \"Order\" দুইবার চাপলে?","The form carries a key. The same key gives the same order back.","Form-এ একটা key থাকে। একই key একই order ফেরত দেয়।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nstore_pages()"}],
["Project: tests and Docker · Project: test ও Docker","The tests buy, crowd and cheat. Then the shop starts with PostgreSQL and Gunicorn by one command.","Test কেনে, ভিড় করে, ঠকাতে চায়। তারপর এক command-এ PostgreSQL আর Gunicorn-সহ দোকান চালু।","Before the opening the owner sends his cousins to try everything, also stealing.","উদ্বোধনের আগে মালিক ভাগ্নেদের পাঠান সব চেষ্টা করতে, চুরিও।",r`# === store/tests.py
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
# === compose.yaml
services:
  web:
    build: .
    ports: ["8000:8000"]
    environment:
      SECRET_KEY: ${"$"}{SECRET_KEY:?please set SECRET_KEY}
      HOSTS: localhost
      DB_HOST: db
      DB_PASSWORD: ${"$"}{DB_PASSWORD:?please set DB_PASSWORD}
    depends_on: { db: { condition: service_healthy } }
  db:
    image: postgres:17-alpine
    environment: { POSTGRES_DB: store, POSTGRES_PASSWORD: "${"$"}{DB_PASSWORD}" }
    volumes: ["data:/var/lib/postgresql/data"]
    healthcheck: { test: ["CMD", "pg_isready", "-U", "postgres"], interval: 3s, retries: 20 }
volumes: { data: {} }
# === Dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN SECRET_KEY=build python manage.py collectstatic --noinput && useradd app
USER app
CMD ["sh", "-c", "python manage.py migrate && exec gunicorn -b :8000 -w 3 config.wsgi"]`,"Testing locks with SQLite. It has none. Use the same database as in real life.","SQLite দিয়ে lock test করা। তার lock নেই। আসল database-ই ব্যবহার করুন।","TestCase or TransactionTestCase?","TestCase, না TransactionTestCase?","TestCase rolls back and is quick. For threads and locks you need TransactionTestCase, which really stores.","TestCase rollback করে, দ্রুত। Thread আর lock-এ লাগে TransactionTestCase, যা সত্যি জমা রাখে।",{"lang": "python", "noTry": 1, "check": "from pyweb_lab import *\nstore_tests()"}],
["Interview: Django · Interview: Django","Twelve questions from real interviews, with short answers.","আসল interview-র বারো প্রশ্ন, ছোট উত্তরসহ।","Not the thickness of the book counts but whether you can cook from it.","বই কত মোটা তা নয়, তা থেকে রাঁধতে পারেন কি না সেটাই।",r` 1 The way of a request?          server --> middleware --> urls.py --> view --> model, template --> middleware --> answer
 2 select_related, prefetch_related?   JOIN for one partner / second query for many
 3 When does a QuerySet ask?      when you loop, count, print or slice with a step. Not while building
 4 F() and Q()?                   calculate in the database / combine conditions with | and ~
 5 null and blank?                database / form
 6 Signals?                       good for loose parts like clearing a cache. Hidden rules are better as functions
 7 Custom user model?             always from the first day, AbstractUser is enough
 8 How do you avoid overselling?  filter(stock__gte=n).update(...), or select_for_update in atomic
 9 Migrations in a team?          in Git, small ones, never change one that has run. makemigrations --check in CI
10 Sessions or JWT?               website: sessions. Phone apps and other servers: tokens
11 Security for free?             SQL parameters, escaping, CSRF, clickjacking, hashed passwords
12 Sync or async?                 async views for waiting on other servers. The rest stays normal

Live task, 45 minutes: a poll
  models: Question, Choice(votes), one vote per user (UniqueConstraint)
  page: list, detail, result
  vote: F("votes") + 1 in atomic, together with the Vote row
  tests: vote, vote twice, vote without login
  bonus: the same as an API

Look for jobs with these words
  Django, DRF, PostgreSQL, Celery, Redis, Docker, pytest. You have used all of them here`,"Knowing only the tutorial. Read the source of one generic view, it is short and teaches a lot.","শুধু tutorial জানা। একটা generic view-র source পড়ুন, ছোট, অনেক শেখায়।","What does MVT mean?","MVT মানে কী?","Model, View, Template. The view of Django is what others call controller.","Model, View, Template। Django-র view-কে অন্যরা controller বলে।",{"lang": "text"}],
  ],
};
