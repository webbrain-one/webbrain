---
title: >
  サービス更新：上流 Novita の障害収束後、WebBrain Compass を復旧
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Novita のインフラ障害により発生した WebBrain Compass の一時的な混乱に関する短いステータス更新。現在は解決済みです。
excerpt: >
  上流の Novita のインフラ障害に続いて WebBrain Compass を襲っていた間欠的なエラーが解消されました。サービスは正常に戻りました。
titleTag: >
  サービス更新：WebBrain Compass 復旧 - WebBrain ブログ
ogTitle: >
  サービス更新：WebBrain Compass 復旧
ogDescription: >
  インフラプロバイダーである Novita との一時的な障害の後、WebBrain Compass は完全に正常稼働しています。
twitterTitle: >
  サービス更新：WebBrain Compass 復旧
twitterDescription: >
  上流 Novita のエラーによる WebBrain Compass の一時的な接続問題は解消されました。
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
  ここ数日、WebBrain Compass で接続エラーやタイムアウトに遭遇していたなら、あなた一人ではありません。ホスト型推論のインフラプロバイダーである Novita 側の上流障害により、Compass のトラフィックに間欠的な混乱が生じていました。根本的な問題は特定され解消され、Compass は安定した通常運用に戻っています。
---

## 何が起きたか

WebBrain Compass は、ユーザーがローカルの GPU ハードウェアや自身の API キーを必要とせずに、そのまま WebBrain をテスト・実行できるよう設計された、当社のホスト型ルーティングサービスです。このサービスを支える推論は Novita のインフラ上でホストされています。

今週前半、Novita で上流プラットフォームのエラーが発生し、Compass 経由でルーティングされたリクエストにおいて、散発的な接続断、悪化した応答時間、推論の失敗が生じました。完全な停止ではありませんでしたが、複数のセッションがターン途中で失敗したり、リモートワーカーに接続できなかったりしました。

## 現在の状況

Novita はインシデントを解決し、当社のテレメトリは、リクエスト成功率、エラー数、応答遅延がいずれもベースラインに戻ったことを確認しています。すべての WebBrain Compass エンドポイントは正常です。

ご自身の API キーをお持ちの場合（OpenRouter、Anthropic、OpenAI など経由）や、Ollama、LM Studio、vLLM を通じてローカルモデルで WebBrain を完全に実行している場合、その構成はローカルで動作するか選択したプロバイダーに直接接続するため、このインシデントの影響は一切ありません。

この問題が解決するまでご辛抱いただきありがとうございました。まだ残っている問題に気づかれた場合は、[GitHub](https://github.com/webbrain-one/webbrain/issues) でお知らせいただくか、Discord までご連絡ください。

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status
