# Help desk

Customers ask, the team answers, nobody is forgotten. Laravel 13, PHP 8.5. Explained step by step: https://dotnet-mastery.vercel.app/#learn/laravel

This folder holds only the files that differ from a new Laravel project:

```bash
composer create-project laravel/laravel helpdesk
cp -r samples/helpdesk-laravel/. helpdesk/ && cd helpdesk
php artisan migrate --seed          # prints the logins
composer run dev                    # website, queue and logs
php artisan test

APP_KEY=$(php artisan key:generate --show) docker compose up -d --build
```
