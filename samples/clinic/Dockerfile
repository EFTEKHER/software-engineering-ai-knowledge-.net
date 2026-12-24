FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY clinic clinic
COPY migrations migrations
RUN useradd app
USER app
CMD ["sh", "-c", "flask --app clinic db upgrade && exec gunicorn -b :8000 -w 3 'clinic:create_app()'"]
