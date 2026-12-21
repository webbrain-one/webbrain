---
title: >
  В WebBrain теперь есть передача при запуске Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  Новая передача при запуске Ollama может настроить WebBrain на локальную модель Ollama одной командой в терминале. Интеграция пока не вошла в upstream Ollama, но уже доступна из ветки esokullu/ollama, пока мы движемся к официальной интеграции.
excerpt: >
  Теперь WebBrain можно настроить из команды запуска Ollama: выберите локальную модель, откройте страницу передачи WebBrain, подтвердите запрос браузера — и расширение автоматически переключится на Ollama. В upstream Ollama этого пока нет, но уже сегодня можно попробовать из ветки.
titleTag: >
  В WebBrain теперь есть передача при запуске Ollama - Блог WebBrain
ogTitle: >
  В WebBrain теперь есть передача при запуске Ollama
ogDescription: >
  Попробуйте новую передачу WebBrain из форк-ветки Ollama, пока мы работаем над интеграцией в upstream Ollama.
twitterTitle: >
  В WebBrain теперь есть передача при запуске Ollama
twitterDescription: >
  Одна команда может передать локальную модель Ollama в WebBrain и активировать её в расширении браузера.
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
  У нас появилась первая рабочая передача WebBrain для **запуска Ollama**. Из локальной сборки Ollama вы можете выполнить одну команду, выбрать модель, одобрить запрос браузера WebBrain — и WebBrain переключит своего локального провайдера на эту модель Ollama. Это пока не интегрировано в upstream Ollama. Сейчас это можно установить из [ветки codex/ollama-webbrain-launch-handoff репозитория esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Мы надеемся, что Ollama интегрирует это в upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="Логотип WebBrain, сердце и логотип Ollama для объявления о передаче при запуске">
  <figcaption>Теперь WebBrain может получать данные о локальной настройке Ollama из команды запуска Ollama.</figcaption>
</figure>

## Что делает передача

WebBrain уже поддерживает Ollama как локального провайдера, совместимого с OpenAI. Новая передача убирает лишние шаги на странице настроек при такой настройке.

Вместо того чтобы открывать настройки WebBrain, вводить локальный базовый URL, выбирать модель и вручную проверять контекстное окно, Ollama может открыть URL запуска WebBrain, к которому уже приложены нужные значения:

- выбранная модель Ollama
- локальный базовый URL, совместимый с OpenAI, например `http://127.0.0.1:11434/v1`
- определённое контекстное окно
- маркер источника, чтобы WebBrain знал, что это пришло из Ollama

После этого WebBrain запрашивает одно подтверждение в браузере, прежде чем обновить локального провайдера Ollama и сделать его активным.

## Попробуйте из ветки

На момент этой публикации интеграция не входит в официальные сборки upstream Ollama. Чтобы попробовать прямо сейчас, соберите из ветки:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

Запустите Ollama с разрешёнными источниками расширений браузера. Это необходимо, потому что WebBrain работает из источника `chrome-extension://` или `moz-extension://`, а Ollama защищает свой локальный HTTP API списком разрешённых источников:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

Затем в другом терминале:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

Вы должны увидеть вывод вроде этого:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## Как это выглядит

URL запуска открывает WebBrain и спрашивает, настроить ли расширение для выбранной модели Ollama.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="Диалог подтверждения WebBrain для настройки модели Ollama qwen3.5:9b">
  <figcaption>WebBrain получает модель, URL провайдера и контекстное окно из передачи при запуске Ollama.</figcaption>
</figure>

После подтверждения WebBrain показывает на странице сообщение об успехе.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="Сообщение WebBrain об успешной настройке после принятия передачи Ollama">
  <figcaption>Расширение подтверждает, что модель Ollama настроена и готова.</figcaption>
</figure>

Откройте панель WebBrain — активным провайдером теперь является `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="Боковая панель WebBrain использует локального провайдера Ollama во время ответа">
  <figcaption>WebBrain использует локального провайдера Ollama из боковой панели.</figcaption>
</figure>

И тогда модель отвечает с вашего локального сервера Ollama.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="Боковая панель WebBrain с ответом локальной модели Ollama qwen3.5:9b">
  <figcaption>Локальная модель Ollama отвечает внутри WebBrain после передачи.</figcaption>
</figure>

## Почему это важно

Локальные браузерные агенты должны оставаться локальными до самого основания. Если у вас уже установлены модели Ollama, WebBrain не должен заставлять вас копировать URL провайдеров и вручную сопоставлять названия моделей. Передача делает Ollama местом, где вы выбираете модель, а WebBrain — местом, где вы используете её в браузере.

Это и более здоровый цикл открытого исходного кода: Ollama обслуживает модель, WebBrain управляет браузером, а пользователь сохраняет обе части обозреваемыми и self-hosted.

Текущая реализация находится в [ветке codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). Мы надеемся, что она попадёт в сам Ollama, чтобы настройка WebBrain стала для всех привычным путём `ollama launch webbrain --model ...`.
