---
title: 53.0.0 新功能
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: 了解 WebBrain 53.0.0（Chrome 和 Firefox 版）中的六项变化——从核对页面上的引文，到标注截图和复用提示词。
excerpt: 对比页面操作、翻译、PDF 导航、截图标注、已保存提示词和视频下载的旧版与新版界面。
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
lede: 探索 WebBrain（Chrome 和 Firefox 版）中的六项变化。选择一张截图，即可并排查看两个版本。
---

<section id="extension" class="grid" aria-label="扩展程序变更">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">页面操作</h2>
      <p class="origin">侧边栏 · 历史记录旁边</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="含历史记录和新建聊天的聊天工具栏" loading="lazy">
      <figcaption>一旦开始对话，页面建议就会消失。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="聊天上方打开的页面操作菜单">
      <figcaption><h3>打开菜单</h3><p>点击历史记录旁边的页面图标，无需离开聊天即可回到当前页面的工具。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="引用式回答下方的在页面上显示" loading="lazy">
      <figcaption><h3>查找引文</h3><p>在回答下方选择"在页面上显示"，在原始文档中找到确切的表述。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="匹配的句子和核实这些说法按钮" loading="lazy">
      <figcaption><h3>核实说法</h3><p>选中一段匹配的内容，结合上下文阅读。使用"核实这些说法"来询问答案背后的证据。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="为对比而选中的两段已保存内容" loading="lazy">
      <figcaption><h3>对比段落</h3><p>从每个网站各保存一段内容。在"已保存的选段"中选择两到六段，询问差异所在。对比时只会使用所选摘录及其来源信息。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="页面导览的第一站" loading="lazy">
      <figcaption><h3>分段阅读</h3><p>选择"带我浏览此页面"，在标题或 PDF 页面之间移动。可在任意一节暂停并就此提问。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="显示目标地址和周围文本的预览" loading="lazy">
      <figcaption><h3>预览链接</h3><p>在决定是否打开之前，先查看链接指向何处并阅读其周围的文本。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="已准备好供查看的交通流量图选定区域" loading="lazy">
      <figcaption><h3>解释区域</h3><p>在图表或示意图周围画一个框。发送给支持图像的模型之前，先在草稿中查看裁剪结果。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="没有复制和保存的旧选区菜单" loading="lazy">
      <figcaption>旧的选区菜单只提供提问和改写。把引文连同来源一起保存需要额外一步。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="所选段落的复制和保存菜单" loading="lazy">
      <figcaption><h3>连同来源复制</h3><p>选中文本，打开"更多 → 复制并保存"。保留引文及其来源、复制为 Markdown，或在本设备保存。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">翻译与写作</h2>
      <p class="origin">选中文本 · 翻译或校对</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="只显示一个结果的旧翻译卡片" loading="lazy">
      <figcaption>卡片只显示一个译文和一个追问输入框。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="带用法说明的两个英文译文">
      <figcaption><h3>备选译法</h3><p>"atmosphere" 还是 "mood" 更合适？选择"备选译法"，查看不同译文及各自的适用场景。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="带风格菜单的标准翻译" loading="lazy">
      <figcaption><h3>标准翻译</h3><p>选择语言和风格，然后复制结果。切换回此卡片中已尝试过的风格，即可再次查看其回答。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="含释义和例句的词典视图" loading="lazy">
      <figcaption><h3>词典</h3><p>对于不超过 120 个字符的词或短语，选择"词典"，让模型给出释义和示例。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="只有一种改写的原校对卡片" loading="lazy">
      <figcaption>校对功能给出修改建议，但不能选择写作风格。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="关于公园的句子的更简短改写" loading="lazy">
      <figcaption><h3>修改草稿</h3><p>让句子更清晰、更简短、更正式或更友好。在支持的文本框中，查看建议时您的原始草稿保持不动。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="早期预览">
    <div class="row">
      <h2 id="sources-title">来源与 PDF</h2>
      <p class="origin">已保存链接 · 参考文献 · PDF 查看器</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="没有复选框的旧链接列表预览" loading="lazy">
      <figcaption>早期预览只能搜索链接，并一次查看一个目标。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="列表中勾选的三个公开链接">
      <figcaption><h3>保存多个链接</h3><p>在"预览链接"中一次选择多个链接。在本设备最多保留 100 个公开链接，并以 Markdown 复制您的阅读清单。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="含一个已保存选段的旧预览" loading="lazy">
      <figcaption>已保存的段落包含来源链接，但无法一起复制参考文献。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="参考文献格式与文内引用选项" loading="lazy">
      <figcaption><h3>引用段落</h3><p>以 APA、MLA、BibTeX 或 Markdown 复制参考文献。还可以起草文内引用。引用前请核对名称、日期和页码。</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="旧 PDF 查看器中的一张图" loading="lazy">
      <figcaption>跟随参考文献跳转后，得自己找回正在阅读的页面。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="第 3 页图片下方的返回第 1 页" loading="lazy">
      <figcaption><h3>返回您的页面</h3><p>跟随某张图或引用后，选择"返回页面"。在不超过 100 页的文本 PDF 中，WebBrain 还能找到唯一的编号引用以及英文的图或表标签。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">截图标注</h2>
      <p class="origin">截图预览 · 标注</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="截图下方的另存为按钮" loading="lazy">
      <figcaption>此前只能保存原始 PNG，再到其他应用中打开进行标注。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="图表中高亮的合计、箭头和被遮盖的地址">
      <figcaption><h3>在副本上标注</h3><p>指向一个峰值、高亮一个数字或遮盖一处细节。"保存 PNG 副本"会导出您的编辑。原图及已附加到聊天的任何图像保持不变。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="预览中另存为旁边的标注按钮" loading="lazy">
      <figcaption><h3>打开编辑器</h3><p>运行 /screenshot，在"另存为"旁边选择"标注"。您可以使用方向键绘制，并用 Ctrl+Z 或 Cmd+Z 撤销。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">已保存的提示词</h2>
      <p class="origin">消息框 · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="/pr 的旧命令建议" loading="lazy">
      <figcaption>输入 /pr 只会给出 progress、print 等现有命令。重复使用的提示词需要自己粘贴。</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="周报和会议纪要的已保存提示词">
      <figcaption><h3>提示词库</h3><p>在本设备最多保存 50 条提示词。按名称或提示词中的短语搜索，然后插入到草稿中。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="包含 /prompts 的命令建议" loading="lazy">
      <figcaption><h3>查找提示词</h3><p>输入 /prompts 打开提示词库，或添加搜索词，如 /prompts weekly，以缩小结果范围。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="编辑每周交通报告提示词的指令" loading="lazy">
      <figcaption><h3>编辑指令</h3><p>为提示词命名，并保存您想复用的指令。之后可以编辑或删除。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="消息框中的周报提示词" loading="lazy">
      <figcaption><h3>发送前查看</h3><p>选择"插入"，把文本放入消息框。调整日期或为当前页面添加问题，然后自行发送。</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">视频下载</h2>
      <p class="origin">公开视频页面 · 下载选项</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="没有菜单的下载建议" loading="lazy">
      <figcaption>下载建议一键提供默认文件。</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="公开视频的下载选项">
      <figcaption><h3>画质与音频</h3><p>选择最高 360p 或 720p，或只要音频。在此预览中试试这个菜单，它不会开始下载。</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="常规下载建议旁边的箭头" loading="lazy">
      <figcaption><h3>保留默认项</h3><p>主按钮仍请求默认文件。在支持的公开帖子中，当内置下载服务可用时会出现箭头。</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">共享方式的一项变化</h2>
  <p>"帮助改进 WebBrain"默认关闭。您可以在设置期间或"设置 → 高级"中启用。启用后，符合条件的截图将未经遮盖直接保存。检测到敏感字段或私人对话时，WebBrain 会跳过截取。<a href="/privacy">阅读隐私政策</a>。</p>
  <p class="origin">这些 Chrome 截图使用示例数据和模型示例回复。较早的"来源与 PDF"界面来自开发预览。视频菜单在此可交互，但不会下载文件。</p>
</section>
