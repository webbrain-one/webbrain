---
title: >
  서비스 업데이트: 업스트림 Novita 장애 이후 WebBrain Compass 복구
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Novita의 인프라 문제로 발생한 WebBrain Compass의 일시적 장애에 대한 간단한 상태 업데이트로, 현재 해결되었습니다.
excerpt: >
  업스트림 Novita의 인프라 문제에 이어 WebBrain Compass에 영향을 주던 간헐적 오류가 해결되었습니다. 서비스가 정상으로 돌아왔습니다.
titleTag: >
  서비스 업데이트: WebBrain Compass 복구 - WebBrain 블로그
ogTitle: >
  서비스 업데이트: WebBrain Compass 복구
ogDescription: >
  인프라 제공업체인 Novita와의 일시적인 장애 이후 WebBrain Compass가 완전히 정상 운영되고 있습니다.
twitterTitle: >
  서비스 업데이트: WebBrain Compass 복구
twitterDescription: >
  업스트림 Novita 오류로 인한 WebBrain Compass의 일시적 연결 문제가 해결되었습니다.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  지난 며칠간 WebBrain Compass에서 연결 오류나 타임아웃을 겪으셨다면, 혼자만이 아니었습니다. 호스팅 추론의 인프라 제공업체인 Novita 측의 업스트림 문제로 Compass 트래픽에 간헐적인 장애가 발생했습니다. 근본적인 원인이 식별되고 해결되어, Compass는 이제 안정적이고 정상적인 운영으로 돌아왔습니다.
---

## 무슨 일이 있었나요

WebBrain Compass는 사용자가 로컬 GPU 하드웨어나 자신의 API 키 없이도 바로 WebBrain을 테스트하고 실행할 수 있도록 설계된 당사의 호스팅 라우팅 서비스입니다. 이 서비스를 뒷받침하는 추론은 Novita의 인프라에서 호스팅됩니다.

이번 주 초, Novita에서 업스트림 플랫폼 오류가 발생해 Compass를 통해 라우팅된 요청에서 산발적인 연결 끊김, 악화된 응답 시간, 추론 실패가 나타났습니다. 완전한 정전은 아니었지만, 여러 세션이 턴 도중에 실패하거나 원격 워커에 연결하지 못했습니다.

## 현재 상태

Novita가 해당 인시던트를 해결했으며, 당사의 텔레메트리는 요청 성공률, 오류 수, 응답 지연이 모두 기준선으로 돌아왔음을 확인합니다. 모든 WebBrain Compass 엔드포인트가 정상입니다.

자체 API 키를 사용하시는 경우(OpenRouter, Anthropic, OpenAI 등 경유) 또는 Ollama, LM Studio, vLLM을 통해 로컬 모델로 WebBrain을 완전히 실행하시는 경우, 구성이 로컬에서 실행되거나 선택한 제공업체에 직접 연결되므로 이 인시던트의 영향을 전혀 받지 않으셨습니다.

이 문제가 해결되는 동안 기다려 주셔서 감사합니다. 남아 있는 문제가 보이시면 [GitHub](https://github.com/webbrain-one/webbrain/issues)에 알려주시거나 Discord로 연락해 주세요.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
