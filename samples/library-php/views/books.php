<?php if ($loans): ?><h2>With you</h2>
<?php foreach ($loans as $l): ?>
  <div class="card"><b><?= e($l['title']) ?></b><small class="<?= $l['fine'] ? 'late' : '' ?>">until <?= e($l['until']) ?><?= $l['fine'] ? ", {$l['fine']} taka" : '' ?></small></div>
<?php endforeach ?><?php endif ?>
<h2>Our books</h2>
<form><input name="q" value="<?= e($_GET['q'] ?? '') ?>" placeholder="Title or author" aria-label="Search"></form>
<?php foreach ($books as $b): ?>
  <div class="card"><span><b><?= e($b['title']) ?></b><br><small><?= e($b['author']) ?>, <?= $b['free'] ?> free</small></span>
  <?php if ($b['free'] && !$b['mine']): ?><form method="post" action="/lend"><?= field() ?><button name="book" value="<?= $b['id'] ?>">Borrow</button></form><?php endif ?></div>
<?php endforeach ?>
<?php if (!$books): ?><p>Nothing found.</p><?php endif ?>
