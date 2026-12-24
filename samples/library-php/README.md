# Town Library

A library in plain PHP 8.5: no framework, but the same order as in one. The lessons explain it: https://dotnet-mastery.vercel.app/#learn/php

```bash
php seed.php                                     # prints the two passwords
php -S localhost:5000 -t public public/index.php
composer require --dev phpunit/phpunit && vendor/bin/phpunit tests

docker build -t library . && docker run -d -p 8080:8080 -v library:/data --name library library
docker exec library php seed.php
```
