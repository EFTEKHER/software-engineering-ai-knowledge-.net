#!/usr/bin/env bash
# Break things on purpose and see that no order gets lost.   bash chaos.sh   (the system must be running)
set -euo pipefail
api=${GATEWAY:-http://localhost:8080}
json() { python3 -c "import json,sys; d=json.load(sys.stdin); print($1)"; }
token=$(curl -s $api/api/users/register -H 'Content-Type: application/json' -d "{\"email\":\"chaos$RANDOM$RANDOM@mail.com\",\"password\":\"biryani-123\"}" | json "d['accessToken']")
order() { curl -s $api/api/orders/v1 -H "Authorization: Bearer $token" -H "Idempotency-Key: $1" -H 'Content-Type: application/json' \
  -d '{"address":{"street":"Road 5","area":"Dhanmondi","phone":"01711000000"},"lines":[{"dishId":1,"quantity":1}]}' | json "d['id']"; }
status() { curl -s $api/api/orders/v1/$1 -H "Authorization: Bearer $token" | json "d['status'] + (' (' + d['reason'] + ')' if d['reason'] else '')"; }
key() { cat /proc/sys/kernel/random/uuid; }

echo "1. Ten clicks at the same moment"
k=$(key); for i in $(seq 10); do order "$k" >/dev/null & done; wait
echo "   orders in the shop: $(curl -s $api/api/orders/v1 -H "Authorization: Bearer $token" | json "len(d)")"

echo "2. The payment service is dead"
docker compose stop payments >/dev/null 2>&1
a=$(order "$(key)"); sleep 3; echo "   while it is dead:  $(status "$a")"
docker compose start payments >/dev/null 2>&1; sleep 12; echo "   after it is back:  $(status "$a")"

echo "3. RabbitMQ is dead"
docker compose stop rabbit >/dev/null 2>&1
b=$(order "$(key)"); sleep 2; echo "   the shop still takes orders:  $(status "$b")"
docker compose start rabbit >/dev/null 2>&1; sleep 30; echo "   after it is back:  $(status "$b")"

echo "4. The kitchen never answers (KITCHEN_TIMEOUT=${KITCHEN_TIMEOUT:-600} seconds)"
if [ "${KITCHEN_TIMEOUT:-600}" -lt 60 ]; then sleep "$KITCHEN_TIMEOUT"; sleep 6; echo "   $(status "$b")"
  docker compose exec -T db psql -U food payments -tAc "select '   money: ' || \"Amount\" || ' ' || \"Status\" from \"Payments\" where \"OrderId\"='$b'"; fi

echo "5. Messages that nobody could handle"
docker compose exec -T rabbit rabbitmqctl list_queues name messages --silent | grep dead
