FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN SECRET_KEY=build python manage.py collectstatic --noinput && useradd app
USER app
CMD ["sh", "-c", "python manage.py migrate && exec gunicorn -b :8000 -w 3 config.wsgi"]
