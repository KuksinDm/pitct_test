#!/bin/bash
set -e 
# Ждем, пока база данных будет доступна
echo "Waiting for database..."
sleep 5

# Выполняем миграции
python manage.py migrate

# Собираем статику
python manage.py collectstatic --noinput

# Копируем статику
echo "Copy static files..."
cp -r /app/collected_static/. /app/backend_static/

# Создаем суперпользователя
python manage.py createsuperuser --noinput \
    --username $DJANGO_SUPERUSER_USER \
    --email $DJANGO_SUPERUSER_EMAIL || {
        echo "Superuser already exists"
    }
# Импортируем данные
python manage.py load_initial_data

# Запускаем сервер
echo "Starting server..."
python manage.py runserver 0.0.0.0:8000