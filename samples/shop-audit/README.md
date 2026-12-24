# Shop audit

The same small shop twice: `before` is full of typical mistakes, `after` is repaired. `audit.py` finds the difference. Explained: https://dotnet-mastery.vercel.app/#learn/cyber

```bash
docker compose -f before/compose.yaml up -d && python audit.py before
docker compose -f before/compose.yaml down
export DB_PASSWORD=$(openssl rand -hex 16) CACHE_PASSWORD=$(openssl rand -hex 16)
docker compose -f after/compose.yaml up -d && python audit.py after
```

Run `before` only on your own computer. Check only systems that are yours or for which you have a signed permission.
