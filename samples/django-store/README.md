# Village Shop

An online shop in Django. The lessons explain it: https://dotnet-mastery.vercel.app/#learn/django

```bash
export SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex())") DB_PASSWORD=choose-one
docker compose up -d --build                                    # http://localhost:8000
docker compose exec web python manage.py createsuperuser        # then http://localhost:8000/admin
docker compose exec web python manage.py test
```
