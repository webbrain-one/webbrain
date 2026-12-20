---
title: O que há de novo na 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Conheça seis mudanças no WebBrain 53.0.0 para Chrome e Firefox, de conferir uma citação em uma página a marcar capturas de tela e reutilizar prompts.
excerpt: Compare as telas antigas e novas de ações na página, tradução, navegação em PDF, marcação de capturas de tela, prompts salvos e downloads de vídeo.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Conheça seis mudanças no WebBrain para Chrome e Firefox. Selecione uma captura de tela para ver as duas versões lado a lado.
---

<section id="extension" class="grid" aria-label="Extension changes">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Ações na página</h2>
      <p class="origin">Painel lateral · Ao lado do Histórico</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Barra de ferramentas do chat com Histórico e Novo chat" loading="lazy">
      <figcaption>As sugestões da página desapareciam assim que uma conversa começava.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Menu de ações na página aberto acima do chat">
      <figcaption><h3>Abrir o menu</h3><p>Clique no ícone da página ao lado do Histórico para voltar às ferramentas desta página sem sair do chat.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Mostrar na página abaixo de uma resposta com citação" loading="lazy">
      <figcaption><h3>Encontrar uma citação</h3><p>Escolha Mostrar na página abaixo de uma resposta para encontrar a redação exata no documento original.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Uma frase correspondente e o botão Verificar estas afirmações" loading="lazy">
      <figcaption><h3>Verificar uma afirmação</h3><p>Selecione uma passagem correspondente para lê-la no contexto. Use Verificar estas afirmações para perguntar sobre as evidências por trás de uma resposta.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Duas passagens salvas selecionadas para comparação" loading="lazy">
      <figcaption><h3>Comparar passagens</h3><p>Salve uma passagem de cada site. Em Seleções salvas, escolha de duas a seis e pergunte o que difere. Apenas os trechos escolhidos e seus detalhes de origem entram na comparação.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Primeira parada em um tour guiado por uma página" loading="lazy">
      <figcaption><h3>Ler por seções</h3><p>Escolha Conduza-me por esta página para navegar entre títulos ou páginas de PDF. Pause em qualquer seção para perguntar sobre ela.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Prévia com o endereço de destino e o texto próximo" loading="lazy">
      <figcaption><h3>Pré-visualizar um link</h3><p>Veja para onde um link leva e leia o texto ao redor dele antes de decidir se vai segui-lo.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Área selecionada de um gráfico de tráfego pronta para revisão" loading="lazy">
      <figcaption><h3>Explicar uma área</h3><p>Desenhe uma caixa ao redor de um gráfico ou diagrama. Revise o recorte no seu rascunho antes de enviá-lo a um modelo com capacidade de imagem.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Menu de seleção anterior sem Copiar e salvar" loading="lazy">
      <figcaption>O menu de seleção oferecia perguntas e reformulações. Guardar uma citação com a fonte exigia uma etapa separada.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Menu Copiar e salvar para uma passagem selecionada" loading="lazy">
      <figcaption><h3>Copiar com a fonte</h3><p>Selecione o texto e abra Mais → Copiar e salvar. Mantenha a citação com a fonte, copie em Markdown ou salve neste dispositivo.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Tradução e escrita</h2>
      <p class="origin">Selecione o texto · Traduzir ou Rever texto</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Cartão de tradução anterior mostrando um resultado" loading="lazy">
      <figcaption>O cartão mostrava uma tradução e um campo para perguntas de acompanhamento.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Duas traduções para inglês com notas de uso">
      <figcaption><h3>Alternativas</h3><p>“Atmosphere” ou “mood”: qual combina melhor? Escolha Alternativas para ver traduções diferentes e quando usar cada uma.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Tradução padrão com um menu Estilo" loading="lazy">
      <figcaption><h3>Tradução padrão</h3><p>Escolha um idioma e um estilo e copie o resultado. Volte a um estilo que você já experimentou neste cartão para ver a resposta dele novamente.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Visão de dicionário com definição e frase de exemplo" loading="lazy">
      <figcaption><h3>Dicionário</h3><p>Para uma palavra ou expressão de até 120 caracteres, escolha Dicionário para pedir ao seu modelo uma definição e um exemplo.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Cartão de revisão original com uma única reformulação" loading="lazy">
      <figcaption>Rever texto sugeria uma correção sem escolha de estilos de escrita.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Reformulação mais curta de uma frase sobre parques" loading="lazy">
      <figcaption><h3>Revisar um rascunho</h3><p>Deixe uma frase mais clara, mais curta, mais formal ou mais amigável. Nos campos de texto compatíveis, seu rascunho original fica no lugar enquanto você avalia a sugestão.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Early preview">
    <div class="row">
      <h2 id="sources-title">Fontes e PDFs</h2>
      <p class="origin">Links salvos · Referências · Visualizador de PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Prévia anterior da lista de links sem caixas de seleção" loading="lazy">
      <figcaption>A prévia inicial permitia buscar links e examinar um destino por vez.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Três links públicos selecionados em uma lista">
      <figcaption><h3>Salvar vários links</h3><p>Selecione vários links de uma vez em Pré-visualizar um link. Mantenha até 100 links públicos neste dispositivo e copie sua lista de leitura em Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Prévia anterior com uma seleção salva" loading="lazy">
      <figcaption>As passagens salvas incluíam um link de origem. Não havia como copiar as referências juntas.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Formatos de referência e opções de citação no texto" loading="lazy">
      <figcaption><h3>Citar uma passagem</h3><p>Copie referências como APA, MLA, BibTeX ou Markdown. Você também pode criar um rascunho de citação no texto. Confira nomes, datas e números de página antes de citar.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Uma figura no visualizador de PDF anterior" loading="lazy">
      <figcaption>Depois de seguir uma referência, era preciso encontrar o caminho de volta à página que você estava lendo.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Voltar à página 1 abaixo de uma figura na página 3" loading="lazy">
      <figcaption><h3>Voltar à sua página</h3><p>Siga uma figura ou citação e escolha Voltar à página. Em PDFs de texto com até 100 páginas, o WebBrain também encontra referências numeradas únicas e rótulos de figuras ou tabelas em inglês.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Marcação de capturas de tela</h2>
      <p class="origin">Prévia da captura de tela · Marcar</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Botão Salvar como abaixo de uma captura de tela" loading="lazy">
      <figcaption>Era possível salvar o PNG original e abri-lo em outro app para marcá-lo.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Total destacado, seta e endereço coberto em um gráfico">
      <figcaption><h3>Marcar uma cópia</h3><p>Aponte para um pico, destaque um número ou cubra um detalhe. Salvar cópia PNG exporta suas edições. O original e qualquer imagem já anexada ao chat permanecem inalterados.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Marcar ao lado de Salvar como na prévia" loading="lazy">
      <figcaption><h3>Abrir o editor</h3><p>Execute /screenshot e escolha Marcar ao lado de Salvar como. Você pode desenhar com as setas e desfazer com Ctrl+Z ou Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Prompts salvos</h2>
      <p class="origin">Caixa de mensagens · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Sugestões de comando anteriores para /pr" loading="lazy">
      <figcaption>Digitar /pr oferecia comandos existentes como progress e print. Você precisava colar manualmente um prompt recorrente.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Prompts salvos para relatório semanal e anotações de reunião">
      <figcaption><h3>Biblioteca de prompts</h3><p>Salve até 50 prompts neste dispositivo. Busque por nome ou por uma frase do prompt e insira um no seu rascunho.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Sugestões de comando incluindo /prompts" loading="lazy">
      <figcaption><h3>Encontrar um prompt</h3><p>Digite /prompts para abrir a biblioteca ou adicione um termo de busca, como /prompts weekly, para filtrar os resultados.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Edição das instruções de um relatório semanal de tráfego" loading="lazy">
      <figcaption><h3>Editar instruções</h3><p>Dê um nome ao prompt e salve as instruções que você quer reutilizar. Você pode editá-lo ou excluí-lo depois.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Prompt de relatório semanal na caixa de mensagens" loading="lazy">
      <figcaption><h3>Revisar antes de enviar</h3><p>Escolha Inserir para colocar o texto na caixa de mensagens. Ajuste as datas ou adicione uma pergunta sobre a página atual e envie você mesmo.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Downloads de vídeo</h2>
      <p class="origin">Páginas de vídeo públicas · Opções de download</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Sugestão de download sem menu" loading="lazy">
      <figcaption>A sugestão de download oferecia o arquivo padrão em um clique.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Opções de download de um vídeo público">
      <figcaption><h3>Qualidade e áudio</h3><p>Escolha no máximo 360p ou 720p, ou peça apenas o áudio. Experimente o menu nesta prévia. Ele não iniciará um download.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Seta ao lado da sugestão de download comum" loading="lazy">
      <figcaption><h3>Manter o padrão</h3><p>O botão principal ainda solicita o arquivo padrão. Em posts públicos compatíveis, a seta aparece quando o serviço de download integrado está disponível.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Uma mudança no compartilhamento</h2>
  <p>O Ajude a melhorar o WebBrain está desativado por padrão. Você pode optar por participar durante a configuração ou em Configurações → Avançado. Se optar por participar, capturas de tela elegíveis são armazenadas sem ocultação. O WebBrain ignora capturas quando detecta campos sensíveis ou conversas privadas. <a href="/privacy">Leia a política de privacidade</a>.</p>
  <p class="origin">Estas capturas de tela do Chrome usam dados de exemplo e respostas de modelo ilustrativas. As telas anteriores de Fontes e PDFs vêm de uma prévia de desenvolvimento. O menu de vídeo é interativo aqui, mas não baixará um arquivo.</p>
</section>
