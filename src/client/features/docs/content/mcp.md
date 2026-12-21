# Numo MCP Server (AI Асистент)

Хмарний сервер протоколу **Model Context Protocol (MCP)** підключає веб-аналітику **numo** безпосередньо до AI-асистентів у **Cursor IDE**, **Claude Desktop**, **Windsurf**, **Zed** або **Antigravity**.

Сервер працює в **глобальному режимі акаунта (Account-Level Scope)**: AI бачить усі ваші сайти, статистику в реальному часі, UTM-кампанії та конверсії цілей.

---

## Де взяти токен для підключення

1. Перейдіть у розділ **Профіль та API Токени** (іконка ключа у нижньому лівому куті бічної панелі).
2. Натисніть **New API Key** — токен (`numo_...`) показується **лише один раз**.

> **Як це працює:** сервер зберігає лише SHA-256 хеш токена, а не сам токен.

## Конфігурація клієнта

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

---

## Доступні інструменти (Tools)

<details>
<summary><span class="text-rose-400 font-mono font-semibold mr-2">TOOL</span> list_websites — Список усіх сайтів</summary>

Повертає перелік усіх сайтів вашого акаунта з ID, доменами та посиланнями публічного доступу.

```json
{
  "name": "list_websites",
  "arguments": {}
}
```
</details>

<details>
<summary><span class="text-rose-400 font-mono font-semibold mr-2">TOOL</span> get_overview — Загальні KPI та графік</summary>

Повертає перегляди, унікальних відвідувачів, візити, bounce rate та таймсерію за період `24h`, `7d`, `30d` або `90d`.

```json
{
  "name": "get_overview",
  "arguments": {
    "websiteId": "all",
    "range": "7d"
  }
}
```
</details>

<details>
<summary><span class="text-rose-400 font-mono font-semibold mr-2">TOOL</span> get_realtime — Активні відвідувачі (5 хв)</summary>

Показує кількість відвідувачів прямо зараз та стрічку останніх подій.

```json
{
  "name": "get_realtime",
  "arguments": {
    "websiteId": "all"
  }
}
```
</details>

<details>
<summary><span class="text-rose-400 font-mono font-semibold mr-2">TOOL</span> get_traffic_and_utm — Трафік та UTM-кампанії</summary>

Повертає топ сторінок, реферерів та повну розбивку за `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`.

```json
{
  "name": "get_traffic_and_utm",
  "arguments": {
    "websiteId": "all",
    "range": "30d"
  }
}
```
</details>

<details>
<summary><span class="text-rose-400 font-mono font-semibold mr-2">TOOL</span> get_events — Кастомні події та цілі</summary>

Повертає лічильники кастомних подій і конверсії по налаштованих цілях.

```json
{
  "name": "get_events",
  "arguments": {
    "websiteId": "all",
    "range": "30d"
  }
}
```
</details>
