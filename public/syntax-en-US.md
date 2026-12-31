!!! tip

When using inline syntax (such as bold, italic, etc.), if the text to be bolded contains special characters and the bold markers (like `**`) are immediately adjacent to other characters, be sure to add at least one space after the second marker (such as `**`). Otherwise, the Markdown parser may not correctly recognize the bold effect.

Example:

Incorrect: `AAA**I have a dream.**BBB`

Correct: `AAA**I have a dream.** BBB`

The same issue applies to other inline syntaxes (such as italics, etc.). Please remember to add a space after the syntax marker to ensure correct parsing.

!!!

## 🐶 Heading

```markdown
## Heading

> ## Heading
```

Headings in blockquotes, lists and admonitions also get anchors. With the default `mdHeadingId`, the two IDs above are `Heading` and `Heading-1`.

---

## 🐱 Bold

**I have a dream that one day this nation will rise up.**

```markdown
**I have a dream that one day this nation will rise up.**
```

---

## 🐭 Italic

_It is a dream deeply rooted in the American dream._

```markdown
_It is a dream deeply rooted in the American dream._
```

---

## 🐹 Strikethrough

~~It is a dream deeply rooted in the American dream.~~

```markdown
~~It is a dream deeply rooted in the American dream.~~
```

---

## 🐻 Link

[md-editor-v3](https://imzbf.github.io/md-editor-v3/)

```markdown
[md-editor-v3](https://imzbf.github.io/md-editor-v3/)
```

---

## 🐼 Picture

![Description](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')

```markdown
![Description](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif 'title')
```

---

## 🙉 Underline

Underline uses the raw HTML tag `<u>`, which is also inserted by the toolbar button and shortcut. With the default `html: false`, it is displayed as text. To render an underline, explicitly enable `html: true` through [markdownItConfig](https://imzbf.github.io/md-editor-v3/en-US/api#%F0%9F%8D%A4%20markdownItConfig).

```markdown
<u>So even though we face the difficulties of today and tomorrow, I still have a dream.</u>
```

---

## 🙊 Superscript

I have a dream that one day this nation will rise up.^[1]^

```markdown
I have a dream that one day this nation will rise up.^[1]^
```

---

## 🐒 Subscript

I have a dream that one day this nation will rise up.~[2]~

```markdown
I have a dream that one day this nation will rise up.~[2]~
```

---

## 🐰 Inline Code

`md-editor-v3`

```markdown
`md-editor-v3`
```

---

## 🦊 Block Code

````markdown
```js
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
```
````

### 🖍 Line Highlighting

\>= v7.0.0

Append a `{...}` marker to the language identifier to highlight specific code lines. Line numbers are 1-based; separate individual lines with commas and use `start-end` for ranges. Both `js {2,4-5}` and `js{2,4-5}` are supported.

```js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
```

````markdown
```js {2,4-5}
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
const value = ref('# Hello');
export { MdEditor, value };
```
````

Line highlighting works independently of `showCodeRowNumber`, so it remains active when line numbers are hidden.

### 🗄 Combination

```shell [id:yarn]
yarn add md-editor-v3
```

```shell [id:npm]
npm install md-editor-v3
```

```shell [id:pnpm]
pnpm install md-editor-v3
```

````markdown
```shell [id:yarn]
yarn add md-editor-v3
```

```shell [id:npm]
npm install md-editor-v3
```

```shell [id:pnpm]
pnpm install md-editor-v3
```
````

### 🤌🏻 Forcefully fold

```js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
```

````markdown
```js ::close
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
```
````

### 👐 Forcefully open

```js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
```

````markdown
```js ::open
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
```
````

According to the understanding of other editors, no other editors currently employ a similar syntax. Exercise caution when using this syntax if you intend to copy your content for display in other editors.

---

## 🐻‍❄️ Quote

> Quote: I Have a Dream

```markdown
> Quote: I Have a Dream
```

---

## 🐨 Ordered List

1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.

```markdown
1. So even though we face the difficulties of today and tomorrow, I still have a dream.
2. It is a dream deeply rooted in the American dream.
3. I have a dream that one day this nation will rise up.
```

---

## 🐯 Unordered List

- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.

```markdown
- So even though we face the difficulties of today and tomorrow, I still have a dream.
- It is a dream deeply rooted in the American dream.
- I have a dream that one day this nation will rise up.
```

---

## 🦁 Task List

- [ ] Friday
- [ ] Saturday
- [x] Sunday

```markdown
- [ ] Friday
- [ ] Saturday
- [x] Sunday
```

[Example](https://imzbf.github.io/md-editor-v3/en-US/demo#☑%EF%B8%8F%20Toggleable%20status%20task%20list) that supports toggling task status in the preview module.

---

## 🐮 Table

| THead1          |      THead2       |           THead3 | THead4  |
| :-------------- | :---------------: | ---------------: | ------- |
| text-align:left | text-align:center | text-align:right | default |

```markdown
| THead1          |      THead2       |           THead3 | THead4  |
| :-------------- | :---------------: | ---------------: | ------- |
| text-align:left | text-align:center | text-align:right | default |
```

---

## 🐷 Mathematical Formula

Two modes.

### 🐽 Inline

$x+y^{2x}$ \(\xrightarrow[under]{over}\)

```markdown
$x+y^{2x}$

<!-- or -->

\(\xrightarrow[under]{over}\)
```

---

### 🐸 Block

$$\sqrt[3]{x}$$

\[\xrightarrow[under]{over}\]

```markdown
$$
\sqrt[3]{x}
$$

<!-- or -->

\[\xrightarrow[under]{over}\]
```

Multiple pairs of `$$…$$` or `\[…\]` on one line are parsed as separate inline formulas. Put each formula on its own line for block display. Inside a formula, `\$` represents a literal dollar sign and keeps the formula open.

$$a^2$$ + $$b^2$$ = $$c^2$$

```markdown
$$a^2$$ + $$b^2$$ = $$c^2$$

$\$5 + \$3 = \$8$
```

For more usage: [https://katex.org/docs/supported.html](https://katex.org/docs/supported.html)

---

## 🐵 Diagram

Mermaid accepts backtick and tilde fences with optional spaces around `mermaid`. Close the fence to render the diagram, including inside blockquotes and lists.

```markdown
> ~~~ mermaid
> flowchart LR
>   A --> B
> ~~~
```

```mermaid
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
```

````markdown
```mermaid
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
```
````

For more usage: [https://mermaid.js.org/syntax/flowchart.html](https://mermaid.js.org/syntax/flowchart.html)

---

## 🙈 Alert

The first word after `!!!` on the opening line sets the alert type. Use spaces or tabs to separate the type from the optional title.

!!! note Supported Types

note、abstract、info、tip、success、question、warning、failure、danger、bug、example、quote、hint、caution、error、attention

!!!

```markdown
!!! note Supported Types

note、abstract、info、tip、success、question、warning

failure、danger、bug、example、quote、hint、caution、error、attention

!!!
```

---

## 📊 Echarts

\>= v6.0.0

Starting with v7.x, the default parser uses `JSON5.parse` and requires a top-level object. Unquoted property names, single-quoted strings, comments, and trailing commas are supported. JSON5 parses data only, so functions, variable references, `new`, and call expressions are not supported.

ECharts accepts backtick and tilde fences with optional spaces around `echarts` (for example, `~~~ echarts`). Charts initialize only after the fence closes, including inside lists and blockquotes.

Default rendering protection sets tooltips to `richText`, so HTML formatters appear as text. It also escapes data-view labels and restricts chart link protocols, including in `baseOption`, timeline, and media options.

In the data view, `buttonColor` and `buttonTextColor` accept common color formats such as hex, `rgb()`, and `hsl()`, as well as `var(--name)` without a fallback value. Conditions in the built-in `filter` transform for `dataset` cannot use `reg`.

`parseOption` only controls parsing; replacing it keeps rendering protection enabled. Override `editorExtensions.echarts.sanitizeOption` only for fully trusted documents. See [ECharts configuration and rendering protection](https://imzbf.github.io/md-editor-v3/en-US/api#%F0%9F%A5%A0%20editorExtensions).

Since 7.2.1, use arrays for timeline `options`, for `data` and `levels` in `treemap` and `sunburst` series, and for `children` at every node. In this example, both frames share an `id` so they inherit the series type from `baseOption`. Click Q1 or Q2 on the timeline to switch datasets.

```echarts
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
```

````markdown
```echarts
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
```
````

!!! warning

Starting with v7.x, the default parser does not execute JavaScript. For functions or other JavaScript-only options, provide a custom `editorExtensions.echarts.parseOption`. Custom parsers receive the raw Markdown content, so use them only with trusted input or strict validation.

!!!

## 🦄 Link Reference

[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/

```markdown
[md-editor-v3][1]

[1]: https://imzbf.github.io/md-editor-v3/
```
