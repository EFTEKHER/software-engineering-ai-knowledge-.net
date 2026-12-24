const r = String.raw;
export default {
  basic: [
["Routes: from an address to an answer · Route: ঠিকানা থেকে উত্তর","Laravel is the most used PHP framework. In routes/web.php you say: this address, this answer.","Laravel সবচেয়ে বেশি ব্যবহৃত PHP framework। routes/web.php-তে বলেন: এই ঠিকানা, এই উত্তর।","The bell board of a big house. You press \"3B\" and the right door opens.","বড় বাড়ির কলিংবেলের board। \"3B\" চাপেন, ঠিক দরজা খোলে।",r`// === routes/web.php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/hello/{name?}', fn (string $name = 'guest') => 'Hello '.e(ucfirst($name)));

Route::get('/orders/{id}', fn (int $id) => ['order' => $id, 'taka' => 120, 'paid' => true])
    ->whereNumber('id')
    ->name('orders.show');

Route::get('/search', function (Request $request) {
    return 'You look for: '.e($request->string('q')->trim()).' on page '.$request->integer('page', 1);
});

Route::redirect('/bestellung', '/orders/7');
Route::fallback(fn () => response('Nothing here. Try /hello', 404));`,"Changing data on a GET address. Browsers and search engines open these by themselves.","GET ঠিকানায় data বদলানো। Browser আর search engine এগুলো নিজে থেকেই খোলে।","What is Artisan?","Artisan কী?","The helper on the command line: it creates files, updates the database, starts the server and shows all routes.","Command line-এর সহকারী: file বানায়, database বদলায়, server চালু করে, সব route দেখায়।",{"lang": "php", "note": ["New project: composer create-project laravel/laravel shop, then cd shop and composer run dev. Open localhost:8000.", "নতুন project: composer create-project laravel/laravel shop, তারপর cd shop আর composer run dev। খুলুন localhost:8000।"], "check": "from php_lab import *\nlaravel(\"curl localhost:8000/hello/asha #! curl -s $B/hello/asha\", \"curl localhost:8000/orders/7 #! curl -s $B/orders/7\", \"curl localhost:8000/orders/abc #! curl -s -o /dev/null -w '%{http_code}' $B/orders/abc\", \"artisan route:list --except-vendor\")"}],
["Blade: pages with a frame · Blade: কাঠামোসহ পাতা","A layout holds what is the same everywhere. Components are your own small HTML tags.","Layout-এ থাকে যা সব জায়গায় এক। Component আপনার নিজের ছোট HTML tag।","A picture frame. You change the picture, the frame stays.","ছবির ফ্রেম। ছবি বদলান, ফ্রেম থাকে।",r`// === routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('menu', ['dishes' => [
    ['name' => 'Kacchi', 'taka' => 320, 'left' => 4],
    ['name' => 'Bhuna khichuri', 'taka' => 180, 'left' => 0],
    ['name' => '<b>Fuchka</b>', 'taka' => 60, 'left' => 25],
]]))->name('menu');

<!-- === resources/views/components/layout.blade.php -->
@props(['title' => 'Our kitchen'])
<!doctype html>
<meta name="viewport" content="width=device-width">
<title>{{ $title }}</title>
<style>
  body { font: 17px system-ui; margin: 0; background: #fff8ef } header { background: #b5451b; color: #fff; padding: 14px }
  main { padding: 14px } .card { background: #fff; padding: 12px; border-radius: 12px; margin: 10px 0 } .off { opacity: .45 }
</style>
<header><a href="{{ route('menu') }}" style="color:#fff">{{ $title }}</a></header>
<main>{{ $slot }}</main>

<!-- === resources/views/components/dish.blade.php -->
@props(['dish'])
<div {{ $attributes->class(['card', 'off' => $dish['left'] === 0]) }}>
    <strong>{{ $dish['name'] }}</strong> {{ $dish['taka'] }} taka
    <br><small>{{ $dish['left'] ? $dish['left'].' left' : 'Sold out' }}</small>
</div>

<!-- === resources/views/menu.blade.php -->
<x-layout title="Today's menu">
    @forelse ($dishes as $dish)
        <x-dish :dish="$dish" />
    @empty
        <p>The kitchen is closed.</p>
    @endforelse

    <p>{{ count($dishes) }} dishes, updated {{ now()->setDate(2026, 12, 24)->format('j M') }}</p>
</x-layout>`,"{!! $text !!} for text from users. That prints without protection. {{ $text }} protects.","User-এর লেখায় {!! $text !!}। এটা সুরক্ষা ছাড়া print করে। {{ $text }} বাঁচায়।","Do I need React for a nice site?","সুন্দর site-এর জন্য React লাগে?","No. Blade alone makes complete sites. Livewire adds live parts, Inertia connects React or Vue if you want them.","না। Blade একাই পুরো site বানায়। Livewire জীবন্ত অংশ দেয়, চাইলে Inertia React বা Vue জোড়ে।",{"lang": "php", "check": "from php_lab import *\nlaravel(pages=[(\"menu\", \"/\", \"\")], size=(420, 460))"}],
["Tables and models · Table ও model","A migration describes a table in PHP. A model is the class for one row. Together that is called Eloquent.","Migration PHP-তে table বর্ণনা করে। Model এক row-এর class। একসাথে এর নাম Eloquent।","Building plan and house. Everybody who has the plan can build the same house.","নকশা আর বাড়ি। নকশা যার কাছে, সে একই বাড়ি বানাতে পারে।",r`// === database/migrations/2026_12_24_100000_create_dishes_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dishes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80)->unique();
            $table->unsignedInteger('taka')->index();
            $table->json('tags')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dishes');
    }
};

// === app/Models/Dish.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['name', 'taka', 'tags'])]
class Dish extends Model
{
    use SoftDeletes;

    protected function casts(): array
    {
        return ['taka' => 'integer', 'tags' => 'array'];
    }
}`,"Changing an old migration that has already run. Write a new one that adds the column.","চলে যাওয়া পুরোনো migration বদলানো। Column যোগ করার নতুন একটা লিখুন।","What does Fillable protect against?","Fillable কী থেকে বাঁচায়?","Against extra fields in a form, such as is_admin=1. Only the named columns may be filled at once.","Form-এর বাড়তি ঘর থেকে, যেমন is_admin=1। শুধু নাম দেওয়া column একসাথে ভরা যায়।",{"lang": "php", "note": ["Create both files with: php artisan make:model Dish -m. Then php artisan migrate.", "দুই file বানান: php artisan make:model Dish -m। তারপর php artisan migrate।"], "check": "from php_lab import *\nlaravel(shell=[\"App\\\\Models\\\\Dish::create(['name' => 'Kacchi', 'taka' => 320, 'tags' => ['rice', 'beef'], 'is_admin' => 1])\", \"App\\\\Models\\\\Dish::create(['name' => 'Fuchka', 'taka' => 60])->id\", \"App\\\\Models\\\\Dish::first()->tags[1]\", \"App\\\\Models\\\\Dish::firstWhere('name', 'Fuchka')->update(['taka' => 70])\", \"App\\\\Models\\\\Dish::pluck('taka', 'name')\", \"App\\\\Models\\\\Dish::find(1)->delete()\", \"App\\\\Models\\\\Dish::count()\", \"App\\\\Models\\\\Dish::withTrashed()->count()\"])"}],
["Questions to the database · Database-কে প্রশ্ন","Chain small words into a query. Collections do the rest in PHP.","ছোট শব্দ জুড়ে query। বাকিটা PHP-তে Collection করে।","Ordering in a shop: \"shirts, blue, under 500, cheapest first, only ten\".","দোকানে চাওয়া: \"শার্ট, নীল, 500-র নিচে, সস্তা আগে, শুধু দশটা\"।",r`// === database/migrations/2026_12_24_100000_create_orders_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('customer');
            $table->string('city');
            $table->unsignedInteger('taka');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }
};

// === app/Models/Order.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\{Fillable, Scope};
use Illuminate\Database\Eloquent\{Builder, Model};

#[Fillable(['customer', 'city', 'taka', 'paid_at'])]
class Order extends Model
{
    protected function casts(): array { return ['paid_at' => 'datetime']; }

    #[Scope]
    protected function paid(Builder $query): void
    {
        $query->whereNotNull('paid_at');
    }
}

// === database/seeders/DatabaseSeeder.php
<?php

namespace Database\Seeders;

use App\Models\Order;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $rows = [
            ['Asha', 'Dhaka', 900, true], ['Babul', 'Dhaka', 120, true], ['Dalan', 'Sylhet', 700, true], ['Mannan', 'Dhaka', 1500, false],
            ['Farhan', 'Sylhet', 500, true], ['Gita', 'Khulna', 300, false], ['Hasan', 'Dhaka', 650, true],
        ];
        foreach ($rows as [$customer, $city, $taka, $paid]) {
            Order::create(compact('customer', 'city', 'taka') + ['paid_at' => $paid ? now() : null]);
        }
    }
}`,"Dish::all()->where(...). This loads the whole table first. Without all() the database filters.","Dish::all()->where(...)। এতে আগে পুরো table আসে। all() ছাড়া database বাছে।","get, first, find, paginate: which one?","get, first, find, paginate: কোনটা?","Many rows, the first one, by its id, or page by page.","অনেক row, প্রথমটা, id দিয়ে, বা পাতা ধরে।",{"lang": "php", "check": "from php_lab import *\nlaravel(before=[\"php artisan db:seed --force -q\"], shell=[\"App\\\\Models\\\\Order::paid()->where('taka', '>=', 500)->orderByDesc('taka')->limit(3)->get(['customer', 'taka'])\", \"App\\\\Models\\\\Order::selectRaw('city, count(*) as orders, sum(taka) as taka')->groupBy('city')->having('orders', '>', 1)->orderByDesc('taka')->get()\", \"App\\\\Models\\\\Order::when('Dhaka', fn($q, $city) => $q->where('city', $city))->count()\", \"App\\\\Models\\\\Order::whereLike('customer', '%an%')->pluck('customer')->sort()->implode(', ')\", \"App\\\\Models\\\\Order::all()->groupBy('city')->map->sum('taka')->sortDesc()\", \"App\\\\Models\\\\Order::paid()->where('city', 'Dhaka')->toRawSql()\", \"App\\\\Models\\\\Order::paginate(4)->lastPage()\"])"}],
["Forms that check themselves · নিজেকে যাচাই করা form","validate sends the visitor back with messages and with his old input. Below it only clean data arrives.","validate visitor-কে বার্তা আর পুরোনো লেখাসহ ফেরত পাঠায়। নিচে শুধু পরিষ্কার data আসে।","The guard at the gate: bag open, ticket shown, then you may come in.","গেটের পাহারাদার: ব্যাগ খোলা, টিকিট দেখা, তারপর ঢোকা।",r`// === routes/web.php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::view('/', 'book')->name('book');

Route::post('/guests', function (Request $request) {
    $guest = $request->validate([
        'name' => ['required', 'string', 'min:2', 'max:60'],
        'seats' => ['required', 'integer', 'between:1,10'],
        'day' => ['required', 'date', 'after:today'],
    ], ['seats.between' => 'We have tables for 1 to 10 guests.']);

    // Guest::create($guest);
    return to_route('book')->with('done', "See you on {$guest['day']}, {$guest['name']}!");
})->middleware('throttle:10,1');

<!-- === resources/views/book.blade.php -->
<!doctype html>
<meta name="viewport" content="width=device-width">
<style>
  body { font: 17px system-ui; padding: 14px } input { display: block; font: inherit; padding: 8px; margin: 4px 0 10px; width: 90% }
  small { color: #b00020; display: block; margin-top: -6px } .ok { background: #e3f4e5; padding: 10px }
</style>
@session('done') <p class="ok">{{ $value }}</p> @endsession

<form method="post" action="/guests" novalidate>
    @csrf
    @foreach (['name' => 'text', 'seats' => 'number', 'day' => 'date'] as $field => $type)
        <label>{{ ucfirst($field) }}
            <input name="{{ $field }}" type="{{ $type }}" value="{{ old($field) }}">
        </label>
        @error($field) <small>{{ $message }}</small> @enderror
    @endforeach
    <button>Book a table</button>
</form>`,"Using $request->all(). Take the result of validate, then nothing unchecked slips in.","$request->all() ব্যবহার। validate-এর ফল নিন, তাহলে যাচাই ছাড়া কিছু ঢোকে না।","What does @csrf do?","@csrf কী করে?","It adds the token that proves that the form comes from your page. Without it Laravel answers 419.","Form যে আপনার পাতার তা প্রমাণ করার token দেয়। না থাকলে Laravel 419 দেয়।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"curl -X POST localhost:8000/guests #! curl -s -o /dev/null -w '%{http_code}' -X POST $B/guests\", pages=[(\"two mistakes\", \"/\", 'await p.fill(\"[name=name]\", \"A\"); await p.fill(\"[name=seats]\", \"50\"); await p.click(\"button\");'), (\"saved\", None, 'await p.fill(\"[name=name]\", \"Asha\"); await p.fill(\"[name=seats]\", \"4\"); await p.fill(\"[name=day]\", \"2030-01-05\"); await p.click(\"button\");')], size=(420, 480))"}],
  ],
  mid: [
["Controllers and route model binding · Controller ও route model binding","A controller collects all actions of one thing. Laravel fetches the row for the id in the address by itself.","Controller এক জিনিসের সব কাজ জড়ো করে। ঠিকানার id-র row Laravel নিজেই আনে।","A counter in an office where everything about passports is done.","অফিসের একটা counter, যেখানে passport-এর সব কাজ হয়।",r`// === routes/web.php
<?php

use App\Http\Controllers\NoteController;
use Illuminate\Support\Facades\Route;

Route::resource('notes', NoteController::class)->except(['create', 'show']);

// === app/Http/Controllers/NoteController.php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveNote;
use App\Models\Note;

class NoteController extends Controller
{
    public function index()
    {
        return view('notes', ['notes' => Note::latest('id')->simplePaginate(20), 'note' => new Note]);
    }

    public function edit(Note $note)
    {
        return view('notes', ['notes' => [], 'note' => $note]);
    }

    public function store(SaveNote $request)
    {
        Note::create($request->validated());
        return to_route('notes.index');
    }

    public function update(SaveNote $request, Note $note)
    {
        $note->update($request->validated());
        return to_route('notes.index');
    }

    public function destroy(Note $note)
    {
        $note->delete();
        return to_route('notes.index');
    }
}

// === app/Http/Requests/SaveNote.php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveNote extends FormRequest
{
    public function rules(): array { return ['text' => ['required', 'string', 'max:200']]; }
}

// === app/Models/Note.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['text'])]
class Note extends Model {}

// === database/migrations/2026_12_24_100000_create_notes_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $t) { $t->id(); $t->string('text', 200); $t->timestamps(); });
    }
};

<!-- === resources/views/notes.blade.php -->
<!doctype html>
<meta name="viewport" content="width=device-width">
<style>body { font: 17px system-ui; padding: 14px } li { display: flex; justify-content: space-between; padding: 6px 0 } input, button { font: inherit; padding: 6px }</style>
<h2>{{ $note->exists ? 'Change the note' : 'Notes' }}</h2>
<form method="post" action="{{ $note->exists ? route('notes.update', $note) : route('notes.store') }}">
    @csrf
    @if ($note->exists) @method('PUT') @endif
    <input name="text" value="{{ old('text', $note->text) }}"> <button>Save</button>
    @error('text') <p>{{ $message }}</p> @enderror
</form>
<ul style="padding:0">
    @foreach ($notes as $n)
        <li><a href="{{ route('notes.edit', $n) }}">{{ $n->text }}</a>
            <form method="post" action="{{ route('notes.destroy', $n) }}">@csrf @method('DELETE') <button>Delete</button></form></li>
    @endforeach
</ul>`,"Fifty lines in one method. Put rules into the model or a service, the controller only connects.","এক method-এ পঞ্চাশ লাইন। নিয়ম model বা service-এ রাখুন, controller শুধু জোড়ে।","What are the seven methods of a resource controller?","Resource controller-এর সাত method কী?","index, create, store, show, edit, update, destroy.","index, create, store, show, edit, update, destroy।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"artisan route:list --name=notes --except-vendor\", \"curl localhost:8000/notes/99/edit #! curl -s -o /dev/null -w '%{http_code}' $B/notes/99/edit\", pages=[(\"add\", \"/notes\", 'await p.fill(\"[name=text]\", \"Buy rice\"); await p.click(\"text=Save\"); await p.fill(\"[name=text]\", \"Call Asha\"); await p.click(\"text=Save\");'), (\"change\", None, 'await p.click(\"li a\");'), (\"one deleted\", None, 'await p.fill(\"[name=text]\", \"Call Asha at 5\"); await p.click(\"text=Save\"); await p.click(\"li:last-child button\");')], size=(360, 330))"}],
["Relations, and the trap N+1 · সম্পর্ক, আর N+1 ফাঁদ","hasMany, belongsTo, belongsToMany: you walk from object to object. with() loads everything in two queries.","hasMany, belongsTo, belongsToMany: object থেকে object-এ হাঁটেন। with() সব দুই query-তে আনে।","Shopping: once to the market with a list, not once for each onion.","বাজার: তালিকা নিয়ে একবার, প্রতি পেঁয়াজে একবার নয়।",r`// === app/Models/Author.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name'])]
class Author extends Model
{
    public function books(): HasMany { return $this->hasMany(Book::class); }
}

// === app/Models/Book.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, BelongsToMany};

#[Fillable(['title'])]
class Book extends Model
{
    public function author(): BelongsTo { return $this->belongsTo(Author::class); }
    public function tags(): BelongsToMany { return $this->belongsToMany(Tag::class); }
}

// === app/Models/Tag.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\{Fillable, WithoutTimestamps};
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name']), WithoutTimestamps]
class Tag extends Model {}

// === database/migrations/2026_12_24_100000_create_books.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('authors', function (Blueprint $t) { $t->id(); $t->string('name'); $t->timestamps(); });
        Schema::create('books', function (Blueprint $t) {
            $t->id();
            $t->foreignId('author_id')->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->timestamps();
        });
        Schema::create('tags', function (Blueprint $t) { $t->id(); $t->string('name'); });
        Schema::create('book_tag', function (Blueprint $t) {
            $t->foreignId('book_id')->constrained()->cascadeOnDelete();
            $t->foreignId('tag_id')->constrained()->cascadeOnDelete();
            $t->primary(['book_id', 'tag_id']);
        });
    }
};

// === database/seeders/DatabaseSeeder.php
<?php

namespace Database\Seeders;

use App\Models\{Author, Tag};
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Humayun' => 5, 'Tagore' => 2, 'Selina' => 3] as $name => $n) {
            Author::create(['name' => $name])->books()->createMany(array_map(fn ($i) => ['title' => "Book $i"], range(1, $n)));
        }
        foreach (['novel', 'classic'] as $name) Tag::create(['name' => $name]);
    }
}`,"A loop that asks for ->author each time. With 100 books that is 101 queries.","Loop-এ প্রতিবার ->author চাওয়া। 100 বইয়ে 101 query।","How do I find N+1 before the customer does?","Customer-এর আগে N+1 ধরি কীভাবে?","Model::shouldBeStrict() in the AppServiceProvider. Then Laravel throws an error during development.","AppServiceProvider-এ Model::shouldBeStrict()। তখন কাজের সময়ই Laravel error দেয়।",{"lang": "php", "check": "from php_lab import *\nlaravel(before=[\"php artisan db:seed --force -q\"], shell=[\"DB::enableQueryLog()\", \"App\\\\Models\\\\Book::all()->map(fn($b) => $b->author->name)->unique()->values()\", \"count(DB::getQueryLog())\", \"DB::flushQueryLog()\", \"App\\\\Models\\\\Book::with('author')->get()->map(fn($b) => $b->author->name)->unique()->values()\", \"count(DB::getQueryLog())\", \"App\\\\Models\\\\Author::has('books', '>', 2)->withCount('books')->pluck('books_count', 'name')\", \"App\\\\Models\\\\Author::whereHas('books', fn($q) => $q->where('title', 'Book 2'))->value('name')\", \"App\\\\Models\\\\Book::first()->tags()->sync([1, 2])\", \"App\\\\Models\\\\Book::first()->tags->pluck('name')\", \"Illuminate\\\\Database\\\\Eloquent\\\\Model::shouldBeStrict()\", \"rescue(fn() => App\\\\Models\\\\Book::all()->map(fn($b) => $b->author->name), fn($e) => $e->getMessage(), false)\"])"}],
["Login and policies · Login ও policy","Auth::attempt checks the password. A policy says who may do what with which row.","Auth::attempt password মেলায়। Policy বলে কে কোন row-তে কী করতে পারে।","The key card opens the hotel. But only your own room.","Key card hotel খোলে। কিন্তু শুধু নিজের ঘর।",r`// === routes/web.php
<?php

use App\Models\Note;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Gate, Route};

Route::view('/login', 'login')->name('login')->middleware('guest');

Route::post('/login', function (Request $request) {
    $who = $request->validate(['email' => 'required|email', 'password' => 'required']);
    if (! Auth::attempt($who, $request->boolean('remember'))) {
        return back()->withErrors(['email' => 'Email or password is wrong.'])->onlyInput('email');
    }
    $request->session()->regenerate();
    return redirect()->intended('/notes/1');
})->middleware('throttle:5,1');

Route::middleware('auth')->group(function () {
    Route::get('/notes/{note}', function (Note $note) {
        Gate::authorize('view', $note);
        return view('note', ['note' => $note]);
    });
    Route::post('/logout', function (Request $request) {
        Auth::logout();
        $request->session()->invalidate();
        return redirect('/login');
    });
});

// === app/Policies/NotePolicy.php
<?php

namespace App\Policies;

use App\Models\{Note, User};
use Illuminate\Auth\Access\Response;

class NotePolicy
{
    public function view(User $user, Note $note): Response
    {
        return $note->user_id === $user->id ? Response::allow() : Response::denyAsNotFound();
    }

    public function update(User $user, Note $note): bool { return $note->user_id === $user->id && ! $note->locked; }
}

// === app/Models/Note.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    public function user() { return $this->belongsTo(User::class); }
}

// === database/migrations/2026_12_24_100000_create_notes_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $t) {
            $t->id(); $t->foreignId('user_id')->constrained(); $t->string('text'); $t->boolean('locked')->default(false); $t->timestamps();
        });
    }
};

// === database/seeders/DatabaseSeeder.php
<?php

namespace Database\Seeders;

use App\Models\{Note, User};
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['asha' => false, 'babul' => true] as $name => $locked) {
            $user = User::factory()->create(['name' => ucfirst($name), 'email' => "$name@x.bd", 'password' => 'long-enough']);
            Note::forceCreate(['user_id' => $user->id, 'text' => "Secret of $name", 'locked' => $locked]);
        }
    }
}

<!-- === resources/views/login.blade.php -->
<meta name="viewport" content="width=device-width">
<style>body { font: 17px system-ui; padding: 14px }</style>
<form method="post">@csrf
    <p><input name="email" value="{{ old('email') }}" placeholder="Email"> @error('email') {{ $message }} @enderror
    <p><input name="password" type="password" placeholder="Password"> <p><button>Log in</button>
</form>

<!-- === resources/views/note.blade.php -->
<meta name="viewport" content="width=device-width">
<style>body { font: 17px system-ui; padding: 14px }</style>
<p>{{ auth()->user()->name }} reads:</p>
<h2>{{ $note->text }}</h2>
@can('update', $note) <button>Change</button> @endcan
<form method="post" action="/logout">@csrf <button>Log out</button></form>`,"Only hiding the button \"Delete\". The address still works. The policy must stand in the controller.","শুধু \"Delete\" button লুকানো। ঠিকানা তবু চলে। Policy controller-এ থাকতেই হবে।","Must I build login myself?","Login কি নিজে বানাতে হবে?","No. laravel new offers starter kits with login, reset, 2-step codes and passkeys. Here you see the heart of it.","না। laravel new-এ login, reset, 2-step code আর passkey-সহ starter kit আছে। এখানে তার মূলটা দেখছেন।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"not logged in #! curl -s -o /dev/null -w '%{http_code} %{redirect_url}' $B/notes/1\", before=[\"php artisan db:seed --force -q\"], pages=[(\"Asha's note\", \"/login\", 'await p.fill(\"[name=email]\", \"asha@x.bd\"); await p.fill(\"[name=password]\", \"long-enough\"); await p.click(\"button\");'), (\"Babul's note\", \"/notes/2\", \"\")], size=(380, 300))"}],
["Middleware of your own · নিজের middleware","Code before and after the page. In bootstrap/app.php you say where it counts.","পাতার আগে আর পরে code। কোথায় চলবে তা bootstrap/app.php-তে বলেন।","Security check before the flight, customs after it.","Flight-এর আগে নিরাপত্তা, পরে customs।",r`// === app/Http/Middleware/SpeakLanguage.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SpeakLanguage
{
    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale($request->getPreferredLanguage(['en', 'bn']));      // before the page
        $response = $next($request);
        $response->headers->set('X-Language', app()->getLocale());          // after the page
        return $response;
    }
}

// === app/Http/Middleware/OfficeOnly.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class OfficeOnly
{
    public function handle(Request $request, Closure $next, string $room)
    {
        abort_unless(hash_equals(config('services.office_key', 'tea-time'), (string) $request->header('x-office-key')), 403, "The $room is closed.");
        return $next($request);
    }
}

// === bootstrap/app.php
<?php

use App\Http\Middleware\{OfficeOnly, SpeakLanguage};
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\{Exceptions, Middleware};

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', commands: __DIR__.'/../routes/console.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [SpeakLanguage::class]);
        $middleware->alias(['office' => OfficeOnly::class]);
    })
    ->withExceptions(fn (Exceptions $exceptions) => null)
    ->create();

// === routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/menu', fn () => __('Our menu'));
Route::get('/office', fn () => 'Tea is ready')->middleware('office:kitchen');

// === lang/bn.json
{ "Our menu": "আমাদের মেনু" }`,"Heavy work in a middleware that runs for every request. Count and check only.","প্রতি request-এ চলা middleware-এ ভারী কাজ। শুধু গুনুন আর যাচাই করুন।","Middleware or policy?","Middleware, না policy?","Middleware for whole groups of pages, policy for a certain row.","পাতার পুরো দলের জন্য middleware, নির্দিষ্ট row-র জন্য policy।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"curl -i localhost:8000/menu #! curl -si $B/menu | grep -iE '^HTTP|^x-|menu'\", \"curl -i -H 'Accept-Language: bn' localhost:8000/menu #! curl -s -H 'Accept-Language: bn' $B/menu\", \"curl localhost:8000/office #! curl -s -w ' %{http_code}' -H 'Accept: application/json' $B/office\", \"curl -H 'x-office-key: tea-time' localhost:8000/office #! curl -s -H 'x-office-key: tea-time' $B/office\", extra=\"-e APP_DEBUG=false\")"}],
["An API with tokens · Token-সহ API","Resources decide which fields go out. Sanctum gives each app its own token with rights.","Resource ঠিক করে কোন ঘর বাইরে যায়। Sanctum প্রতি app-কে অধিকারসহ নিজের token দেয়।","A visitor card with a colour: green may look, red may also change.","রঙিন visitor card: সবুজ শুধু দেখে, লাল বদলাতেও পারে।",r`// === routes/api.php
<?php

use App\Http\Resources\DishResource;
use App\Models\{Dish, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Hash, Route};
use Illuminate\Validation\ValidationException;

Route::post('/token', function (Request $request) {
    $request->validate(['email' => 'required|email', 'password' => 'required', 'device' => 'required|max:50']);
    $user = User::firstWhere('email', $request->email);
    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages(['email' => 'Email or password is wrong.']);
    }
    return ['token' => $user->createToken($request->device, ['dishes:write'], now()->addMonth())->plainTextToken];
})->middleware('throttle:5,1');

Route::get('/dishes', fn (Request $request) => DishResource::collection(
    Dish::when($request->integer('max'), fn ($q, $max) => $q->where('taka', '<=', $max))->orderBy('taka')->cursorPaginate(20)
));

Route::post('/dishes', function (Request $request) {
    $dish = Dish::create($request->validate(['name' => 'required|max:80|unique:dishes', 'taka' => 'required|integer|min:1']));
    return DishResource::make($dish)->response()->setStatusCode(201);
})->middleware(['auth:sanctum', 'ability:dishes:write']);

// === app/Http/Resources/DishResource.php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DishResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'price' => $this->taka.' taka'];      // cost stays inside
    }
}

// === app/Models/Dish.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'taka'])]
class Dish extends Model {}

// === database/migrations/2026_12_24_100000_create_dishes_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dishes', function (Blueprint $t) {
            $t->id(); $t->string('name', 80)->unique(); $t->unsignedInteger('taka'); $t->unsignedInteger('cost')->default(0); $t->timestamps();
        });
    }
};

// === bootstrap/app.php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\{Exceptions, Middleware};
use Laravel\Sanctum\Http\Middleware\CheckForAnyAbility;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', api: __DIR__.'/../routes/api.php', commands: __DIR__.'/../routes/console.php')
    ->withMiddleware(fn (Middleware $middleware) => $middleware->alias(['ability' => CheckForAnyAbility::class]))
    ->withExceptions(fn (Exceptions $exceptions) => null)
    ->create();

// === database/seeders/DatabaseSeeder.php
<?php

namespace Database\Seeders;

use App\Models\{Dish, User};
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create(['email' => 'asha@x.bd', 'password' => 'long-enough']);
        foreach (['Fuchka' => 60, 'Tea' => 15, 'Kacchi' => 320] as $name => $taka) Dish::forceCreate(compact('name', 'taka') + ['cost' => $taka / 3]);
    }
}`,"Returning the model directly. Tomorrow you add a column cost_price and it stands on the internet.","Model সরাসরি ফেরত। কাল cost_price column যোগ করলেই তা internet-এ।","Why is the token shown only once?","Token একবারই দেখায় কেন?","The table keeps only its hash. Whoever steals the table cannot use it.","Table-এ শুধু hash থাকে। Table চুরি করলেও কাজে লাগে না।",{"lang": "php", "note": ["php artisan install:api adds Sanctum and routes/api.php.", "php artisan install:api Sanctum আর routes/api.php যোগ করে।"], "check": "from php_lab import *\nlaravel(\"get a token #! curl -s $B/api/token -d 'email=asha@x.bd&password=long-enough&device=phone' -H 'Accept: application/json' | sed -E 's/[^ ]*token\\\":\\\"([^\\\"]*)\\\".*/\\\\1/' > /tmp/lara.tok; grep -c '|' /tmp/lara.tok\", \"curl localhost:8000/api/dishes #! curl -s $B/api/dishes?max=100\", \"POST without a token #! curl -s -w ' %{http_code}' -X POST $B/api/dishes -H 'Accept: application/json'\", \"POST with an empty name #! curl -s -w ' %{http_code}' $B/api/dishes -d taka=5 -H 'Accept: application/json' -H \\\"Authorization: Bearer $(cat /tmp/lara.tok)\\\"\", \"POST a real dish #! curl -s -w ' %{http_code}' $B/api/dishes -d 'name=Halim&taka=90' -H 'Accept: application/json' -H \\\"Authorization: Bearer $(cat /tmp/lara.tok)\\\"\", before=[\"php artisan db:seed --force -q\"])"}],
  ],
  adv: [
["Queues, events and mail · Queue, event আর mail","Slow work goes into a queue. The page answers at once, a worker does the rest and tries again if it fails.","ধীর কাজ queue-তে যায়। পাতা সাথে সাথে উত্তর দেয়, worker বাকিটা করে, ব্যর্থ হলে আবার চেষ্টা করে।","You hand in your shirt at the laundry and go. They call you when it is ready.","Laundry-তে শার্ট দিয়ে চলে যান। তৈরি হলে তারা ডাকে।",r`// === app/Events/OrderPaid.php
<?php

namespace App\Events;

use Illuminate\Foundation\Events\Dispatchable;

class OrderPaid
{
    use Dispatchable;
    public function __construct(public int $order, public int $taka) {}
}

// === app/Listeners/SendReceipt.php
<?php

namespace App\Listeners;

use App\Events\OrderPaid;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Mail;

class SendReceipt implements ShouldQueue
{
    public function handle(OrderPaid $event): void
    {
        Mail::raw("Receipt: order $event->order, $event->taka taka", fn ($m) => $m->to('asha@example.com')->subject('Your receipt'));
    }
}

// === app/Jobs/TellTheBank.php
<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\{Backoff, Tries};
use RuntimeException;

#[Tries(3), Backoff(0)]                              // in real life: Backoff([10, 60, 300])
class TellTheBank implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $order) {}

    public function handle(): void
    {
        if ($this->attempts() < 3) throw new RuntimeException('Bank does not answer');
        logger("Bank knows about order $this->order");
    }
}

// === routes/api.php
<?php

use App\Events\OrderPaid;
use App\Jobs\TellTheBank;
use Illuminate\Support\Facades\Route;

Route::post('/orders/{id}/pay', function (int $id) {
    OrderPaid::dispatch($id, 120);
    TellTheBank::dispatch($id)->afterCommit();
    return ['paid' => $id];
});`,"Starting a job inside a transaction. The worker is faster than the commit and finds nothing. Use afterCommit.","Transaction-এর ভেতরে job শুরু। Worker commit-এর আগেই দৌড়ে কিছু পায় না। afterCommit নিন।","What if a job runs twice?","Job দুইবার চললে?","That can happen. Write jobs so that the second run does no harm.","হতে পারে। এমন job লিখুন যার দ্বিতীয়বার চলা ক্ষতি করে না।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"curl -X POST localhost:8000/orders/7/pay #! curl -s -X POST $B/api/orders/7/pay\", \"artisan queue:work --stop-when-empty\", \"artisan queue:failed\", \"what is in the log? #! in grep -hoE '(Receipt: order.*|local.(ERROR|DEBUG): Bank [^{]*)' storage/logs/laravel.log\", extra=\"-e MAIL_MAILER=log\")"}],
["Cache, commands, schedule · Cache, command, সময়সূচি","Remember expensive results, write your own Artisan commands and let them run by the clock.","দামি ফল মনে রাখুন, নিজের Artisan command লিখুন, আর ঘড়ি ধরে চালান।","The answer on a sticky note, an errand boy, and an alarm clock.","Sticky note-এ উত্তর, কাজের ছেলে, আর alarm ঘড়ি।",r`// === app/Console/Commands/DayReport.php
<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\{Description, Signature};
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Sleep;

#[Signature('report:day {--city= : only this city} {--fresh : forget the cache}')]
#[Description('Turnover of today')]
class DayReport extends Command
{
    private array $sales = ['Dhaka' => 5400, 'Sylhet' => 1800, 'Khulna' => 900];

    public function handle(): int
    {
        $city = $this->option('city');
        $key = 'report:'.($city ?? 'all');
        if ($this->option('fresh')) Cache::forget($key);

        $rows = Cache::remember($key, now()->addHour(), function () use ($city) {
            $this->line('calculating ...');
            Sleep::for(200)->milliseconds();
            return collect($this->sales)->only($city ?? array_keys($this->sales))->map(fn ($taka, $c) => [$c, number_format($taka)])->values()->all();
        });
        $this->table(['City', 'Taka'], $rows);

        // fresh for 60 seconds, up to 300 seconds old is still fine and gets renewed in the background
        $usd = Cache::flexible('usd', [60, 300], fn () => 117.5);
        $this->info("1 dollar is $usd taka");
        return self::SUCCESS;
    }
}

// === routes/console.php
<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('report:day --fresh')->dailyAt('21:00')->timezone('Asia/Dhaka')->onOneServer();
Schedule::command('queue:prune-failed --hours=48')->weekly();
Schedule::call(fn () => logger('still alive'))->everyFiveMinutes()->name('heartbeat')->withoutOverlapping();`,"Forgetting to clear the cache after a change. Then the shop shows the old price for an hour.","বদলের পরে cache না মোছা। দোকান তখন এক ঘণ্টা পুরোনো দাম দেখায়।","What does the server need for the schedule?","Schedule-এর জন্য server-এ কী লাগে?","One single cron line: * * * * * php artisan schedule:run. Everything else stands in the code.","একটাই cron লাইন: * * * * * php artisan schedule:run। বাকি সব code-এ।",{"lang": "php", "check": "from php_lab import *\nlaravel(\"artisan report:day\", \"artisan report:day --city=Dhaka\", \"artisan report:day --city=Dhaka --fresh\", \"artisan schedule:list\")"}],
["Feature tests · Feature test","Laravel plays the browser inside the test: open pages, send forms, log in. Mails and queues are only pretended.","Test-এর ভেতর Laravel browser সাজে: পাতা খোলে, form পাঠায়, login করে। Mail আর queue শুধু ভান।","A fire drill. All run out, but there is no fire and no fire engine comes.","আগুনের মহড়া। সবাই বের হয়, কিন্তু আগুন নেই, দমকলও আসে না।",r`// === routes/web.php
<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Http, Route};

Route::post('/invite', function (Request $request) {
    $new = $request->validate(['name' => 'required', 'email' => 'required|email|unique:users']);
    abort_if(User::count() >= 5, 409, 'The team is full');
    $user = User::create($new + ['password' => str()->random(30)]);
    $user->notify(new ResetPassword('token'));
    return to_route('team');
})->middleware('auth');

Route::get('/team', fn () => 'We are '.User::count())->name('team');
Route::get('/rate', fn () => Http::timeout(3)->retry(2, 1)->get('https://bank.example/rate')->json('usd') ?? 'unknown');

// === tests/Feature/InviteTest.php
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\{Http, Notification};
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class InviteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        Http::preventStrayRequests();
    }

    public function test_invited_people_get_a_mail(): void
    {
        $this->actingAs(User::factory()->create())
            ->followingRedirects()
            ->post('/invite', ['name' => 'Asha', 'email' => 'asha@x.bd'])
            ->assertSee('We are 2');

        $asha = User::firstWhere('email', 'asha@x.bd');
        Notification::assertSentTo($asha, ResetPassword::class);
    }

    public static function mistakes(): array
    {
        return ['no name' => [['email' => 'a@x.bd'], 'name'], 'no email' => [['name' => 'A'], 'email'], 'strange email' => [['name' => 'A', 'email' => 'x'], 'email']];
    }

    #[DataProvider('mistakes')]
    public function test_mistakes(array $form, string $field): void
    {
        $this->actingAs(User::factory()->create())->post('/invite', $form)->assertSessionHasErrors($field);
        $this->assertDatabaseCount('users', 1);
        Notification::assertNothingSent();
    }

    public function test_the_team_can_be_full(): void
    {
        $this->actingAs(User::factory(5)->create()->first())->postJson('/invite', ['name' => 'A', 'email' => 'a@x.bd'])->assertStatus(409);
    }

    public function test_a_stranger_is_sent_away(): void
    {
        $this->postJson('/invite')->assertUnauthorized();
    }

    public function test_the_bank_fails_once(): void
    {
        Http::fakeSequence()->pushStatus(500)->push(['usd' => 117.5]);
        $this->get('/rate')->assertSee('117.5');
    }
}`,"Tests that need the data of yesterday. RefreshDatabase gives each test an empty database.","গতকালের data লাগে এমন test। RefreshDatabase প্রতি test-কে খালি database দেয়।","PHPUnit or Pest?","PHPUnit, না Pest?","Both do the same. Pest writes shorter. PHPUnit is what you see in most older projects.","দুটোই এক কাজ করে। Pest ছোট করে লেখে। পুরোনো project-এ বেশি PHPUnit।",{"lang": "php", "check": "from php_lab import *\nlaravel(test=True)"}],
["Livewire: live pages without JavaScript · Livewire: JavaScript ছাড়া জীবন্ত পাতা","Your PHP class holds the state. A click goes to the server, and only the changed part of the page is exchanged.","PHP class অবস্থা রাখে। Click server-এ যায়, আর পাতার শুধু বদলানো অংশ বদলায়।","A waiter with a good memory who changes only the plate that is empty.","ভালো স্মৃতির waiter, যে শুধু খালি থালাটা বদলায়।",r`<!-- === resources/views/components/basket.blade.php -->
<?php

use Livewire\Attributes\{Computed, Url, Validate};
use Livewire\Component;

new class extends Component
{
    #[Url, Validate('max:40')]
    public string $search = '';
    public array $basket = [];

    private const array DISHES = ['Kacchi' => 320, 'Kabab' => 150, 'Fuchka' => 60, 'Tea' => 15];

    #[Computed]
    public function dishes(): array
    {
        return array_filter(self::DISHES, fn ($name) => str_contains(strtolower($name), strtolower($this->search)), ARRAY_FILTER_USE_KEY);
    }

    #[Computed]
    public function total(): int
    {
        return collect($this->basket)->sum(fn ($n, $name) => $n * (self::DISHES[$name] ?? 0));
    }

    public function add(string $name): void
    {
        abort_unless(isset(self::DISHES[$name]), 404);
        $this->basket[$name] = ($this->basket[$name] ?? 0) + 1;
    }
};
?>

<div>
    <input wire:model.live.debounce.300ms="search" placeholder="Search a dish">
    <ul>
        @foreach ($this->dishes as $name => $taka)
            <li wire:key="{{ $name }}">{{ $name }}, {{ $taka }} taka <button wire:click="add('{{ $name }}')">+</button></li>
        @endforeach
    </ul>
    <p wire:loading>One moment ...</p>
    <h3>{{ array_sum($basket) }} dishes, {{ $this->total }} taka</h3>
</div>

<!-- === resources/views/home.blade.php -->
<!doctype html>
<html>
<head><meta name="viewport" content="width=device-width"><style>body { font: 18px system-ui; padding: 14px } input, button { font: inherit; padding: 6px 10px } li { margin: 10px 0 }</style></head>
<body><h2>Our dishes</h2> <livewire:basket /></body>
</html>

// === routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'home');`,"Trusting public properties. The visitor can change them in the browser. Mark ids with #[Locked].","Public property বিশ্বাস করা। Visitor browser-এ বদলাতে পারে। Id-তে #[Locked] দিন।","Livewire or React?","Livewire, না React?","Livewire for forms, lists and dashboards. React for apps with drag, drawing and offline work.","Form, তালিকা আর dashboard-এ Livewire। টানা, আঁকা আর offline কাজে React।",{"lang": "php", "note": ["composer require livewire/livewire, then php artisan make:livewire basket", "composer require livewire/livewire, তারপর php artisan make:livewire basket"], "check": "from php_lab import *\nlaravel(pages=[(\"typing\", \"/\", 'await p.fill(\"input\", \"ka\"); await p.waitForTimeout(900);'), (\"in the basket\", None, 'await p.click(\"li button\"); await p.waitForTimeout(500); await p.click(\"li button\"); await p.waitForTimeout(600);')], size=(380, 400))"}],
["AI inside Laravel · Laravel-এর ভেতরে AI","The package laravel/ai gives you agents: instructions, tools, and answers with a fixed form. Any model fits.","laravel/ai package agent দেয়: নির্দেশ, tool, আর নির্দিষ্ট রূপের উত্তর। যে কোনো model চলে।","A new helper at the desk who may look into the order book, but not into the till.","Desk-এ নতুন সহকারী, order book দেখতে পারে, cash box নয়।",r`// === app/Ai/Agents/ShopHelper.php
<?php

namespace App\Ai\Agents;

use App\Ai\Tools\FindOrder;
use Laravel\Ai\Attributes\{MaxSteps, Model, Provider};
use Laravel\Ai\Contracts\{Agent, HasTools};
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Promptable;

#[Provider(Lab::Ollama), Model('qwen3'), MaxSteps(4)]
class ShopHelper implements Agent, HasTools
{
    use Promptable;

    public function __construct(private string $customer) {}

    public function instructions(): string
    {
        return 'You help customers of a shop. Answer in one or two sentences. If you do not know something, say so.';
    }

    public function tools(): iterable { return [new FindOrder($this->customer)]; }
}

// === app/Ai/Tools/FindOrder.php
<?php

namespace App\Ai\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class FindOrder implements Tool
{
    private const array ORDERS = [7 => ['asha', 'on the way, arrives tomorrow'], 8 => ['babul', 'packed']];

    public function __construct(private string $customer) {}

    public function description(): string { return 'Finds out where an order is, by its number'; }

    public function schema(JsonSchema $schema): array
    {
        return ['number' => $schema->integer()->description('The order number')->required()];
    }

    public function handle(Request $request): string
    {
        [$owner, $state] = self::ORDERS[$request['number']] ?? [null, null];
        return $owner === $this->customer ? "Order {$request['number']} is $state" : 'This customer has no such order';
    }
}`,"Giving a tool more power than the user has. The tool must check the same rules as the page.","User-এর চেয়ে বেশি ক্ষমতা tool-কে দেওয়া। Tool-কেও পাতার একই নিয়ম মানতে হবে।","Does it cost money?","টাকা লাগে?","Not with Ollama on your own computer. With OpenAI or Anthropic only the name of the provider changes.","নিজের computer-এ Ollama-য় না। OpenAI বা Anthropic-এ শুধু provider-এর নাম বদলায়।",{"lang": "php", "note": ["composer require laravel/ai. The answers here come from a small stand-in for the model. With Ollama installed the same code talks to a real one.", "composer require laravel/ai। এখানে উত্তর দেয় model-এর ছোট বদলি। Ollama থাকলে একই code আসল model-এর সাথে কথা বলে।"], "check": "from php_lab import *\nlaravel(shell=[\"(string) App\\\\Ai\\\\Agents\\\\ShopHelper::make(customer: 'asha')->prompt('Where is order 7?')\", \"(string) App\\\\Ai\\\\Agents\\\\ShopHelper::make(customer: 'asha')->prompt('Where is order 8?')\", \"App\\\\Ai\\\\Agents\\\\ShopHelper::fake(['A test answer'])\", \"(string) App\\\\Ai\\\\Agents\\\\ShopHelper::make(customer: 'asha')->prompt('Hello')\", \"App\\\\Ai\\\\Agents\\\\ShopHelper::assertPrompted('Hello')\"], model=True)"}],
  ],
  job: [
["Project: a help desk, the rules · Project: help desk, নিয়ম","Customers write tickets, the team answers, and nothing is forgotten. All rules sit in one class called Desk.","Customer ticket লেখে, team উত্তর দেয়, কিছু ভোলা হয় না। সব নিয়ম Desk নামের এক class-এ।","A hospital reception: a number for everybody, and who waits too long gets a red card.","হাসপাতালের reception: সবার জন্য number, বেশি অপেক্ষায় লাল কার্ড।",r`// === app/Enums/TicketState.php
<?php

namespace App\Enums;

enum TicketState: string
{
    case Open = 'open';                    // the customer waits for us
    case Waiting = 'waiting';              // we wait for the customer
    case Closed = 'closed';

    public function label(): string
    {
        return match ($this) { self::Open => 'We are working on it', self::Waiting => 'Your turn', self::Closed => 'Solved' };
    }
}
// === database/migrations/2026_12_24_100000_create_helpdesk_tables.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->boolean('is_staff')->default(false));

        Schema::create('tickets', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->constrained('users');
            $t->string('subject', 120);
            $t->string('state', 20)->default('open');
            $t->boolean('urgent')->default(false);
            $t->timestamp('waiting_since')->nullable();             // since when does the customer wait?
            $t->timestamps();
            $t->index(['state', 'waiting_since']);
        });

        Schema::create('messages', function (Blueprint $t) {
            $t->id();
            $t->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained();
            $t->text('text');
            $t->boolean('internal')->default(false);               // a note only for the team
            $t->timestamps();
        });
    }
};
// === app/Models/Ticket.php
<?php

namespace App\Models;

use App\Enums\TicketState;
use Illuminate\Database\Eloquent\Attributes\{Scope, Unguarded};
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\{Builder, Model};

#[Unguarded]                                          // is only written by the class Desk
class Ticket extends Model
{
    protected function casts(): array
    {
        return ['state' => TicketState::class, 'urgent' => 'boolean', 'waiting_since' => 'datetime'];
    }

    public function customer(): BelongsTo { return $this->belongsTo(User::class, 'customer_id'); }
    public function messages(): HasMany { return $this->hasMany(Message::class); }

    #[Scope]
    protected function visibleTo(Builder $query, User $user): void
    {
        if (! $user->is_staff) $query->where('customer_id', $user->id);
    }
}
// === app/Services/Desk.php
<?php

namespace App\Services;

use App\Enums\TicketState;
use App\Models\{Message, Ticket, User};
use App\Notifications\{TicketAnswered, TicketsLate};
use Illuminate\Support\Facades\{DB, Notification};

/** The rules of the help desk. Pages, API and commands all go through here. */
class Desk
{
    public const int HOURS = 24;

    public function open(User $customer, string $subject, string $text): Ticket
    {
        return DB::transaction(function () use ($customer, $subject, $text) {
            $ticket = Ticket::create(['customer_id' => $customer->id, 'subject' => $subject, 'state' => TicketState::Open, 'waiting_since' => now()]);
            $ticket->messages()->create(['user_id' => $customer->id, 'text' => $text]);
            return $ticket;
        });
    }

    public function answer(Ticket $ticket, User $from, string $text, bool $internal = false): Message
    {
        return DB::transaction(function () use ($ticket, $from, $text, $internal) {
            $message = $ticket->messages()->create(['user_id' => $from->id, 'text' => $text, 'internal' => $internal && $from->is_staff]);
            if ($message->internal) return $message;                    // nothing changes for the customer

            $ticket->update($from->is_staff
                ? ['state' => TicketState::Waiting, 'waiting_since' => null, 'urgent' => false]
                : ['state' => TicketState::Open, 'waiting_since' => $ticket->waiting_since ?? now()]);
            if ($from->is_staff) $ticket->customer->notify(new TicketAnswered($ticket));
            return $message;
        });
    }

    public function close(Ticket $ticket): void
    {
        $ticket->update(['state' => TicketState::Closed, 'waiting_since' => null, 'urgent' => false]);
    }

    /** Marks what has been waiting too long, each ticket only once. */
    public function escalate(): int
    {
        $late = Ticket::where('state', TicketState::Open)->where('urgent', false)->where('waiting_since', '<=', now()->subHours(self::HOURS));
        $count = $late->update(['urgent' => true]);
        if ($count) Notification::send(User::where('is_staff', true)->get(), new TicketsLate($count));
        return $count;
    }
}`,"Setting the state by hand in five controllers. Then one forgets the mail.","পাঁচ controller-এ হাতে state বসানো। তখন একজন mail ভোলে।","Why waiting_since and not simply updated_at?","waiting_since কেন, updated_at নয় কেন?","An internal note changes updated_at, but the customer still waits.","ভেতরের note updated_at বদলায়, কিন্তু customer তখনও অপেক্ষায়।",{"lang": "php", "note": ["The full project is on GitHub in samples/helpdesk-laravel.", "পুরো project GitHub-এ samples/helpdesk-laravel-এ।"], "check": "from php_lab import *\nlaravel(copy=here.parent / \"samples/helpdesk-laravel\", shell=[\"config(['queue.default' => 'sync', 'mail.default' => 'array'])\", \"Artisan::call('db:seed', ['--force' => true])\", \"App\\\\Models\\\\Ticket::first(['subject', 'state', 'urgent'])\", \"app(App\\\\Services\\\\Desk::class)->answer(App\\\\Models\\\\Ticket::find(1), App\\\\Models\\\\User::find(3), 'It comes tomorrow')->text\", \"App\\\\Models\\\\Ticket::find(1)->state->label()\", \"app('mailer')->getSymfonyTransport()->messages()->map(fn($m) => $m->getOriginalMessage()->getSubject())\", \"Illuminate\\\\Support\\\\Carbon::setTestNow(now()->addHours(25))\", \"app(App\\\\Services\\\\Desk::class)->escalate()\", \"App\\\\Models\\\\Ticket::pluck('urgent', 'subject')\"], extra=\"-e SEED_PASSWORD=lab-secret-123\")"}],
["Project: pages, rights and mails · Project: পাতা, অধিকার, mail","Controllers with five lines each, one policy, Blade pages, and mails that go through the queue.","পাঁচ লাইনের controller, এক policy, Blade পাতা, আর queue দিয়ে যাওয়া mail।","Front office and back office. What stands on the yellow notes, the guest does not read.","সামনের আর ভেতরের office। হলুদ note-এর লেখা অতিথি পড়ে না।",r`// === app/Http/Controllers/TicketController.php
<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Services\Desk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TicketController extends Controller
{
    public function __construct(private Desk $desk) {}

    public function index(Request $request)
    {
        $tickets = Ticket::visibleTo($request->user())->with('customer')->withCount('messages')
            ->orderByDesc('urgent')->orderByRaw("state = 'open' desc")->orderBy('waiting_since')->paginate(20);
        return view('tickets', compact('tickets'));
    }

    public function store(Request $request)
    {
        $new = $request->validate(['subject' => 'required|string|max:120', 'text' => 'required|string|max:5000']);
        $ticket = $this->desk->open($request->user(), $new['subject'], $new['text']);
        return to_route('tickets.show', $ticket)->with('done', 'Thank you. We answer within one day.');
    }

    public function show(Request $request, Ticket $ticket)
    {
        Gate::authorize('view', $ticket);
        $messages = $ticket->messages()->with('user')->when(! $request->user()->is_staff, fn ($q) => $q->where('internal', false))->get();
        return view('ticket', compact('ticket', 'messages'));
    }

    public function answer(Request $request, Ticket $ticket)
    {
        Gate::authorize('answer', $ticket);
        $text = $request->validate(['text' => 'required|string|max:5000'])['text'];
        $this->desk->answer($ticket, $request->user(), $text, $request->boolean('internal'));
        return back()->with('done', 'Sent.');
    }

    public function close(Ticket $ticket)
    {
        Gate::authorize('close', $ticket);
        $this->desk->close($ticket);
        return to_route('tickets.index')->with('done', 'Solved. Well done!');
    }
}
// === app/Policies/TicketPolicy.php
<?php

namespace App\Policies;

use App\Models\{Ticket, User};
use Illuminate\Auth\Access\Response;

class TicketPolicy
{
    public function view(User $user, Ticket $ticket): Response
    {
        return $user->is_staff || $ticket->customer_id === $user->id ? Response::allow() : Response::denyAsNotFound();
    }

    public function answer(User $user, Ticket $ticket): Response { return $this->view($user, $ticket); }
    public function close(User $user, Ticket $ticket): Response { return $this->view($user, $ticket); }
    public function note(User $user): bool { return $user->is_staff; }
}
// === app/Notifications/TicketAnswered.php
<?php

namespace App\Notifications;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\Attributes\{Backoff, Tries};

#[Tries(3), Backoff(60)]
class TicketAnswered extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Ticket $ticket) { $this->afterCommit(); }

    public function via(): array { return ['mail']; }

    public function toMail(\App\Models\User $user): MailMessage
    {
        return (new MailMessage)
            ->subject("Answer to: {$this->ticket->subject}")
            ->greeting("Hello $user->name,")
            ->line('we have written you an answer.')
            ->action('Read the answer', route('tickets.show', $this->ticket));
    }
}
// === routes/web.php
<?php

use App\Http\Controllers\TicketController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Route};

Route::redirect('/', '/tickets');
Route::view('/login', 'login')->name('login')->middleware('guest');

Route::post('/login', function (Request $request) {
    if (! Auth::attempt($request->validate(['email' => 'required|email', 'password' => 'required']))) {
        return back()->withErrors(['email' => 'Email or password is wrong.'])->onlyInput('email');
    }
    $request->session()->regenerate();
    return redirect()->intended('/tickets');
})->middleware('throttle:5,1');

Route::middleware('auth')->group(function () {
    Route::resource('tickets', TicketController::class)->only(['index', 'store', 'show']);
    Route::post('/tickets/{ticket}/answer', [TicketController::class, 'answer'])->name('tickets.answer')->middleware('throttle:20,1');
    Route::post('/tickets/{ticket}/close', [TicketController::class, 'close'])->name('tickets.close');

    Route::post('/logout', function (Request $request) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/login');
    })->name('logout');
});
// === resources/views/ticket.blade.php
<x-layout>
    <h2>{{ $ticket->subject }}</h2>
    <small>{{ $ticket->state->label() }}</small>
    @foreach ($messages as $m)
        <div @class(['card', 'ours' => $m->user->is_staff, 'note' => $m->internal])>
            <small>{{ $m->user->name }}{{ $m->internal ? ', only for the team' : '' }}</small><br>{{ $m->text }}
        </div>
    @endforeach
    <form method="post" action="{{ route('tickets.answer', $ticket) }}">@csrf
        <textarea name="text" rows="2" placeholder="Your answer" aria-label="Answer"></textarea>
        @can('note', $ticket) <label><input type="checkbox" name="internal" value="1"> Only for the team</label> @endcan
        <button>Send</button>
    </form><br>
    <form method="post" action="{{ route('tickets.close', $ticket) }}">@csrf <button>Solved</button></form>
</x-layout>`,"Loading the internal notes and hiding them with CSS. They must not leave the server.","ভেতরের note এনে CSS দিয়ে লুকানো। Server থেকেই বেরোবে না।","Where is the check that a customer sees only his own tickets?","Customer শুধু নিজের ticket দেখে, এই যাচাই কোথায়?","Twice: visibleTo for the list, the policy for the single page.","দুই জায়গায়: তালিকায় visibleTo, একক পাতায় policy।",{"lang": "php", "check": "from php_lab import *\nlaravel(copy=here.parent / \"samples/helpdesk-laravel\", before=[\"php artisan db:seed --force -q\"], extra=\"-e SEED_PASSWORD=lab-secret-123\", pages=[(\"the customer asks\", \"/login\", 'await p.fill(\"[name=email]\", \"asha@example.com\"); await p.fill(\"[name=password]\", \"lab-secret-123\"); await p.click(\"main button\"); await p.fill(\"[name=subject]\", \"Invoice\"); await p.fill(\"textarea\", \"Please send it again.\"); await p.click(\"main button\");'), (\"the team\", None, 'await p.click(\"header button\"); await p.fill(\"[name=email]\", \"karim@example.com\"); await p.fill(\"[name=password]\", \"lab-secret-123\"); await p.click(\"main button\");'), (\"note and answer\", None, 'await p.click(\"text=My parcel is late\"); await p.fill(\"textarea\", \"Driver was ill.\"); await p.check(\"[name=internal]\"); await p.click(\"text=Send\"); await p.fill(\"textarea\", \"It comes tomorrow.\"); await p.click(\"text=Send\");')], size=(360, 560))"}],
["Project: tests and going live · Project: test ও live","Seven tests guard the rules. One image runs three times: website, mails and clock.","সাত test নিয়ম পাহারা দেয়। এক image তিনবার চলে: website, mail আর ঘড়ি।","One cook book, three cooks: one at the stove, one for deliveries, one looks at the clock.","এক রান্নার বই, তিন বাবুর্চি: একজন চুলায়, একজন delivery-তে, একজন ঘড়ি দেখে।",r`// === tests/Feature/HelpdeskTest.php
<?php

namespace Tests\Feature;

use App\Enums\TicketState;
use App\Models\{Ticket, User};
use App\Notifications\{TicketAnswered, TicketsLate};
use App\Services\Desk;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class HelpdeskTest extends TestCase
{
    use RefreshDatabase;

    private User $asha;
    private User $babul;
    private User $staff;
    private Ticket $ticket;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        [$this->asha, $this->babul, $this->staff] = User::factory(3)->create()->all();
        $this->staff->forceFill(['is_staff' => true])->save();
        $this->ticket = app(Desk::class)->open($this->asha, 'Late', 'Where is my parcel?');
    }

    public function test_without_login_there_is_nothing(): void
    {
        $this->get('/tickets')->assertRedirect('/login');
    }

    public function test_a_stranger_sees_and_changes_nothing(): void
    {
        $this->actingAs($this->babul);
        $this->get('/tickets')->assertOk()->assertDontSee('Late');
        $this->get("/tickets/{$this->ticket->id}")->assertNotFound();
        $this->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Hi'])->assertNotFound();
        $this->post("/tickets/{$this->ticket->id}/close")->assertNotFound();
        $this->assertCount(1, $this->ticket->messages);
    }

    public function test_question_answer_question(): void
    {
        $this->actingAs($this->staff)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Tomorrow!']);
        $this->assertSame(TicketState::Waiting, $this->ticket->refresh()->state);
        Notification::assertSentTo($this->asha, TicketAnswered::class);

        $this->actingAs($this->asha)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'It is not here']);
        $this->assertSame(TicketState::Open, $this->ticket->refresh()->state);
        Notification::assertCount(1);
    }

    public function test_the_customer_never_sees_a_team_note(): void
    {
        $this->actingAs($this->staff)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'Difficult customer', 'internal' => 1]);
        $this->actingAs($this->asha)->get("/tickets/{$this->ticket->id}")->assertDontSee('Difficult customer');
        Notification::assertNothingSent();
        $this->assertSame(TicketState::Open, $this->ticket->refresh()->state);
    }

    public function test_a_customer_cannot_write_team_notes(): void
    {
        $this->actingAs($this->asha)->post("/tickets/{$this->ticket->id}/answer", ['text' => 'x', 'internal' => 1]);
        $this->assertFalse($this->ticket->messages()->latest('id')->first()->internal);
    }

    public function test_after_24_hours_the_team_gets_one_mail(): void
    {
        $this->travel(23)->hours();
        $this->artisan('tickets:escalate')->expectsOutput('0 tickets are now urgent');
        $this->travel(2)->hours();
        $this->artisan('tickets:escalate')->expectsOutput('1 tickets are now urgent');
        $this->artisan('tickets:escalate')->expectsOutput('0 tickets are now urgent');
        Notification::assertSentToTimes($this->staff, TicketsLate::class, 1);
    }

    public function test_html_in_a_message_stays_text(): void
    {
        app(Desk::class)->answer($this->ticket, $this->asha, '<script>alert(1)</script>');
        $this->actingAs($this->staff)->get("/tickets/{$this->ticket->id}")->assertDontSee('<script>alert(1)</script>', false);
    }
}
# === Dockerfile
FROM dunglas/frankenphp:php8.5-alpine
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
ENV SERVER_NAME=:8080 APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr DB_DATABASE=/data/desk.sqlite
WORKDIR /app
COPY . .
RUN rm -f .env bootstrap/cache/*.php && mkdir -p /data && chown -R www-data /data /config storage bootstrap/cache
USER www-data
EXPOSE 8080
CMD ["sh", "-c", "touch $DB_DATABASE && php artisan migrate --force && php artisan optimize && frankenphp run --config /etc/frankenphp/Caddyfile"]
# === compose.yaml
x-app: &app
  image: helpdesk
  environment: { APP_KEY: "${"$"}{APP_KEY:?php artisan key:generate --show}", APP_URL: "http://localhost:8080", MAIL_MAILER: log }
  volumes: [data:/data]
  restart: unless-stopped
services:
  web:
    <<: *app
    build: .
    ports: ["8080:8080"]
    healthcheck: { test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8080/up"], interval: 5s, retries: 12 }
  mails:
    <<: *app
    command: php artisan queue:work --tries=3 --max-time=3600
    healthcheck: { disable: true }                # the check of the image asks for a website
    depends_on: { web: { condition: service_healthy } }
  clock:
    <<: *app
    command: php artisan schedule:work
    healthcheck: { disable: true }
    depends_on: { web: { condition: service_healthy } }
volumes: { data: {} }
// === routes/console.php
<?php

use App\Services\Desk;
use Illuminate\Support\Facades\{Artisan, Schedule};

Artisan::command('tickets:escalate', function (Desk $desk) {
    $this->info($desk->escalate().' tickets are now urgent');
})->purpose('Mark tickets that wait too long');

Schedule::command('tickets:escalate')->everyTenMinutes()->withoutOverlapping();`,"Forgetting to restart the worker after a release. It still has the old code in memory. queue:restart helps.","Release-এর পরে worker restart না করা। তার memory-তে পুরোনো code। queue:restart সাহায্য করে।","What does php artisan optimize do?","php artisan optimize কী করে?","It packs settings, routes and views into ready files. The site becomes clearly faster.","Setting, route আর view তৈরি file-এ ভরে। Site স্পষ্ট দ্রুত হয়।",{"lang": "php", "check": "from php_lab import *\nhelpdesk_live()"}],
["Interview: Laravel · Interview: Laravel","Ten questions with short answers, and three typical mistakes to find.","দশ প্রশ্নের ছোট উত্তর, আর খুঁজে বের করার তিন চেনা ভুল।","A tour through your own kitchen. You know where each spoon lies.","নিজের রান্নাঘর ঘুরিয়ে দেখানো। কোন চামচ কোথায় আপনি জানেন।",r`// === app/Services/Clock.php
<?php

namespace App\Services;

use Illuminate\Container\Attributes\Singleton;

#[Singleton]
class Clock { public function hour(): int { return 9; } }

// === app/Services/Greeter.php
<?php

namespace App\Services;

class Greeter
{
    public function __construct(private Clock $clock) {}            // the container builds the Clock and hands it in
    public function hi(): string { return $this->clock->hour() < 12 ? 'Good morning' : 'Good day'; }
}

// === routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/gift', fn () => 'A present')->name('gift')->middleware('signed');

//  1 Service container?     builds objects and what they need
//  2 Service provider?      the place where you tell the container about them
//  3 Facade?                a short way to an object in the container: Cache::get()
//  4 Middleware?            a layer before and after the page
//  5 Eager loading?         with('author') instead of a query for each row
//  6 Migration, seeder, factory?   structure, first data, invented data for tests
//  7 Gate and policy?       one single rule / all rules of one model
//  8 Job, event, listener?  work for later / something happened / who reacts to it
//  9 Sanctum or Passport?   simple tokens / complete OAuth server
// 10 Octane?                keeps the app in memory between requests, very fast, but beware of old state

// Find the mistake:
//   User::all()->where('city', 'Dhaka')          loads all users first
//   User::create($request->all())                 takes fields nobody has checked
//   env('MAIL_FROM') in a controller              is empty after config:cache, use config()`,"Learning definitions by heart. Tell of a project: \"in my help desk I solved it like this\".","সংজ্ঞা মুখস্থ। Project থেকে বলুন: \"আমার help desk-এ এভাবে করেছি\"।","What happens between a request and the answer?","Request আর উত্তরের মাঝে কী ঘটে?","index.php, bootstrap/app.php, middleware, router, controller, model, view, and back through the middleware.","index.php, bootstrap/app.php, middleware, router, controller, model, view, আর middleware হয়ে ফেরা।",{"lang": "php", "check": "from php_lab import *\nlaravel(shell=[\"app(App\\\\Services\\\\Greeter::class)->hi()\", \"app(App\\\\Services\\\\Clock::class) === app(App\\\\Services\\\\Clock::class)\", \"collect([3, 1, 2])->sort()->values()->take(2)\", \"str('Hello World')->slug()->append('.html')->value()\", \"url()->temporarySignedRoute('gift', 3600) !== ''\"])"}],
  ],
};
