# Відстеження UTM-міток

Трекер автоматично зчитує всі 5 стандартних UTM-параметрів з URL при кожному перегляді сторінки:

- `utm_source` (напр. `twitter`, `telegram`, `google`)
- `utm_medium` (напр. `social`, `cpc`, `email`)
- `utm_campaign` (напр. `launch_2026`)
- `utm_term`
- `utm_content`

## Приклад посилання

```text
https://yoursite.com/pricing?utm_source=telegram&utm_medium=post&utm_campaign=spring_launch
```

Усі дані автоматично групуються у розділі **Трафік та UTM** і доступні для фільтрації по кліку на будь-яку кампанію.
