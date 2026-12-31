import{h as r,aB as d,a4 as s,a8 as m,K as l,aC as h,D as p,aD as c,S as u,aE as v,c as f,a as g,b as a,o as w}from"#entry";import{_ as b}from"./Da3guXtP.js";import{_ as y}from"./VA2H7p95.js";import{u as k}from"./DYvCnsSJ.js";import"./zuytvsAS.js";import"./B_z48FeO.js";import"./CsMyhb53.js";const i=`!!! tip

When using inline syntax (such as bold, italic, etc.), if the text to be bolded contains special characters and the bold markers (like \`**\`) are immediately adjacent to other characters, be sure to add at least one space after the second marker (such as \`**\`). Otherwise, the Markdown parser may not correctly recognize the bold effect.

Example:

Incorrect: \`AAA**I have a dream.**BBB\`

Correct: \`AAA**I have a dream.** BBB\`

The same issue applies to other inline syntaxes (such as italics, etc.). Please remember to add a space after the syntax marker to ensure correct parsing.

!!!

## 🐶 Heading

\`\`\`markdown
## Heading

> ## Heading
\`\`\`

Headings in blockquotes, lists and admonitions also get anchors. With the default \`mdHeadingId\`, the two IDs above are \`Heading\` and \`Heading-1\`.

---

## 🐱 Bold

**I have a dream that one day this nation will rise up.**

\`\`\`markdown
**I have a dream that one day this nation will rise up.**
\`\`\`

---

## 🐭 Italic

_It is a dream deeply rooted in the American dream._

\`\`\`markdown
_It is a dream deeply rooted in the American dream._
\`\`\`

---

## 🐹 Strikethrough

~~It is a dream deeply rooted in the American dream.~~

\`\`\`markdown
~~It is a dream deeply rooted in the American dream.~~
\`\`\`

---

## 🐻 Link

[md-editor-v3](https://imzbf.github.io/md-editor-v3/)

\`\`\`markdown
[md-editor-v3](https://imzbf.github.io/md-editor-v3/)
\`\`\`

---

## 🐼 Picture

![Description](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')

\`\`\`markdown
![Description](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')
\`\`\`

---

## 🙉 Underline

Underline uses the raw HTML tag \`<u>\`, which is also inserted by the toolbar button and shortcut. With the default \`html: false\`, it is displayed as text. To render an underline, explicitly enable \`html: true\` through [markdownItConfig](https://imzbf.github.io/md-editor-v3/en-US/api#%F0%9F%8D%A4%20markdownItConfig).

\`\`\`markdown
<u>So even though we face the difficulties of today and tomorrow, I still have a dream.</u>
\`\`\`

---

## 🙊 Superscript

I have a dream that one day this nation will rise up.^[1]^

\`\`\`markdown
I have a dream that one day this nation will rise up.^[1]^
\`\`\`

---

## 🐒 Subscript

I have a dream that one day this nation will rise up.~[2]~

\`\`\`markdown
I have a dream that one day this nation will rise up.~[2]~
\`\`\`

---

## 🐰 Inline Code

\`md-editor-v3\`

\`\`\`markdown
\`md-editor-v3\`
\`\`\`

---

## 🦊 Block Code

\`\`\`\`markdown
\`\`\`js
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

### 🖍 Line Highlighting

\\>= v7.0.0

Append a \`{...}\` marker to the language identifier to highlight specific code lines. Line numbers are 1-based; separate individual lines with commas and use \`start-end\` for ranges. Both \`js {2,4-5}\` and \`js{2,4-5}\` are supported.

\`\`\`js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
\`\`\`

\`\`\`\`markdown
\`\`\`js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
\`\`\`
\`\`\`\`

Line highlighting works independently of \`showCodeRowNumber\`, so it remains active when line numbers are hidden.

### 🗄 Combination

\`\`\`shell [id:yarn]
yarn add md-editor-v3
\`\`\`

\`\`\`shell [id:npm]
npm install md-editor-v3
\`\`\`

\`\`\`shell [id:pnpm]
pnpm install md-editor-v3
\`\`\`

\`\`\`\`markdown
\`\`\`shell [id:yarn]
yarn add md-editor-v3
\`\`\`

\`\`\`shell [id:npm]
npm install md-editor-v3
\`\`\`

\`\`\`shell [id:pnpm]
pnpm install md-editor-v3
\`\`\`
\`\`\`\`

### 🤌🏻 Forcefully fold

\`\`\`js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`

\`\`\`\`markdown
\`\`\`js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

### 👐 Forcefully open

\`\`\`js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`

\`\`\`\`markdown
\`\`\`js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

According to the understanding of other editors, no other editors currently employ a similar syntax. Exercise caution when using this syntax if you intend to copy your content for display in other editors.

---

## 🐻‍❄️ Quote

> Quote: I Have a Dream

\`\`\`markdown
> Quote: I Have a Dream
\`\`\`

---

## 🐨 Ordered List

1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.

\`\`\`markdown
1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.
\`\`\`

---

## 🐯 Unordered List

- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.

\`\`\`markdown
- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.
\`\`\`

---

## 🦁 Task List

- [ ] Friday
- [ ] Saturday
- [x] Sunday

\`\`\`markdown
- [ ] Friday
- [ ] Saturday
- [x] Sunday
\`\`\`

[Example](https://imzbf.github.io/md-editor-v3/en-US/demo#☑%EF%B8%8F%20Toggleable%20status%20task%20list) that supports toggling task status in the preview module.

---

## 🐮 Table

| THead1          |      THead2       |           THead3 | THead4  |
| :-------------- | :---------------: | ---------------: | ------- |
| text-align:left | text-align:center | text-align:right | default |

\`\`\`markdown
| THead1          |      THead2       |           THead3 | THead4  |
| :-------------- | :---------------: | ---------------: | ------- |
| text-align:left | text-align:center | text-align:right | default |
\`\`\`

---

## 🐷 Mathematical Formula

Two modes.

### 🐽 Inline

$x+y^{2x}$ \\(\\xrightarrow[under]{over}\\)

\`\`\`markdown
$x+y^{2x}$

<!-- or -->

\\(\\xrightarrow[under]{over}\\)
\`\`\`

---

### 🐸 Block

$$\\sqrt[3]{x}$$

\\[\\xrightarrow[under]{over}\\]

\`\`\`markdown
$$
\\sqrt[3]{x}
$$

<!-- or -->

\\[\\xrightarrow[under]{over}\\]
\`\`\`

Multiple pairs of \`$$…$$\` or \`\\[…\\]\` on one line are parsed as separate inline formulas. Put each formula on its own line for block display. Inside a formula, \`\\$\` represents a literal dollar sign and keeps the formula open.

$$a^2$$ + $$b^2$$ = $$c^2$$

\`\`\`markdown
$$a^2$$ + $$b^2$$ = $$c^2$$

$\\$5 + \\$3 = \\$8$
\`\`\`

For more usage: [https://katex.org/docs/supported.html](https://katex.org/docs/supported.html)

---

## 🐵 Diagram

Mermaid accepts backtick and tilde fences with optional spaces around \`mermaid\`. Close the fence to render the diagram, including inside blockquotes and lists.

\`\`\`markdown
> ~~~ mermaid
> flowchart LR
>   A --> B
> ~~~
\`\`\`

\`\`\`mermaid
---
title: Example Git diagram
---
gitGraph
   commit
   commit
   branch develop
   checkout develop
   commit
   commit
   checkout main
   merge develop
   commit
   commit
\`\`\`

\`\`\`\`markdown
\`\`\`mermaid
---
title: Example Git diagram
---
gitGraph
   commit
   commit
   branch develop
   checkout develop
   commit
   commit
   checkout main
   merge develop
   commit
   commit
\`\`\`
\`\`\`\`

For more usage: [https://mermaid.js.org/syntax/flowchart.html](https://mermaid.js.org/syntax/flowchart.html)

---

## 🙈 Alert

The first word after \`!!!\` on the opening line sets the alert type. Use spaces or tabs to separate the type from the optional title.

!!! note Supported Types

note、abstract、info、tip、success、question、warning、failure、danger、bug、example、quote、hint、caution、error、attention

!!!

\`\`\`markdown
!!! note Supported Types

note、abstract、info、tip、success、question、warning

failure、danger、bug、example、quote、hint、caution、error、attention

!!!
\`\`\`

---

## 📊 Echarts

\\>= v6.0.0

Starting with v7.x, the default parser uses \`JSON5.parse\` and requires a top-level object. Unquoted property names, single-quoted strings, comments, and trailing commas are supported. JSON5 parses data only, so functions, variable references, \`new\`, and call expressions are not supported.

ECharts accepts backtick and tilde fences with optional spaces around \`echarts\` (for example, \`~~~ echarts\`). Charts initialize only after the fence closes, including inside lists and blockquotes.

Default rendering protection sets tooltips to \`richText\`, so HTML formatters appear as text. It also escapes data-view labels and restricts chart link protocols, including in \`baseOption\`, timeline, and media options.

In the data view, \`buttonColor\` and \`buttonTextColor\` accept common color formats such as hex, \`rgb()\`, and \`hsl()\`, as well as \`var(--name)\` without a fallback value. Conditions in the built-in \`filter\` transform for \`dataset\` cannot use \`reg\`.

\`parseOption\` only controls parsing; replacing it keeps rendering protection enabled. Override \`editorExtensions.echarts.sanitizeOption\` only for fully trusted documents. See [ECharts configuration and rendering protection](https://imzbf.github.io/md-editor-v3/en-US/api#%F0%9F%A5%A0%20editorExtensions).

Since 7.2.1, use arrays for timeline \`options\`, for \`data\` and \`levels\` in \`treemap\` and \`sunburst\` series, and for \`children\` at every node. In this example, both frames share an \`id\` so they inherit the series type from \`baseOption\`. Click Q1 or Q2 on the timeline to switch datasets.

\`\`\`echarts
{
  baseOption: {
    timeline: { axisType: 'category', data: ['Q1', 'Q2'] },
    color: ['#3562a1', '#14796b'],
    series: [{
      id: 'sales',
      type: 'treemap',
      levels: [{ itemStyle: { gapWidth: 4 } }, { itemStyle: { gapWidth: 2 } }],
      label: { formatter: '{b}  {c}' },
      breadcrumb: { show: false },
      bottom: 60
    }]
  },
  options: [
    { series: [{ id: 'sales', data: [
      { name: 'Online', children: [{ name: 'Web', value: 30 }, { name: 'App', value: 20 }] },
      { name: 'Store', value: 50 }
    ] }] },
    { series: [{ id: 'sales', data: [
      { name: 'Online', children: [{ name: 'Web', value: 45 }, { name: 'App', value: 35 }] },
      { name: 'Store', value: 20 }
    ] }] }
  ]
}
\`\`\`

\`\`\`\`markdown
\`\`\`echarts
{
  baseOption: {
    timeline: { axisType: 'category', data: ['Q1', 'Q2'] },
    color: ['#3562a1', '#14796b'],
    series: [{
      id: 'sales',
      type: 'treemap',
      levels: [{ itemStyle: { gapWidth: 4 } }, { itemStyle: { gapWidth: 2 } }],
      label: { formatter: '{b}  {c}' },
      breadcrumb: { show: false },
      bottom: 60
    }]
  },
  options: [
    { series: [{ id: 'sales', data: [
      { name: 'Online', children: [{ name: 'Web', value: 30 }, { name: 'App', value: 20 }] },
      { name: 'Store', value: 50 }
    ] }] },
    { series: [{ id: 'sales', data: [
      { name: 'Online', children: [{ name: 'Web', value: 45 }, { name: 'App', value: 35 }] },
      { name: 'Store', value: 20 }
    ] }] }
  ]
}
\`\`\`
\`\`\`\`

!!! warning

Starting with v7.x, the default parser does not execute JavaScript. For functions or other JavaScript-only options, provide a custom \`editorExtensions.echarts.parseOption\`. Custom parsers receive the raw Markdown content, so use them only with trusted input or strict validation.

!!!

## 🦄 Link Reference

[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/

\`\`\`markdown
[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/
\`\`\`
`,o=`!!! tip

在使用行内语法（如加粗、斜体等）时，如果需要加粗的文本中包含特殊字符，并且加粗标识符（如 \`**\`）前后紧挨着其他字符，请务必在第二个标识符（如 \`**\`）后添加至少一个空格。否则，Markdown 解析器可能无法正确识别加粗效果。

示例：

错误写法：\`AAA**I have a dream.**BBB\`

正确写法：\`AAA**I have a dream.** BBB\`

同样的问题也适用于其它行内语法（如斜体等），请注意在语法标识符后添加空格以确保正确解析。

!!!

## 🐶 标题

\`\`\`markdown
## 标题

> ## 标题
\`\`\`

引用、列表和提示块中的标题也会生成锚点。上例使用默认的 \`mdHeadingId\` 时，两个标题的 ID 分别为 \`标题\` 和 \`标题-1\`。

---

## 🐱 加粗

**I have a dream that one day this nation will rise up.**

\`\`\`markdown
**I have a dream that one day this nation will rise up.**
\`\`\`

---

## 🐭 斜体

_It is a dream deeply rooted in the American dream._

\`\`\`markdown
_It is a dream deeply rooted in the American dream._
\`\`\`

---

## 🐹 删除线

~~It is a dream deeply rooted in the American dream.~~

\`\`\`markdown
~~It is a dream deeply rooted in the American dream.~~
\`\`\`

---

## 🐻 超链接

[md-editor-v3](https://imzbf.github.io/md-editor-v3/)

\`\`\`markdown
[md-editor-v3](https://imzbf.github.io/md-editor-v3/)
\`\`\`

---

## 🐼 图片

![描述文字](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')

\`\`\`markdown
![描述文字](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')
\`\`\`

---

## 🙉 下划线

下划线使用原生 HTML 标签 \`<u>\`，工具栏按钮和快捷键都会插入这种写法。由于默认 \`html: false\`，它会显示为普通文本。需要渲染下划线时，请通过 [markdownItConfig](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%8D%A4%20markdownItConfig) 显式开启 \`html: true\`。

\`\`\`markdown
<u>So even though we face the difficulties of today and tomorrow, I still have a dream.</u>
\`\`\`

---

## 🙊 上标

I have a dream that one day this nation will rise up.^[1]^

\`\`\`markdown
I have a dream that one day this nation will rise up.^[1]^
\`\`\`

---

## 🐒 下标

I have a dream that one day this nation will rise up.~[2]~

\`\`\`markdown
I have a dream that one day this nation will rise up.~[2]~
\`\`\`

---

## 🐰 行内代码

\`md-editor-v3\`

\`\`\`markdown
\`md-editor-v3\`
\`\`\`

---

## 🦊 块级代码

\`\`\`\`markdown
\`\`\`js
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

### 🖍 行高亮

\\>= v7.0.0

在语言标识后添加 \`{...}\` 可高亮指定代码行。行号从 \`1\` 开始，多个行号使用逗号分隔，连续区间使用 \`起始行-结束行\`；支持 \`js {2,4-5}\` 和 \`js{2,4-5}\` 两种写法。

\`\`\`js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
\`\`\`

\`\`\`\`markdown
\`\`\`js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
\`\`\`
\`\`\`\`

行高亮与 \`showCodeRowNumber\` 相互独立，隐藏行号后仍会保留高亮效果。

### 🗄 代码组合

\`\`\`shell [id:yarn]
yarn add md-editor-v3
\`\`\`

\`\`\`shell [id:npm]
npm install md-editor-v3
\`\`\`

\`\`\`shell [id:pnpm]
pnpm install md-editor-v3
\`\`\`

\`\`\`\`markdown
\`\`\`shell [id:yarn]
yarn add md-editor-v3
\`\`\`

\`\`\`shell [id:npm]
npm install md-editor-v3
\`\`\`

\`\`\`shell [id:pnpm]
pnpm install md-editor-v3
\`\`\`
\`\`\`\`

### 🤌🏻 强制折叠

\`\`\`js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`

\`\`\`\`markdown
\`\`\`js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

### 👐 强制展开

\`\`\`js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`

\`\`\`\`markdown
\`\`\`js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
\`\`\`
\`\`\`\`

据其他编辑器的了解，目前没有其他编辑器使用类似的语法，如果需要拷贝你的内容到其他编辑器展示时，请谨慎使用该语法。

---

## 🐻‍❄️ 引用

> 引用：《I Have a Dream》

\`\`\`markdown
> 引用：《I Have a Dream》
\`\`\`

---

## 🐨 有序列表

1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.

\`\`\`markdown
1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.
\`\`\`

---

## 🐯 无序列表

- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.

\`\`\`markdown
- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.
\`\`\`

---

## 🦁 任务列表

- [ ] 周五
- [ ] 周六
- [x] 周天

\`\`\`markdown
- [ ] 周五
- [ ] 周六
- [x] 周天
\`\`\`

支持在预览模块切换任务状态的[示例](https://imzbf.github.io/md-editor-v3/zh-CN/demo#☑%EF%B8%8F%20可切换状态的任务列表)

---

## 🐮 表格

| 表头 1 |  表头 2  | 表头 3 | 表头 4 |
| :----- | :------: | -----: | ------ |
| 左对齐 | 中间对齐 | 右对齐 | 默认   |

\`\`\`markdown
| 表头 1 |  表头 2  | 表头 3 | 表头 4 |
| :----- | :------: | -----: | ------ |
| 左对齐 | 中间对齐 | 右对齐 | 默认   |
\`\`\`

---

## 🐷 数学公式

有两种模式

### 🐽 行内

$x+y^{2x}$ \\(\\xrightarrow[under]{over}\\)

\`\`\`markdown
$x+y^{2x}$

<!-- or -->

\\(\\xrightarrow[under]{over}\\)
\`\`\`

---

### 🐸 块级

$$\\sqrt[3]{x}$$

\\[\\xrightarrow[under]{over}\\]

\`\`\`markdown
$$
\\sqrt[3]{x}
$$

<!-- or -->

\\[\\xrightarrow[under]{over}\\]
\`\`\`

同一行可以包含多组 \`$$…$$\` 或 \`\\[…\\]\`，每组按行内公式解析。需要独立显示时，让公式单独占行。公式里的 \`\\$\` 表示美元符号，不会提前结束公式。

$$a^2$$ + $$b^2$$ = $$c^2$$

\`\`\`markdown
$$a^2$$ + $$b^2$$ = $$c^2$$

$\\$5 + \\$3 = \\$8$
\`\`\`

更多公式示例参考：[https://katex.org/docs/supported.html](https://katex.org/docs/supported.html)

---

## 🐵 图表

Mermaid 支持反引号和波浪线围栏，语言名 \`mermaid\` 前后可以留空格。在引用或列表中也需要正确闭合围栏，图表才会渲染。

\`\`\`markdown
> ~~~ mermaid
> flowchart LR
>   A --> B
> ~~~
\`\`\`

\`\`\`mermaid
---
title: Example Git diagram
---
gitGraph
   commit
   commit
   branch develop
   checkout develop
   commit
   commit
   checkout main
   merge develop
   commit
   commit
\`\`\`

\`\`\`\`markdown
\`\`\`mermaid
---
title: Example Git diagram
---
gitGraph
   commit
   commit
   branch develop
   checkout develop
   commit
   commit
   checkout main
   merge develop
   commit
   commit
\`\`\`
\`\`\`\`

更多图形示例参考：[https://mermaid.js.org/syntax/flowchart.html](https://mermaid.js.org/syntax/flowchart.html)

---

## 🙈 提示

提示块起始行中，\`!!!\` 后的第一个词是类型。类型与可选标题之间可用空格或制表符分隔。

!!! note 支持的类型

note、abstract、info、tip、success、question、warning、failure、danger、bug、example、quote、hint、caution、error、attention

!!!

\`\`\`markdown
!!! note 支持的类型

note、abstract、info、tip、success、question、warning

failure、danger、bug、example、quote、hint、caution、error、attention

!!!
\`\`\`

---

## 📊 Echarts

\\>= v6.0.0

从 v7.x 开始，默认解析器使用 \`JSON5.parse\`，且顶层必须是对象。支持未加引号的属性名、单引号字符串、注释和尾随逗号等 JSON5 数据语法。JSON5 只解析数据，因此不支持函数、变量引用、\`new\` 或调用表达式。

支持反引号和波浪线围栏，语言名 \`echarts\` 前后可以留空格（如 \`~~~ echarts\`）。列表和引用中的图表也要在围栏正确闭合后才会初始化。

默认渲染防护会将 tooltip 设为 \`richText\`，HTML formatter 作为文本显示；同时转义数据视图文案并限制图表链接协议。\`baseOption\`、时间轴和 media 配置也遵循这些规则。

数据视图的 \`buttonColor\` 和 \`buttonTextColor\` 支持十六进制、\`rgb()\`、\`hsl()\` 等常用颜色格式，也支持不带回退值的 \`var(--name)\`。在 \`dataset\` 的内置 \`filter\` 转换中，筛选条件不能使用 \`reg\`。

\`parseOption\` 仅负责解析，更换解析器不会关闭渲染防护；仅对完全可信的文档才可覆盖 \`editorExtensions.echarts.sanitizeOption\`。详见 [ECharts 配置与渲染防护](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%A5%A0%20editorExtensions)。

从 7.2.1 开始，时间轴 \`options\`、矩形树图（\`treemap\`）和旭日图（\`sunburst\`）的 \`data\`、\`levels\` 以及各层节点的 \`children\` 都应使用数组。下面的示例通过相同的 \`id\` 让两帧沿用 \`baseOption\` 中的系列类型。点击时间轴上的 Q1 和 Q2 可以切换数据。

\`\`\`echarts
{
  baseOption: {
    timeline: { axisType: 'category', data: ['Q1', 'Q2'] },
    color: ['#3562a1', '#14796b'],
    series: [{
      id: 'sales',
      type: 'treemap',
      levels: [{ itemStyle: { gapWidth: 4 } }, { itemStyle: { gapWidth: 2 } }],
      label: { formatter: '{b}  {c}' },
      breadcrumb: { show: false },
      bottom: 60
    }]
  },
  options: [
    { series: [{ id: 'sales', data: [
      { name: '线上', children: [{ name: '网页', value: 30 }, { name: '应用', value: 20 }] },
      { name: '门店', value: 50 }
    ] }] },
    { series: [{ id: 'sales', data: [
      { name: '线上', children: [{ name: '网页', value: 45 }, { name: '应用', value: 35 }] },
      { name: '门店', value: 20 }
    ] }] }
  ]
}
\`\`\`

\`\`\`\`markdown
\`\`\`echarts
{
  baseOption: {
    timeline: { axisType: 'category', data: ['Q1', 'Q2'] },
    color: ['#3562a1', '#14796b'],
    series: [{
      id: 'sales',
      type: 'treemap',
      levels: [{ itemStyle: { gapWidth: 4 } }, { itemStyle: { gapWidth: 2 } }],
      label: { formatter: '{b}  {c}' },
      breadcrumb: { show: false },
      bottom: 60
    }]
  },
  options: [
    { series: [{ id: 'sales', data: [
      { name: '线上', children: [{ name: '网页', value: 30 }, { name: '应用', value: 20 }] },
      { name: '门店', value: 50 }
    ] }] },
    { series: [{ id: 'sales', data: [
      { name: '线上', children: [{ name: '网页', value: 45 }, { name: '应用', value: 35 }] },
      { name: '门店', value: 20 }
    ] }] }
  ]
}
\`\`\`
\`\`\`\`

!!! warning

从 v7.x 开始，默认解析不会执行 JavaScript。若需函数回调等仅 JavaScript 支持的配置，可通过 \`editorExtensions.echarts.parseOption\` 自定义解析器。自定义解析器会接收原始 Markdown 内容，请仅在输入可信或完成严格校验后使用。

!!!

## 🦄 链接引用语法

[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/

\`\`\`markdown
[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/
\`\`\`
`,$={class:"container"},x={class:"doc"},I={name:"DemoPage"},B=r({...I,setup(S){const n=d(),e="syntax-preview",t=s(n.lang==="en-US"?i:o);return m(()=>n.lang,()=>{t.value=n.lang==="en-US"?i:o}),k({title:n.lang==="en-US"?`Syntax - ${u}`:`语法 - ${v}`,meta:[{name:"keywords",content:n.lang==="en-US"?l:h},{name:"description",content:n.lang==="en-US"?p:c}]}),(A,_)=>(w(),f("div",$,[g("div",x,[a(y,{editorId:e,modelValue:t.value},null,8,["modelValue"]),a(b,{editorId:e})])]))}});export{B as default};
