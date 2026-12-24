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
