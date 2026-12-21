# Основні ендпоінти `/v1/*`

Повна OpenAPI 3.1 специфікація доступна за адресою: [`/v1/openapi.json`]({{ORIGIN}}/v1/openapi.json).

| Метод | Шлях | Опис |
| :--- | :--- | :--- |
| `GET` | `/v1/health` | Статус Worker та бази D1 |
| `POST` | `/v1/collect` | Прийом подій від трекера (публічний) |
| `GET / POST` | `/v1/websites` | Список та створення сайтів |
| `GET` | `/v1/analytics/overview` | KPI (pageviews, visitors, bounceRate) + графік |
| `GET` | `/v1/analytics/traffic` | Сторінки, реферери та UTM-розбивка |
| `GET` | `/v1/analytics/audience` | Країни, міста, пристрої, браузери |
| `GET` | `/v1/analytics/realtime` | Активні відвідувачі за останні 5 хв |
| `GET / POST` | `/v1/links` | Короткі посилання (`/go/:slug`) |
| `GET` | `/v1/share/:slug` | Публічна статистика сайту |
