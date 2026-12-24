<x-layout>
    <h2>Log in</h2>
    <form method="post">@csrf
        <label>Email <input name="email" type="email" value="{{ old('email') }}" required></label>
        <label>Password <input name="password" type="password" required></label>
        <button>Log in</button>
    </form>
</x-layout>
