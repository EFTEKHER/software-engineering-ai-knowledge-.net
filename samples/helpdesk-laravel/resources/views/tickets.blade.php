<x-layout>
    @foreach ($tickets as $t)
        <a href="{{ route('tickets.show', $t) }}" @class(['card', 'urgent' => $t->urgent])>
            <b>{{ $t->subject }}</b><br>
            <small>{{ $t->customer->name }}, {{ $t->messages_count }} messages, {{ $t->state->label() }}</small>
        </a>
    @endforeach
    {{ $tickets->links('pagination::simple-bootstrap-5') }}
    @unless (auth()->user()->is_staff)
        <h3>New question</h3>
        <form method="post" action="{{ route('tickets.store') }}">@csrf
            <input name="subject" placeholder="What is it about?" value="{{ old('subject') }}">
            <textarea name="text" rows="3" placeholder="Tell us more">{{ old('text') }}</textarea>
            <button>Send</button>
        </form>
    @endunless
</x-layout>
