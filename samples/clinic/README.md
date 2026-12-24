# City Clinic

Appointments with a doctor, written in Flask. The lessons explain it: https://dotnet-mastery.vercel.app/#learn/flask

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt pytest
export SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex())")
flask --app clinic db upgrade
flask --app clinic add-doctor 01700000000 "Dr. Rahman"
flask --app clinic run --debug
python -m pytest
```
