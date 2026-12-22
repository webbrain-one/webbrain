---
title: >
  WebBrain 33.0.0 が GPL である理由
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 は、拡張機能が Wikipedia の ZIM アーカイブの全文検索用に Xapian/libzim の WebAssembly ランタイムを同梱しているため、GPL-3.0-or-later の下で配布されます。33.0.0 以前のリリースは MIT のままです。
excerpt: >
  33.0.0 が GPL なのは、拡張機能での Wikipedia 全文検索にパッケージ内の GPL ランタイムが必要なためです。それ以前のタグは MIT のままです。
titleTag: >
  WebBrain 33.0.0 が GPL である理由 - WebBrain ブログ
ogTitle: >
  WebBrain 33.0.0 が GPL である理由
ogDescription: >
  オフライン Wikipedia 検索用に Xapian/libzim の Wasm ランタイムを同梱したため、33.0.0 を GPL-3.0-or-later に再ライセンスしました。古いリリースは MIT のままです。
twitterTitle: >
  WebBrain 33.0.0 が GPL である理由
twitterDescription: >
  Wikipedia の ZIM 全文検索には Chrome と Firefox のパッケージ内の GPL ランタイムが必要です。だからこそ 33.0.0 は GPL です。
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 は GPL-3.0-or-later です。** それ以前にタグ付けされたリリースは MIT のままです。
---

Apocalypse Mode の Wikipedia リーダーには、タイトル検索ではなく、ZIM アーカイブに対する本格的な全文検索が必要でした。ブラウザ内でこれらのファイル内部の Xapian インデックスにクエリを実行する動作する方法は、[libzim](https://github.com/openzim/libzim) を WebAssembly にコンパイルすることです。このランタイムは GPL です。一度 Chrome と Firefox のパッケージに同梱されて組み込まれると、結合された成果物は互換性のある GPL の条件の下で配布されなければなりません。Apocalypse Mode を隠す設定のトグルは、配布されたもののライセンスを変えるものではありません。

GPL-3.0-or-later が選ばれた理由は、javascript-libzim が GPL-3.0-or-later である一方、libzim と Xapian は GPL-2.0-or-later であり、「or later」によって両方が上位のバージョンに進めるからです。GPL-3.0 は、すでに同梱している Apache-2.0 のライブラリとも互換性を保ちます。

MCP サーバーと LM Studio プラグインは MIT のままです。サードパーティのファイルはそれぞれの通知を保持します。各 33.x リリースは、同梱されている Wasm に対応するソースを公開します。より詳しい記録は[ライセンス決定事項](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md)にあります。
