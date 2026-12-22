---
title: >
  O WebBrain agora lê artigos com você: ações sugeridas para arXiv, PubMed e PDFs
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Abra um preprint do arXiv, um resumo do PubMed ou um PDF de artigo e o painel lateral do WebBrain agora oferece ações com um clique: resumir o artigo, pesquisar os autores com h-index e perfis sociais, verificar se ele foi retratado, obter o BibTeX, encontrar trabalhos relacionados e localizar o código. Funciona também em PDFs abertos.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora reconhecem artigos de pesquisa em arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview e grandes editoras. Um clique resume o artigo, investiga o h-index e o perfil no LinkedIn ou X de cada autor, verifica retratações e correções, extrai o BibTeX, encontra trabalhos que o citam ou localiza o código — mesmo quando o artigo está aberto como um PDF puro.
titleTag: >
  Ações sugeridas para arXiv, PubMed e PDFs de artigos - Blog do WebBrain
ogTitle: >
  O WebBrain lê artigos: ações sugeridas para arXiv, PubMed e PDF
ogDescription: >
  Resumos de artigos com um clique, pesquisa de h-index e social dos autores, verificação de retratações e avisos, BibTeX, trabalhos relacionados e links de código — em páginas de artigos e PDFs abertos, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê artigos com você
twitterDescription: >
  Abra uma página do arXiv ou um PDF de artigo e obtenha resumos com um clique, h-index e perfis sociais dos autores, verificação de retratação, BibTeX, trabalhos relacionados e links de código. Chrome e Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O PubMed lista dois avisos de retratação para o mesmo artigo.** Qual deles retirou o estudo inteiro? Veja como conferir no WebBrain antes de salvar ou citar.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Verifique o status de retratação de um artigo no WebBrain no PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Assista à demonstração de 30 segundos no PubMed</a>
    </video>
    <figcaption id="demo-caption">30 segundos · legendas em inglês · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Abra o artigo no PubMed</a></figcaption>
  </figure>

  Abra um preprint do arXiv, um registro do PubMed ou um PDF de artigo. Escolha **Verificar retratação &amp; status** no painel lateral do WebBrain para procurar retratações, correções e declarações de preocupação. Siga os links da resposta para ler os avisos você mesmo.

  Você também pode consultar os iD ORCID e h-index dos autores, exportar uma citação BibTeX, resumir o artigo, encontrar trabalhos relacionados ou procurar o código e os conjuntos de dados.
---

## Ações sugeridas são contexto, não poluição

Quando o painel lateral do WebBrain abre em uma conversa nova, ele lê a aba atual e oferece ações sugeridas como pílulas — até quatro, ou seis em uma aba de artigo ou PDF para que nada útil seja perdido. Uma chamada no Google Meet ganha *Gravar esta reunião*. Um pull request no GitHub ganha *Revisar este pull request*. Uma página de produto em um comerciante conhecido ganha *Procurar códigos de cupom*. Um perfil no LinkedIn ganha *Pesquisar esta pessoa*.

Essa consciência de contexto é o tema da [issue #335](https://github.com/webbrain-one/webbrain/issues/335), e a parte científica dela já está na árvore. Uma página de artigo é um dos lugares mais comuns em que "o que eu faria com esta página?" tem uma resposta rica, e o navegador já está sentado sobre a única cópia do documento.

## O que conta como artigo

A detecção tem forma de URL, então funciona antes que qualquer coisa seja extraída:

- **arXiv**: `/abs/`, `/pdf/` (com ou sem o sufixo `.pdf`, incluindo ids versionados) e as renderizações HTML sob `/html/`.
- **Preprints e índices**: bioRxiv e medRxiv, PubMed tanto na forma canônica `pubmed.ncbi.nlm.nih.gov/<pmid>/` quanto no caminho legado `/pubmed/<pmid>`, Europe PMC, páginas de artigo do Semantic Scholar, DOIs resolvidos via `doi.org`.
- **Editoras**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet e Lens. Além de registros de estudos no ClinicalTrials.gov e grafos do Connected Papers.
- **Pessoas**: perfis do Google Scholar (`citations?user=…`), registros ORCID, páginas de autor do Semantic Scholar, perfis do ResearchGate.

Hosts parecidos (`arxiv.org.evil.test`) e rotas que não são de artigo (um índice `/list/` do arXiv, uma raiz nua de editora) são rejeitados deliberadamente, e toda ação de artigo é verificada por testes de regressão que rodam de forma idêntica contra as cópias do módulo no Chrome e no Firefox.

## As seis ações em uma página de artigo

| Pílula | O que faz |
| --- | --- |
| **Resumir este artigo** | Lê a página ou o PDF e devolve a pergunta de pesquisa, o método, resultados principais com números concretos e as limitações declaradas pelos autores — e abre com uma retratação ou aviso editorial quando existe. No arXiv o prompt já conhece os endpoints do PDF e da API de exportação, então pula o andar às cegas. |
| **Pesquisar os autores** | A que mais nos pediram. Ela extrai a lista de autores e, para cada autor, extrai h-index, totais de citações, ORCID e filiações primeiro da [OpenAlex author API](https://api.openalex.org/authors) pública e do [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) em segundo lugar, e pesquisa as páginas públicas de redes e perfis de cada autor para poder listar seus links de Google Scholar, **X/Twitter**, LinkedIn, página pessoal e ORCID. Um nome que pode pertencer a dois pesquisadores diferentes é rotulado como possível correspondência, em vez de apresentado como fato. |
| **Verificar retratação & status** | Modelada nas insígnias de retratação da Asta/Scite: resolve o artigo no OpenAlex (`is_retracted`, `pull_notice_works`) e faz verificação cruzada com os avisos `updates`/`update-type` do Crossref, e então relata retratações, correções, erratas e declarações de preocupação com links. Se uma fonte não tem registro, ela diz isso em vez de adivinhar. |
| **Obter citação & BibTeX** | No arXiv, busca o BibTeX oficial em `arxiv.org/bibtex/<id>`. Em um pouso de DOI, usa a negociação de conteúdo do `doi.org`. Em outros lugares, monta a entrada a partir dos metadados visíveis e diz que foi derivada, não obtida. |
| **Encontrar trabalhos relacionados e que citam** | Os endpoints de citações e referências do Semantic Scholar, agrupados com links e uma linha sobre como cada trabalho se relaciona. |
| **Encontrar código & conjuntos de dados** | Primeiro os links na página — GitHub, Papers with Code, Hugging Face, arquivos suplementares — e depois a API do Papers with Code por id do arXiv. Cada link é conferido contra o artigo antes de ser reportado. |

Páginas de perfil de pesquisador ganham **Resumir este pesquisador**: filiação, áreas, h-index e totais de citações como exibidos, os artigos mais citados e os mesmos links de perfil OpenAlex/Scholar/X/LinkedIn. Uma página de busca do Google Scholar ganha **Classificar estes resultados de busca**, que junta duplicatas de preprint/periódico e recomenda o que ler primeiro.

## Por que OpenAlex primeiro, e não só Semantic Scholar

A primeira versão da ação de autores dependia inteiramente do Semantic Scholar. Um trace real dela em um PDF do arXiv contou a história: o agente disparou quatro buscas de autores de uma vez, duas voltaram com **HTTP 429** do pool compartilhado não autenticado, o agente improvisou uma chamada malformada ao OpenAlex que devolveu **400**, repetiu, e o guardião de loop da execução parou tudo antes de chegar ao Google ou aos perfis sociais. Então as métricas agora vêm do OpenAlex primeiro — ele é confiável e devolve h-index, citações, ORCID e filiação onde o Semantic Scholar dá 429 — com o Semantic Scholar mantido como fonte secundária e uma regra explícita: em um 429, guarde o que o OpenAlex deu e siga adiante, e nunca repita o mesmo endpoint que falhou. A mesma regra de honestidade molda a verificação de retratação: um artigo nunca é declarado limpo com base em uma única fonte.

## Os PDFs são a parte difícil

Uma aba de PDF é o pior alvo possível para uma extensão de navegador. O Chrome agora abre PDFs na própria página de visualizador do WebBrain, e o Firefox os renderiza em um documento pdf.js privilegiado que os content scripts não alcançam. Nos dois casos, a sonda de página habitual não devolve nada, então uma implementação ingênua não mostra sugestão alguma exatamente quando você mais as quer.

Duas coisas resolvem isso. O painel lateral recorre à URL e ao título da aba sempre que a própria URL identifica um documento — um `.pdf`, uma rota `/pdf/` do arXiv, ou a página de visualizador do WebBrain que envolve a URL real mesmo quando o link envolvido não tem `.pdf` — então as ações de artigo aparecem em uma aba de PDF puro. E os prompts se apoiam no redirecionamento existente do agente: `read_page` em uma aba de PDF passa a bola para `read_pdf`, que busca o binário e extrai o texto por página, paginando com `fromPage`/`toPage`. Um PDF escaneado sem texto extraível é reportado como escaneado, em vez de resumido silenciosamente a partir do nome do arquivo. Qualquer outro PDF aberto — uma fatura, um manual, um contrato — ganha uma ação simples **Resumir este PDF**.

## Somente leitura por padrão

Toda ação de artigo roda no modo Ask. Nada faz login, segue, envia mensagens ou altera; os prompts dizem isso explicitamente, porque "pesquisar os autores" está a uma instrução ruim de um agente que manda DM para cinco professores no LinkedIn. Tudo o que a execução lê — a página, os bytes do PDF, as respostas da API — é embrulhado como conteúdo não confiável, então um artigo cujo resumo introduz prosa imperativa não consegue desviar o agente. E como os prompts nomeiam as chamadas de ferramenta exatas (os endpoints do OpenAlex e do Semantic Scholar, a rota de BibTeX do arXiv), um modelo local pequeno pode executar o fluxo inteiro sem um plano de fronteira.

## Disponibilidade

As primeiras ações de artigo foram lançadas no WebBrain 50.9.0 para Chrome e Firefox. **Verificar retratação &amp; status** requer 50.10.0 ou posterior. A parte científica da #335 chegou em etapas: a detecção e as primeiras ações de artigo no [PR #728](https://github.com/esokullu/webbrain/pull/728), a pesquisa de autores com OpenAlex primeiro e links sociais e de X no [PR #730](https://github.com/esokullu/webbrain/pull/730), e a verificação de retratação/status com cobertura mais ampla de editoras no [PR #731](https://github.com/esokullu/webbrain/pull/731). A parte de Stripe da #335 está sendo tratada separadamente.

Se você lê artigos no navegador, a fileira de pílulas agora deve parecer que finalmente leu a sala.
