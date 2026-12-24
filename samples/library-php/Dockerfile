FROM dunglas/frankenphp:php8.5-alpine
ENV SERVER_NAME=:8080 LIBRARY_DB=/data/library.db
WORKDIR /app
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && mkdir -p /data && chown -R www-data /data /config
COPY public public
COPY src src
COPY views views
COPY seed.php .
USER www-data
VOLUME /data
EXPOSE 8080
