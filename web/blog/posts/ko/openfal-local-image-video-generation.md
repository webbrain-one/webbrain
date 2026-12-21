---
title: 로컬 이미지·영상 생성을 위한 openfal 소개
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal은 fal 스타일 API를 통해 로컬 하드웨어에서 이미지 및 영상 모델을 제공하며, 요청 큐, Python SDK, 브라우저 Studio를 갖추고 있습니다.
excerpt: >
  Qwen-Image-2.1, Wan 2.2, MiniMax H3를 지원하며 앱이 사용할 수 있는 API와 큐를 갖춘 로컬 추론 서버.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal**은 애플리케이션에 이미지와 영상을 생성하기 위한 로컬 API를 제공합니다. 이 프로젝트는 WebBrain에서 영상 설명을 요청하는 목소리에서 출발했습니다. 그런 요청을 오프라인으로 처리하려면 브라우저 에이전트와 같은 기계에서 미디어 생성을 실행하는 방법이 필요했습니다.

## 프롬프트에서 파일까지

앱은 fal 스타일 HTTP API 또는 Python SDK를 통해 작업을 제출할 수 있습니다. 서버는 큐에 들어간 각 작업에 대해 요청 ID를 반환합니다. 클라이언트는 상태를 폴링하거나 서버가 보내는 이벤트에 구독한 뒤 완성된 이미지나 영상을 가져올 수 있습니다. 브라우저 기반 Studio를 통해 개발자는 동일한 워크플로를 인터랙티브하게 체험할 수 있습니다.

이 API는 Qwen-Image-2.1을 이용한 이미지 생성 및 편집, Wan 2.2를 이용한 영상 생성, MiniMax H3를 이용한 일부 이미지·영상 워크플로를 지원합니다. 서버는 기본적으로 localhost에서 수신합니다. 필요한 모델 파일과 입력이 디스크에 있으면 생성을 오프라인으로 실행할 수 있습니다.

## openfal이 메모리를 사용하는 방법

Strata의 하드웨어 한계 대응 방식에서 일부 영감을 받은 openfal은 추론 중에 모델 블록을 시스템 RAM과 연산 장치 사이에서 이동할 수 있습니다. 이를 통해 한 번에 VRAM을 차지하는 모델 가중치를 줄일 수 있습니다. 메모리 요구 사항은 모델과 구성에 따라 다릅니다.

## RTX 5090 테스트가 측정한 것

공개된 테스트에서 RTX 5090 한 장 기준으로 openfal은 1344 × 768, 8단계 설정에서 워밍업된 Qwen-Image-2.1 Turbo 요청당 평균 **3.98초**를 기록했습니다. 벤치마크는 ComfyUI와 vLLM-Omni를 대상으로 네 가지 워크로드에서 지연 시간과 VRAM 피크를 비교합니다. 가장 빠른 엔진은 워크로드에 따라 달라졌습니다. 보고서에는 엔진 설정 차이와 영상 출력 길이가 기록되어 있습니다. [RTX 5090 벤치마크 보고서](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## openfal 실행하기

- [소스 코드와 설정 가이드](https://github.com/webbrain-one/openfal)
- [프로젝트 웹사이트와 빠른 시작](https://openfal.org/)

openfal은 독립적인 프로젝트입니다. 서버 코드는 MIT 라이선스이며, 모델 가중치는 각 업스트림 라이선스를 유지합니다.

더 작은 GPU에서의 실행을 공유할 때는 GPU 모델, 사용 가능한 VRAM, 체크포인트, 생성 설정을 포함해 주세요.
