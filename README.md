# Workshop Booking System NestJS

Серверная часть системы бронирования мастер-классов на NestJS, TypeORM и PostgreSQL. Проект повторяет API и бизнес-логику Django-версии из домашнего задания 1.

## Возможности

- регистрация и вход с выдачей JWT-токена;
- публичный просмотр списка и деталей мастер-классов;
- CRUD мастер-классов только для администратора;
- создание, просмотр и отмена своих бронирований авторизованным пользователем;
- запрет повторной брони, записи на прошедшие даты и превышения вместимости;
- DTO и автоматическая валидация через `class-validator`;
- роли и права доступа через guards;
- связи сущностей `User`, `Workshop`, `Booking` через TypeORM;
- уникальность пары пользователь-мастер-класс на уровне БД;
- запуск через Docker Compose.

## Стек

- NestJS
- TypeScript
- TypeORM
- PostgreSQL
- Docker / Docker Compose
- Postman

## Запуск через Docker

```bash
docker compose up --build
```

API будет доступен на:

```text
http://127.0.0.1:8001/api/
```

Администратор создается автоматически при запуске контейнера:

```text
username: admin
password: admin12345
```

PostgreSQL публикуется на порту `5433`, чтобы не конфликтовать с Django-проектом из первого задания.

## Локальный запуск без Docker

```bash
npm install
copy .env.example .env
npm run seed:admin
npm run start:dev
```

Для локального запуска нужен доступный PostgreSQL и корректные значения в `.env`.

## Основные эндпоинты

| Метод | URL | Доступ | Описание |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | публичный | регистрация пользователя |
| POST | `/api/auth/login` | публичный | вход, получение JWT |
| GET | `/api/workshops` | публичный | список мастер-классов |
| GET | `/api/workshops/{id}` | публичный | детали мастер-класса |
| POST | `/api/workshops` | администратор | создание мастер-класса |
| PUT/PATCH | `/api/workshops/{id}` | администратор | обновление мастер-класса |
| DELETE | `/api/workshops/{id}` | администратор | удаление мастер-класса |
| GET | `/api/bookings` | пользователь | список своих броней |
| GET | `/api/bookings/{id}` | владелец или администратор | детали брони |
| POST | `/api/bookings` | пользователь | создание брони |
| DELETE | `/api/bookings/{id}` | владелец или администратор | отмена брони |

Для защищенных эндпоинтов передавайте заголовок:

```http
Authorization: Bearer <token>
```

## Примеры запросов

Регистрация:

```json
{
  "username": "student",
  "email": "student@example.com",
  "password": "StrongPassword123"
}
```

Создание мастер-класса:

```json
{
  "title": "NestJS мастер-класс",
  "description": "Практика по созданию REST API.",
  "startsAt": "2026-06-01T12:00:00+03:00",
  "durationMinutes": 120,
  "capacity": 20
}
```

Создание бронирования:

```json
{
  "workshop": 1
}
```

## Postman

Коллекция находится в файле:

```text
postman/Workshop Booking System NestJS.postman_collection.json
```

В ней используются переменные `base_url`, `user_token`, `admin_token`, `workshop_id`, `booking_id` и автотесты кодов ответа.

## Проверка проекта

После запуска Docker Compose можно проверить сборку:

```bash
docker compose exec web npm run build
```

Также можно выполнить Postman-коллекцию и убедиться, что проходят сценарии регистрации, входа, CRUD мастер-классов и бронирования.

