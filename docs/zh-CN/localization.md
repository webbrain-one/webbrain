# 本地化

---

## 工作原理

UI（侧面板、设置、追踪页面）通过 `src/chrome/src/ui/i18n.js` 中一个简单的基于键的系统进行翻译。它在 Chrome 和 Firefox 中工作方式相同。

### 架构

```
src/chrome/src/ui/
├── i18n.js                # 核心：t()、setLocale()、applyDOMTranslations()
└── locales/
    ├── en.js              # 英语基础文本
    ├── ar.js              # 阿拉伯语
    ├── az.js              # 阿塞拜疆语
    ├── bg.js              # 保加利亚语
    ├── bn.js              # 孟加拉语
    ├── de.js              # 德语
    ├── el.js              # 希腊语
    ├── es.js              # 西班牙语
    ├── fa.js              # 波斯语
    ├── fr.js              # 法语
    ├── he.js              # 希伯来语
    ├── hi.js              # 印地语
    ├── id.js              # 印尼语
    ├── ja.js              # 日语
    ├── ka.js              # 格鲁吉亚语
    ├── ko.js              # 韩语
    ├── ku.js              # 库尔德语（库尔曼吉语）
    ├── ms.js              # 马来语
    ├── nl.js              # 荷兰语
    ├── pl.js              # 波兰语
    ├── pt.js              # 葡萄牙语
    ├── ro.js              # 罗马尼亚语
    ├── ru.js              # 俄语
    ├── th.js              # 泰语
    ├── tl.js              # 菲律宾语
    ├── tr.js              # 土耳其语
    ├── uk.js              # 乌克兰语
    ├── vi.js              # 越南语
    └── zh.js              # 中文
```

侧边栏的语言菜单列出 `i18n.js` 中 `LANGUAGES` 的全部 **29** 种语言。英语和中文置顶，其余语言按英文名排序。设置页面通过监听 `wb-locale-changed` 事件同步语言。

### 关键函数

```js
import { t, setLocale, getLocale, applyDOMTranslations, LANGUAGES } from './i18n.js';

// 翻译一个键
t('sp.btn.send')              // → "发送"
t('sp.status.connected', { model: 'gpt-5' })  // → "已连接 (gpt-5)"

// 切换语言
await setLocale('tr');

// 可用语言
LANGUAGES.map(({ code }) => code)  // → ['en', 'zh', 'ar', 'az', ...]
```

### 英语回退

如果当前词典缺少某个键，`t()` 会查找合并后的英语词典（`DICTS.en`）。

```js
export function t(key, params) {
  const dict = DICTS[currentLocale] || DICTS.en;
  let s = dict[key];
  if (s == null) s = DICTS.en[key];  // 英语回退
  if (s == null) return key;         // 最后手段：返回原始键
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
  }
  return s;
}
```

空字符串也会被视为译文。要使用默认的英语文本，请省略尚未翻译的键。

### DOM 翻译

HTML 元素使用 `data-i18n` 属性：

```html
<button data-i18n="sp.btn.send">发送</button>
<button data-i18n-title="sp.btn.settings" data-i18n-aria-label="sp.btn.settings">⚙</button>
<input data-i18n-placeholder="sp.input.ask_placeholder">
```

`applyDOMTranslations(root)` 处理 `data-i18n`、`data-i18n-html`、`data-i18n-title`、`data-i18n-placeholder` 和 `data-i18n-aria-label`。

---

## 添加新语言

### 步骤 1：创建翻译文件

将 `src/chrome/src/ui/locales/en.js` 复制到 `src/chrome/src/ui/locales/<code>.js` 并翻译其中的值。

该文件导出一个扁平键→字符串映射：

```js
export default {
  'brand': 'WebBrain',
  'sp.btn.send': '发送',
  // ... 来自 en.js 的所有键
};
```

### 步骤 2：在 i18n.js 中注册

1. 导入新文件，在构建 `DICTS` 时将语言代码加入传给 `Object.entries` 的对象中。保留各功能模块的词典合并逻辑。
2. 按现有顺序在 `LANGUAGES` 中添加完整的语言条目。以德语为例，条目为 `{ code: 'de', label: 'Deutsch', englishLabel: 'German', flagCode: 'de' }`。
3. 在 `locales/compass-quota-copy.mjs` 中添加一行，按键的顺序填写对应的译文，用 `|` 分隔。启动时 `i18n.js` 会直接读取 `quotaTranslations[code]['quota.used']`，缺少这一行会导致模块加载失败。
4. 检查语言文件及 `i18n.js` 导入的其他功能模块。将新代码传入 `getGenerativeMediaCopy` 等函数并翻译相应条目。如果文字从右向左书写，请将语言代码加入已包含 `ar`、`fa` 和 `he` 的 `RTL_LOCALES`。

### 步骤 3：同步到 Firefox

在 `src/firefox/src/ui/` 下同步词典、注册信息和共用功能的译文。保留各浏览器特有的导入项，例如内置 PDF 阅读器的译文仅适用于 Chrome。

### 步骤 4：测试

1. 运行 `node --test test/onboarding-locale.mjs`，检查两种浏览器的语言检测和保存功能。
2. 在侧边栏中选择新语言，检查侧边栏、设置和追踪页面的显示效果，包括占位符替换、英语回退，以及适用时的从右向左布局。
3. 运行 `npm test` 执行完整的回归测试。

---

## 翻译提示

- **保持占位符不变**：`{model}`、`{error}`、`{count}` 必须与英语文件中的完全一致。代码会在运行时将这些替换为实际值。
- **不要翻译品牌名称**："WebBrain"在所有语言中都保持英文。
- **注意值中的 HTML**：某些键包含 HTML（`data-i18n-html`）。保留 HTML 结构但翻译文本内容。
- **复数形式**：系统没有复数形式。在需要时使用 `{n} 项` 风格或代码级别的复数处理。
- **工具标签**：以 `tool.` 开头的键在侧面板中用作紧凑的步骤标签。请保持简短（2–4 个词）。

### 键命名约定

| 前缀 | 区域 |
|---|---|
| `sp.` | 侧面板 UI |
| `st.` | 设置页面（`settings.html`）的所有分区 |
| `tr.` | 追踪页面 |
| `tool.` | 工具标签 |
| `ob.` | 引导流程 |

---

## 维护

- 对于基础界面文本，先在 `locales/en.js` 中添加键，然后在每个 `locales/<code>.js` 文件中添加译文。
- 对于特定功能的文本，请检查 `i18n.js` 中的合并顺序。后加入的值会覆盖先前的值。例如，修改决策设置的译文时，应编辑 `locales/decision-copy.mjs` 中的 `decisionEnglish` 和 `decisionTranslations`。基础文件中的同名键可能会被覆盖。
- 在两个浏览器版本中同步共用的修改。更新英语文本后请通知翻译人员，当前没有自动同步机制。
