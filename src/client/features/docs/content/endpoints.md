# Основні ендпоінти `/v1/numo/*`

Базовий URL: `https://services.api.ihorcore.com/v1/numo`.  
Машинозчитувана специфікація для ШІ: [`/llms.txt`]({{ORIGIN}}/llms.txt).

| Метод | Шлях | Опис |
| :--- | :--- | :--- |
| `POST` | `/collect` | Публічний прийом pageviews, подій та `identify` |
| `GET` | `/me` | Поточний користувач, роль та `orgId` |
| `GET / POST` | `/websites` | Список та створення сайтів |
| `POST` | `/websites/:id/reset` | Очистити статистику сайту без видалення |
| `GET` | `/analytics/overview` | KPI + таймсерія + усі розбивки (підтримує фільтри та `compare=1`) |
| `GET` | `/analytics/metrics` | Детальна розбивка за будь-яким виміром (`?type=...`) |
| `GET` | `/analytics/realtime` | Активність за останні 30 хв + живий потік подій |
| `GET` | `/analytics/events` | Агреговані кастомні події за період |
| `GET` | `/sessions` | Список сесій, `/sessions/:id` — таймлайн, `/sessions/weekly` — heatmap |
| `GET / POST` | `/goals` | Цілі конверсій (URL або подія) |
| `POST / GET` | `/reports/*` | `funnel`, `retention`, `journey`, `attribution`, `revenue` |
| `GET / POST` | `/api-keys` | Персональні API-ключі (`numo_...`) |
