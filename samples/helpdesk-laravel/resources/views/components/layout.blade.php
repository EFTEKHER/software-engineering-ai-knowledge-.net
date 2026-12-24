<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width">
<title>Help desk</title>
<style>
  body { font: 16px system-ui; margin: 0; background: #f3f4f8; color: #20243a } header { background: #3d3a8c; color: #fff; padding: 12px 16px; display: flex; gap: 12px } header a { color: #fff; flex: 1; font-weight: 600; text-decoration: none }
  main { padding: 14px } .card { display: block; background: #fff; border-radius: 12px; padding: 12px; margin: 8px 0; color: inherit; text-decoration: none } .urgent { border-left: 5px solid #d3263f } .ours { background: #e4e4fb; margin-left: 28px } .note { background: #fff4cc }
  input, textarea { font: inherit; width: 100%; box-sizing: border-box; padding: 9px; margin: 4px 0; border: 1px solid #c5c8d8; border-radius: 8px } button { font: inherit; background: #3d3a8c; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px } header button { padding: 0 } [type=checkbox] { width: auto }
  small { color: #666c85 } .ok { background: #dff3e4; padding: 10px; border-radius: 8px } .bad { color: #b3123a }
</style>
<header><a href="/tickets">Help desk</a> @auth <form method="post" action="{{ route('logout') }}">@csrf <button>{{ auth()->user()->name }}, out</button></form> @endauth</header>
<main>
    @session('done') <p class="ok" role="status">{{ $value }}</p> @endsession
    @foreach ($errors->all() as $e) <p class="bad" role="alert">{{ $e }}</p> @endforeach
    {{ $slot }}
</main>
</html>
