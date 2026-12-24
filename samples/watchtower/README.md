# Watchtower

Finds an attack in the logs, joins the alarms into one case and proposes steps. Only Python, no packages. Explained: https://dotnet-mastery.vercel.app/#learn/attacks

```bash
python drill.py day.jsonl && python tower.py day.jsonl
python drill.py calm.jsonl --quiet-day && python tower.py calm.jsonl
pytest
```

The events are invented. Write a small reader for your own logs that produces the same fields (t, kind, user, ip, host, session).
