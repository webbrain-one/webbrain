---
title: >
  WebMCP: Mga Website Bilang mga Tool para sa mga AI Agent, at Bakit Kami Nahinahamog
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  Pinapayagan ng WebMCP ang mga website na mag-expose ng mga istrukturadong tool sa mga AI agent. Isang usapan sa team ng Gemini-in-Chrome ng Google ang tulak namin patungo sa integrasyon, at wala kaming mas nahinahamog pa.
excerpt: >
  Isang bagong pamantayan ng browser ang nagbibigay-daan sa mga website na ibigay sa mga AI agent ang menu ng mga aksyon sa halip na pilitin silang kumurap sa mga screenshot. Isang issue sa GitHub ang nag-udyok ng usapang maaaring baguhin ang paraan ng pakikipag-ugnayan ng WebBrain sa web.
titleTag: >
  WebMCP: Mga Website Bilang mga Tool para sa mga AI Agent - WebBrain Blog
ogTitle: >
  WebMCP: Mga Website Bilang mga Tool para sa mga AI Agent, at Bakit Kami Nahinahamog
ogDescription: >
  Pinapayagan ng WebMCP ang mga website na mag-expose ng mga istrukturadong tool sa mga AI agent. Isang usapan sa team ng Gemini-in-Chrome ng Google ang tulak namin patungo sa integrasyon.
twitterTitle: >
  WebMCP + WebBrain: Nahinahamog sa Agentic Web
twitterDescription: >
  Pinapayagan ng WebMCP ang mga website na mag-expose ng mga istrukturadong tool sa mga AI agent. Isang usapan sa GitHub sa team ng Gemini-in-Chrome ng Google ang nagpapaisa sa amin kung paano nakikipag-ugnayan ang WebBrain sa web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Sa kasalukuyan, kung titingnan mo ang isang AI agent na nakikipag-ugnayan sa isang website, makikita mo ang isang kabagakan: isang model na bilyun-bilyong parameter ang kumurap sa mga screenshot, humuhula kung aling asul na parihaba ang submit button, nagsasaka ng mga DOM element, at umaasa na walang gumalaw mula noong huling refresh. Gumagana ito, sa paraang bangungot. Ngunit katumbas ito ng pagdikta ng sulat sa pamamagitan ng paglalarawan ng hugis ng bawat letra sa isang kaligraper.

May mas magandang paraan, at dumarating ito sa browser.

## Ano ang WebMCP?

Ang [WebMCP](https://github.com/webmachinelearning/webmcp) ay isang ipinapahayag na pamantayan ng web — kinasulat nang sabay ng mga inhinyero sa Google at Microsoft, nilaga sa pamamagitan ng W3C's Web Machine Learning Community Group — na pinapayagan ang mga website na mag-expose ng mga istrukturadong "tool" direkta sa mga AI agent na tumatakbo sa browser.

Sa halip na ang agent ang mag-reverse-engineer ng UI ng pahina para malaman kung paano maghanap, mag-filter, mag-book, o magbili, ang pahina mismo ang nagde-deklara ng kayang gawin nito: narito ang mga tool, narito ang mga input, narito ang mga output. Binabasa ng agent ang menu at tumatawag ng mga function. Walang screenshot. Walang hula-hula. Walang madaling masirang CSS selector na nababasag tuwing may bagong disenyo ang site.

Malinis ang API surface. Nagrerehistro ang pahina ng mga tool sa pamamagitan ng `document.modelContext.registerTool()` — mga function ng JavaScript na may pangalan, paglalarawan, at mga depinisyon ng input na JSON Schema. Natutuklasan ito ng agent, initugma ang intensyon ng user sa tamang tool, at ginagamit ito. Ang browser ang namamagitan sa buong proseso.

## Ang origin trial

Ipinagpalabas ang WebMCP sa Chrome 146 Canary noong unang bahagi ng 2026, at sa Hunyo 2026 ay may bukas na [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) ang Chrome 149. Ang espipikasyon ay Draft pa rin ng Community Group — wala pang sa pormal na standard track ng W3C — ngunit malinaw ang direksyon. May eksperimental na suporta ang Angular. Sinusuportahan ito ng Cloudflare Browser Run. Gumagalaw ang ekosistema.

Ipinapakita ng mga maagang benchmark ang humigit-kumulang 67% na pagbaba ng computational overhead kumpara sa interaksyon ng agent na batay sa screenshot. Bumababa nang malaki ang paggamit ng token — ayon sa ilang estimate, 89% na mas mahusay kaysa sa mga approach na batay sa pixel. Hindi ito marginal na pagbuti. Ito ang pagkakaiba sa pagitan ng isang local model na talagang makakatulong at isang nalulunod sa context bago pa man pindutin ang isang pindutan.

## Bakit ito mahalaga para sa WebBrain

Binabasa ng WebBrain ang DOM at ang accessibility tree. Hindi ito kumukuha ng screenshot. Nasa mas magandang posisyon na kami kaysa sa mga agent na batay sa pixel, ngunit nakakaharap pa rin kami sa isang pundamental na problema: ang pahina ay dinisenyo para sa matang-tao, hindi para sa isang language model na sinusubukang malaman kung aling element ang kausapin.

Binabago ng WebMCP ang ekwasyon. Kung ie-expose ng pahina ang mga kakayahan nito bilang mga istrukturadong tool, hindi kailangan ng aming planner model na i-interpret ang malabong mga estado ng UI para kumilos — kailangan lang nitong piliin ang tamang tool at punan ang mga parameter. Mas mabilis, mas mura, mas maaasahan, at mas ligtas ito, dahil gumagana ang agent sa loob ng isang depinidong surface sa halip na malayang umikot sa bawat element ng pahina.

## Ang usapang nagpasimula nito

Noong Hulyo 8, binuksan ni [Dominic Farolino](https://github.com/domfarolino) — isa sa mga puwersang nagmamabaga sa WebMCP at sa team ng Gemini-in-Chrome — ang [issue #305](https://github.com/webbrain-one/webbrain/issues/305) sa aming repo. Simple ang panukala: maaaring hanapin ng WebBrain ang mga tool ng WebMCP sa pamamagitan ng Chrome DevTools Protocol at i-load ang mga ito sa context ng model, na nagbibigay sa agent ng istrukturadong tanawin ng magagawa ng pahina bago pa man ito subukang kumilos.

Ito ang eksaktong uri ng usapang mahilig kami. Isang panlabas na team na may malalim na karanasan sa browser platform, na tinitingnan ang WebBrain at nagtatanong: paano natin magagawa ito nang mas maayos? Maaaring tuwirang magawa ang integrasyon — tuklasin ang mga tool sa pamamagitan ng CDP, ihain sa planner, hayaang pumili ang model — ngunit malalim ang kahulugan. Ibig sabihin, maaaring gumana ang WebBrain sa dalawang antas: ang pangkalahatang fallback ng pagbabasa ng DOM kapag wala nang ibang available, at ang mabilis na daan ng paggamit ng mga idineklarang tool kapag iniaalok ng pahina ang mga ito.

Nahinahamog kami dito. Talagang tunay.

## Isang paanyaya

Ito ang nangyayari kapag nagbanggaan ang mga tao mula sa iba't ibang sulok ng ekosistema. Nagtatayo si Dominic ng browser-native AI sa Google. Nagtatayo kami ng mga local-first browser agent. Ang WebMCP ang tulay sa pagitan ng dalawa, at ang katotohanang may nakipag-ugnayan sa amin mula sa mundong iyon ay nagsasabi sa amin na pareho kaming naglulutas ng problemang ito mula sa magkaibang anggulo.

Gusto namin ng mas maraming ganitong banggaan.

Kung nagtatrabaho ka sa anumang kalapit ng mga browser agent — maging browser extension man, local model, accessibility tool, MCP server, o produkto na umaasa sa web automation — lapit at kausapin kami. Magbukas ng issue. Magsimula ng talakayan. Ibahagi ang mga "faydali" mong ideya: ang kapaki-pakinabang, ang kakaiba, ang mga hindi mo mapigilang isipin.

Hindi kusang magtatayo ang agentic web. Ngunit baka ito magtatayo kung sapat na maraming tao na may iba't ibang piraso ng palayok ang magsisimulang magpalitan ng mga tala.

[Sumali sa usapan sa GitHub](https://github.com/webbrain-one/webbrain/issues/305) — at dalhin ang pinakakahibog na ideya mo.
