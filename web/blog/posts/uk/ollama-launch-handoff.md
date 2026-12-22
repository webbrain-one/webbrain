---
title: >
  У WebBrain тепер є передача під час запуску Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Нова передача під час запуску Ollama може налаштувати WebBrain на локальну модель Ollama однією командою в терміналі. Інтеграція ще не в upstream Ollama, але вже доступна з гілки esokullu/ollama, поки ми рухаємось до офіційної інтеграції.
excerpt: >
  Тепер WebBrain можна налаштувати з команди запуску Ollama: оберіть локальну модель, відкрийте сторінку передачі WebBrain, підтвердіть запит браузера — і розширення автоматично перемкнеться на Ollama. У upstream Ollama цього ще немає, але вже сьогодні можна спробувати з гілки.
titleTag: >
  У WebBrain тепер є передача під час запуску Ollama - Блог WebBrain
ogTitle: >
  У WebBrain тепер є передача під час запуску Ollama
ogDescription: >
  Спробуйте нову передачу WebBrain з форк-гілки Ollama, поки ми працюємо над інтеграцією в upstream Ollama.
twitterTitle: >
  У WebBrain тепер є передача під час запуску Ollama
twitterDescription: >
  Одна команда може передати локальну модель Ollama до WebBrain і активувати її в розширенні браузера.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  У нас з'явилася перша робоча передача WebBrain для **запуску Ollama**. З локальної збірки Ollama ви можете виконати одну команду, обрати модель, схвалити запит браузера WebBrain — і WebBrain перемкне свого локального провайдера на цю модель Ollama. Це поки не інтегровано в upstream Ollama. Зараз це можна встановити з [гілки codex/ollama-webbrain-launch-handoff репозиторію esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Ми сподіваємось, що Ollama інтегрує це в upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Логотип WebBrain, серце та логотип Ollama для оголошення про передачу під час запуску">
  <figcaption>Тепер WebBrain може отримувати дані про локальне налаштування Ollama з команди запуску Ollama.</figcaption>
</figure>

## Що робить передача

WebBrain уже підтримує Ollama як локального провайдера, сумісного з OpenAI. Нова передача прибирає незручності сторінки налаштувань під час такого налаштування.

Замість того щоб відкривати налаштування WebBrain, вводити локальну базову URL, обирати модель і вручну перевіряти контекстне вікно, Ollama може відкрити URL запуску WebBrain, до якого вже додані потрібні значення:

- обрана модель Ollama
- локальна базова URL, сумісна з OpenAI, наприклад `http://127.0.0.1:11434/v1`
- виявлене контекстне вікно
- позначка джерела, щоб WebBrain знав, що це прийшло з Ollama

Після цього WebBrain запитує одне підтвердження у браузері, перш ніж оновити локального провайдера Ollama та зробити його активним.

## Спробуйте з гілки

На момент цієї публікації інтеграція не входить до офіційних збірок upstream Ollama. Щоб спробувати зараз, зберіть з гілки:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Запустіть Ollama з дозволеними джерелами розширень браузера. Це потрібно, бо WebBrain працює з джерела `chrome-extension://` або `moz-extension://`, а Ollama захищає свій локальний HTTP API списком дозволених джерел:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Потім в іншому терміналі:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Ви маєте побачити вивід на кшталт цього:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Як це виглядає

URL запуску відкриває WebBrain і запитує, чи налаштувати розширення для обраної моделі Ollama.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Діалог підтвердження WebBrain для налаштування моделі Ollama qwen3.5:9b">
  <figcaption>WebBrain отримує модель, URL провайдера та контекстне вікно з передачі під час запуску Ollama.</figcaption>
</figure>

Після підтвердження WebBrain показує на сторінці повідомлення про успіх.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Повідомлення WebBrain про успішне налаштування після прийняття передачі Ollama">
  <figcaption>Розширення підтверджує, що модель Ollama налаштована та готова.</figcaption>
</figure>

Відкрийте панель WebBrain — активним провайдером тепер є `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Бічна панель WebBrain використовує локального провайдера Ollama під час відповіді">
  <figcaption>WebBrain використовує локального провайдера Ollama з бічної панелі.</figcaption>
</figure>

І тоді модель відповідає з вашого локального сервера Ollama.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Бічна панель WebBrain із відповіддю локальної моделі Ollama qwen3.5:9b">
  <figcaption>Локальна модель Ollama відповідає всередині WebBrain після передачі.</figcaption>
</figure>

## Чому це важливо

Локальні браузерні агенти мають залишатися локальними до самого основи. Якщо у вас уже встановлені моделі Ollama, WebBrain не повинен змушувати вас копіювати URL провайдерів і вручну зіставляти назви моделей. Передача робить Ollama місцем, де ви обираєте модель, а WebBrain — місцем, де ви використовуєте її в браузері.

Це й краще відкрите коло: Ollama обслуговує модель, WebBrain керує браузером, а користувач зберігає обидві частини прозорими та self-hosted.

Поточна реалізація перебуває у [гілці codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Ми сподіваємось, що вона потрапить до самого Ollama, щоб налаштування WebBrain стало для всіх звичним шляхом `ollama launch webbrain --model ...`.
