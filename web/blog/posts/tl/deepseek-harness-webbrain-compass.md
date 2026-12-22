---
title: >
  Maaari nang magpatakbo ng coding agent ang iyong plano sa Compass
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  Maaaring ihain ng WebBrain Companion ang iyong subscription sa Compass sa mga programa sa iyong kompyuter, kaya ang planong sumasagot ng mga tanong sa iyong browser ay naging modelo rin sa likod ng DeepSeek Harness. Isang subscription, isang browser agent at isang coding agent.
excerpt: >
  Dati, ang subscription sa Compass ay ibig sabihin ay isang katulong sa loob ng browser. Ngayon, ibig sabihin na rin itong modelo para sa coding agent sa iyong makina — iisang plano, iisang lingguhang allowance, dalawang trabaho.
titleTag: >
  Maaari nang magpatakbo ng coding agent ang iyong plano sa Compass - WebBrain Blog
ogTitle: >
  Maaari nang magpatakbo ng coding agent ang iyong plano sa Compass
ogDescription: >
  Inihahain ng Companion ang Compass bilang OpenAI-compatible na modelo sa 127.0.0.1, kaya makakapag-code ang DeepSeek Harness gamit ang planong binabayaran mo na. Gumagana pa rin ang browser integration, at hindi na ito kailangang magbayad para sa pag-iisip.
twitterTitle: >
  Plano sa Compass, kasama na ang coding agent
twitterDescription: >
  Saklaw na ng iisang lingguhang allowance ang iyong browser assistant at ang agent sa iyong makina. Narito ang mga bagay na nagbago nito, at ang mga hindi.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Hanggang ngayon, ang subscription sa Compass ay isang bagay lang ang ibig sabihin: isang katulong sa loob ng iyong browser. Binago ito ng bagong Companion. Sa bayad na plano, maaari na nitong ihain ang Compass sa mga programa sa iyong kompyuter bilang ordinaryong OpenAI-compatible na modelo, ibig sabihin ang planong binabayaran mo ay maaari ring maging modelo sa likod ng coding agent. Parehong allowance, parehong plano, pangalawang trabaho.
---

Iyan ang pinaka-importanteng balita, at dapat itong sabihin nang tuwirang dahil binago nito kung para saan ang subscription. Dati, nakatali sa tab ang Compass: kapaki-pakinabang habang nagba-browse ka, at tahimik sa natitirang araw. Kapag inihain ito sa loopback, ito ang modelo para sa kahit anong pinapatakbuhin mo nang locally — at ang pinakamalinaw na patakbuhin nang locally ay isang coding agent.

## Ano ang talagang nagbago

Palaging tray app ang WebBrain Companion na inilalagay ang mga subscription mo sa isang local address. Mula sa release na ito, maaari na rin nitong gawin ang pareho para sa Compass mismo: buksan ang panel sa bayad na plano, i-on ang **Ihain ang WebBrain Compass sa mga app sa kompyuter na ito**, at lilitaw ang `compass` at `compass-max` sa `http://127.0.0.1:8327/v1` kasama ang lahat ng iba. Default na naka-off ang switch, nakikinig lang ito sa loopback, dapat naka-off pa rin ang network access, at tinanggihan ng serbisyo ang mga libreng plano para sa trapkong ito, kaya feature ito ng bayad na plano at hindi setting na pwedeng i-on ng kahit sino.

Maaari itong gamitin ng kahit anong OpenAI-compatible na client sa makina, hindi lang harness na ito: tinatanggap ng OpenCode, Goose, Kilo Code, Aider at Pi ang parehong base URL at pangalan ng modelo, at nasa [gabay sa mga coding agent](/docs/coding-agents/) ang eksaktong settings para sa bawat isa. Ang DeepSeek Harness ay isa sa mga iyan, at coding agent muna ito: nagpaplano ito, nag-e-edit ng files, nagpapatakbo ng commands at tests.

## Isang plano, dalawang trabaho

| Trabaho | Sino ang gumagawa | Ano ang ginagastos |
| --- | --- | --- |
| Pagsagot ng mga tanong tungkol sa pahina na binabasa mo, pagbabasa ng forms, pagpuno ng mga ito | WebBrain extension, Compass | Lingguhang allowance mo |
| Pagsulat at pagbabago ng code, pagpapatakbo ng suite, pagbabasa ng repo | DeepSeek Harness, iisang plano | Ang iisang lingguhang allowance |

Dati, ang isang coding agent ay nangangahulugan ng ikawang bill: isang API key, isang hiwalay na subscription, o isang local model na kailangan mong sukatin at i-install. Ngayon, ang planong saklaw na ang browser mo ay saklaw na rin ang pang-araw-araw na trabaho sa pag-code, at patuloy na gumagana ang browser assistant habang ginagawa mo ito. Para sa sinumang nagdududa sa bayad na plano, iyan ang argumento: ang iisang pera ay bumibili ng dalawang surface sa halip na isa.

Magandang kasama ang DeepSeek Harness para dito dahil maliit ito at tapat sa kung ano ito. Ang lahat ng nasa loob nito ay plugin, kabilang ang model adapter, kaya ang pagtutok nito sa isang local OpenAI-compatible endpoint ay pagbabago ng settings, hindi fork. At pinapanatili ng session log nito na maaaring imbestigahan ang bawat tool call, na mahalaga kapag ang modelo ay nasa metered na plano.

## Maging tapat sa bahagi ng coding

Totoo ang dalawang bagay nang sabay. Talagang kapaki-pakinabang ito para sa isang araw ng maliliit na pagbabago: mga script, isang bug fix na may test, pagbabasa ng hindi pamilyar na repository, pag-uugnay ng dalawang file, isang refactor na mailalarawan mo sa isang talata. Hindi ito frontier coding model, at hindi nito mamamana ang malaking multi-file na pagbabago gaya ng isang dedikadong subscription sa pag-code. Kung karamihan ng trabaho mo ay mukhang ang ikawang uri, panatilihin ang harness na nakatutok sa mas malakas na modelo at gamitin ang Compass para sa mga bagay na magaling dito.

Hinati rin ang allowance, hindi ito doble. Ang bayad na Compass ay sinusukat kada linggo, at ang coding agent ay muling ipinapadala ang context nito sa bawat turn, kaya ang isang mahabang session ay gumagastos ng iisang palayok na pinagmumulan din ng iyong browsing. Bantayan ang meter sa panel; ang 402 ng extension ay sinasabi ng serbisyo na tapos na ang linggo, hindi lokal na hulaan.

Naglalapat pa rin ang fair use, at isinulat ito laban sa di-pangkalahatang mataas na dami ng automated na paggamit. Hindi ang target ang taong nagtatrabaho kasama ang isang agent sa buong araw; ang target sana ay isang fleet ng mga ito.

## Ang bahagi ng browser ang mas kahanga-hangang trik pa rin

Ang paghain ng Compass bilang modelo ang bagay na bago. Ang mas lumang integration ay pa rin ang hindi pinapansin ng mga tao: isang maliit na plugin, `@webbrain/dsh-local`, ang nagrerehistro ng MCP server ng WebBrain bilang isang local stdio tool set, kaya ang parehong harness ang makakapagmanipula ng browser na naka-sign in ka na.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

I-pair ito nang isang beses sa **Settings → Bridge → DeepSeek Harness** gamit ang key na ini-print ng `npx -y @webbrain/mcp-server@0.1.2 pairing-key`, pagkatapos hilingin sa harness na tawagin ang `mcp__webbrain__webbrain_connection`. Lilitaw ang anim na tools; wala sa mga ito ang hilaw na click, dahil nananatili sa loop ang permission gate ng extension at ang stop button. Pinapatakbo ng WebBrain ang trabaho sa pahina gamit ang Compass, binabasa ng harness ang resulta, at humihinto ang dalawang bahagi sa pagbabayad nang dalawang beses para sa iisang pahina.

## Limang gawi na pinapaluwag ang allowance

1. **Mag-extract nang isang beses, mag-reason sa harness.** Hilingin ang `webbrain_extract` na may schema, pagkatapos ihambing at buuin sa harness. Ang muling pagpapatakbo ng isang browser pass para sa bawat follow-up ang mahal na gawi.
2. **Pangalanan ang tab.** Ipasa ang `tab_id` para ang isang run ay hindi maghanap, humula, at muling basahin ang maling pahina.
3. **Huwag mag-block sa mahahabang trabaho.** Magsimula nang `wait: false`, magpatuloy sa trabaho, i-poll ang `webbrain_status`.
4. **Huminto nang maaga.** Mas mura ang `webbrain_abort` kaysa sa lima pang nalilitong click.
5. **Sagutin mo mismo ang tanong.** Kapag ang isang run ay nagbabalik ng `needs_user_input`, ipasa ito at tumugon nang may `webbrain_respond`; ang pinakamurang token ay isang pangungusap ng tao.

## Ano ang pa rin magaspang

Pratonton para sa developer ang DeepSeek Harness at sinasabi ito sa malalaking titik: pinaputol ng mga release ang compatibility, at tuwirang sinasabi ng sarili nitong safety document na hindi pa ito na-audit. Ang wiring ang nababali pagkatapos ng upgrade, hindi ang modelo — i-pin ang plugin, panatilihin ang approval policy sa `ask`, at muling suriin ang `webbrain_connection` bago mo tiwalaan ang isang scheduled job.

Hawak din ng extension ang eksaktong isang outbound bridge socket: WebBrain Cloud sa `17373`, MCP sa `17374`, LM Studio plugin sa `17375`. Itukoy ito sa harness at katahimikan ang dalawang iba hanggang sa bumalik ka. At ang subscription sa Compass ay nakatali sa isang device id, kaya kung i-reinstall ang extension o lumipat ng makina, muling ididin mo lang ang isang bayad na plano.

## Subukan sa sampung minuto

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Pagkatapos, hilingin sa harness ang isang bagay na kailangan ng parehong bahagi: "basahin ang mga bukas na issue sa aking repo, i-reproduce ang tungkol sa export button, at magsulat ng failing test." Nagpaplano at nagco-code ang harness gamit ang Compass, binabasa ng WebBrain ang pahina gamit ang iisang plano, at walang bahaging nagbabayad ng ikawang bill para gawin ito.

Nasa gabay ang buong setup, ang mga pagpipilian sa modelo, ang mga guardrail, at isang troubleshooting table: [DeepSeek Harness with WebBrain](/docs/deepseek-harness/).

Mga tag: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
