# Numo MCP Server (AI Асистент)

Вбудований сервер **Model Context Protocol (MCP)** (`POST /mcp` / `POST /v1/numo/mcp`) підключає вашу веб-аналітику **Numo** безпосередньо до **Cursor**, **Claude Desktop**, **Windsurf**, **Zed** або **Antigravity**.

## 1. Створіть API-ключ

1. Відкрийте **Налаштування → Додатково → API-ключі**.
2. Натисніть **Створити ключ** — токен `numo_…` показується лише один раз (сервер зберігає тільки його SHA-256 хеш).

## 2. Додайте конфігурацію в AI-клієнт

```json
{
  "mcpServers": {
    "numo": {
      "url": "{{ORIGIN}}/mcp",
      "headers": {
        "Authorization": "Bearer numo_your_api_key_here"
      }
    }
  }
}
```

## Доступні інструменти (8 Tools)

| Інструмент | Опис |
| :--- | :--- |
| `list_websites` | Список усіх доступних сайтів акаунта |
| `get_overview` | KPI, дельти, таймсерія та розбивки (підтримує фільтри `country`, `path`) |
| `get_realtime` | Онлайн зараз і події за останні 30 хвилин |
| `get_metrics` | Детальна розбивка за будь-яким виміром (`pages`, `channels`, `utmCampaign`, `events` тощо) |
| `list_sessions` | Останні сесії з пошуком за країною, містом, браузером чи ОС |
| `get_session_detail` | Повний таймлайн дій і властивості `identify()` для сесії |
| `run_funnel` | Розрахунок багатоетапної воронки конверсій |
| `run_revenue` | Підсумок доходу за подіями з полями `revenue` / `amount` |
