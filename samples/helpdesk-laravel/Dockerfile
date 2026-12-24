FROM dunglas/frankenphp:php8.5-alpine
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
ENV SERVER_NAME=:8080 APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr DB_DATABASE=/data/desk.sqlite
WORKDIR /app
COPY . .
RUN rm -f .env bootstrap/cache/*.php && mkdir -p /data && chown -R www-data /data /config storage bootstrap/cache
USER www-data
EXPOSE 8080
CMD ["sh", "-c", "touch $DB_DATABASE && php artisan migrate --force && php artisan optimize && frankenphp run --config /etc/frankenphp/Caddyfile"]
