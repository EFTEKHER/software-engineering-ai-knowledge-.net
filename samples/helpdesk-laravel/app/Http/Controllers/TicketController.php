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
