<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width">
<title>Town Library</title>
<style>
  body { font: 17px system-ui; margin: 0; background: #f4f1ea; color: #2d2a24 } header { background: #3b5d50; color: #fff; padding: 12px 16px; display: flex; gap: 14px; align-items: center } header b { flex: 1 } header a, header button { color: #fff; background: none; border: 0; font: inherit }
  main { padding: 16px } .card { background: #fff; border-radius: 12px; padding: 12px 14px; margin: 10px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px } main button { background: #3b5d50; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font: inherit }
  input { font: inherit; padding: 9px; border: 1px solid #bdb6a5; border-radius: 8px; margin: 4px 0; width: 92% } .say { background: #e2efe4; padding: 10px; border-radius: 8px } small { color: #6f6a5e } .late { color: #a02 }
</style>
<header><b>Town Library</b>
<?php if ($u = $_SESSION['user'] ?? null): ?>
  <?php if ($u['staff']): ?><a href="/desk">Desk</a><?php endif ?>
  <form method="post" action="/logout"><?= field() ?><button><?= e($u['name']) ?>, out</button></form>
<?php endif ?>
</header>
<main><?php if ($said): ?><p class="say" role="status"><?= e($said) ?></p><?php endif ?><?= $main ?></main>
</html>
