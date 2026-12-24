<h2>Books outside</h2>
<?php foreach ($loans as $l): ?>
  <div class="card"><span><b><?= e($l['title']) ?></b><br><small class="<?= $l['fine'] ? 'late' : '' ?>"><?= e($l['name']) ?>, until <?= e($l['until']) ?><?= $l['fine'] ? ", {$l['fine']} taka" : '' ?></small></span>
  <form method="post" action="/back"><?= field() ?><button name="loan" value="<?= $l['id'] ?>">Is back</button></form></div>
<?php endforeach ?>
<?php if (!$loans): ?><p>All books are at home.</p><?php endif ?>
