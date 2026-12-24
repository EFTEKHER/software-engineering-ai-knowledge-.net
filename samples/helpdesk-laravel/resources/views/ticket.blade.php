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
</x-layout>
