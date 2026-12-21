# Кастомні події та цілі

## 1. Через HTML-атрибут (без JS)

```html
<button data-numo-event="signup" data-numo-event-plan="pro">
  Зареєструватися
</button>
```

## 2. Через JavaScript API

```js
window.numo?.track('purchase', {
  plan: 'pro',
  amount: 29,
});
```

У розділі **Події та Цілі** ви можете створити конверсійну ціль типу `event` або `url` (напр. `/thank-you`), щоб рахувати кількість конверсій.
