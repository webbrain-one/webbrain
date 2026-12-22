---
title: >
  Estude com o WebBrain: ações sugeridas para lições, Wikipedia, painéis de LMS e vídeos de aula
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Abra uma lição do Khan Academy, um artigo da Wikipedia, uma página do Coursera ou do MIT OCW, ou o seu painel do Canvas/Classroom e o painel lateral do WebBrain agora oferece ações de estudo com um clique: explique de forma simples, crie flashcards, faça um quiz consigo mesmo, resuma trabalhos e notas com prazo a vencer, monte um plano de estudos ou transforme um vídeo de aula em flashcards.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical para estudantes. Em lições e artigos da Wikipedia você recebe Explique de forma simples, Crie flashcards e Me testar; no Google Classroom, Canvas, Schoology, D2L e Blackboard você recebe Resumir trabalhos e notas a entregar e Montar um plano de estudos; e um vídeo de aula ganha Flashcards desta aula — tudo somente leitura.
titleTag: >
  Estude com o WebBrain: ações sugeridas para lições, Wikipedia, painéis de LMS e vídeos de aula - Blog do WebBrain
ogTitle: >
  WebBrain para estudantes: explicar, flashcards, quizzes e planos de estudos
ogDescription: >
  Com um clique: explicação simples, flashcards, quizzes, resumos de prazos e notas do LMS, planos de estudos e flashcards de aula — no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora ajuda você a estudar
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L e vídeos de aula agora têm ações de um clique para explicar, flashcards, quiz e plano de estudos. Chrome e Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A terceira fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para estudantes.** Abra uma lição do Khan Academy, um artigo da Wikipedia, uma página do Coursera ou do MIT OpenCourseWare, e o painel lateral oferece **Explique de forma simples**, **Crie flashcards** e **Me testar**. Abra o seu painel do Google Classroom, Canvas, Schoology, D2L ou Blackboard e você recebe **Resumir trabalhos e notas a entregar** e **Montar um plano de estudos**. Assistindo a uma aula gravada? **Flashcards desta aula** transforma a transcrição em um baralho de cartões. Nada disso escreve na sua resposta, envia uma tarefa ou altera uma página — cada ação é somente leitura.
---

## O mesmo padrão, voltado ao aprendizado

As fatias para pesquisadores e programadores mostraram que uma ação sugerida é apenas isto: reconhecer a página pela URL, escolher o que uma pessoa mais quer fazer ali e entregar ao modelo um prompt que nomeia as ferramentas exatas. Para estudantes, as ferramentas são quase sempre as que já vêm na caixa — `read_page` para a lição, `read_pdf` para uma leitura, `read_youtube_transcript` para uma aula — então este vertical não precisa de nenhuma API externa. Isso faz dele a fatia mais barata e de menor risco até agora.

## Lições e artigos

Em páginas de lição do Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant e Udacity, e em artigos da Wikipedia:

- **Explique de forma simples** reensina a ideia em linguagem clara, com uma analogia concreta, define os termos pré-requisitos que a página assume e termina com as duas ou três coisas que valem a pena lembrar.
- **Crie flashcards** produz 10-15 pares de pergunta e resposta, ordenados do básico ao mais difícil, prontos para colar no Anki ou no papel.
- **Me testar** escreve 6-10 questões de recordação e aplicação e coloca o gabarito **abaixo** delas, para que você realmente se teste antes de espiar.

## Seu painel de LMS

No Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace e Blackboard:

- **Resumir trabalhos e notas a entregar** lê as tarefas, datas e notas visíveis e sinaliza o que está atrasado ou em risco.
- **Montar um plano de estudos** transforma esses prazos em um cronograma dia a dia, começando pelo trabalho mais pesado e com nota mais baixa, e pergunta quantas horas por dia você tem antes de fechar o plano.

## Vídeos de aula

Uma aula gravada ganha **Flashcards desta aula**, que puxa a transcrição com `read_youtube_transcript` e a transforma no mesmo baralho de perguntas e respostas — ao lado do já existente *Resumir este vídeo*. Se um vídeo não tem transcrição, ele diz isso em vez de inventar uma.

## Somente leitura, de propósito

Toda ação de estudante roda no modo Ask e nunca envia, clica, digita ou altera uma página — porque a última coisa que você quer é um agente que responde ao quiz *por* você ou aperta Submit em uma tarefa. Ele explica, treina e planeja; quem aprende é você.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.9.0 e posterior. Esta é a fatia de estudantes da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias de pesquisa e de programadores foram lançadas antes dela, e jurídico, finanças, saúde e patentes estão planejados em seguida, no mesmo padrão.
