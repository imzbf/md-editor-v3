本页列出升级时可能需要调整的配置和用法。

## 🔒 从 7.2.0 升级到 7.2.1

### 📊 ECharts 数组校验

使用默认的 `editorExtensions.echarts.sanitizeOption` 时，请检查 Markdown 图表和 `echartsConfig` 返回的配置。

- 根配置的时间轴 `options` 应为帧数组。只有一帧时也要使用数组。
- `treemap` 和 `sunburst` 系列的 `data`、`levels` 以及每一层节点的 `children` 应为数组。此规则也适用于 `baseOption`、时间轴帧和 `media[].option` 中继承了系列类型的配置。

未使用的字段可省略或设为 `null`。传入其他非数组值时，`MdEditor` 和 `MdPreview` 会在初始化前停止渲染该图表，保留转义后的源码。`MdEditor` 还会通过 `onError` 报告 `name: 'echarts'`。如果自行实现了 `sanitizeOption`，需在自定义函数中处理这些校验。

参见[时间轴与矩形树图示例](https://imzbf.github.io/md-editor-v3/zh-CN/syntax#%F0%9F%93%8A%20Echarts)。

### 🎱 标题锚点

默认生成器会为重名标题追加数字后缀，也会为引用、列表和提示块里的标题生成 ID。请核对指向重名标题的链接。自定义 `mdHeadingId` 时，请确保返回值唯一。

### 📋 输入和粘贴回调

- 设置 `maxLength` 后，输入法的候选文本不会逐次触发 `onChange`。请使用确认并通过长度校验后的值。
- 粘贴多张 Markdown 图片时，`transformImgUrl` 会为每个地址调用一次。请让每次调用独立返回对应的地址。粘贴的文件中没有图片时，不再以空数组调用 `onUploadImg`。

## 🔒 从 7.1.2 升级到 7.2.0

### 🎬 XSSPlugin 与 iframe 嵌入

启用 `html: true` 并使用 `XSSPlugin` 的默认白名单时，插件现在会将 `<iframe>` 转义为文本。使用默认的 `html: false`、未注册 `XSSPlugin` 或提供了自定义 `xss` 回调的应用不受此次白名单变更影响。

如果无需嵌入视频，可将 `<iframe>` 替换为 Markdown 链接。若要在完全可信的 Markdown 中保留视频嵌入，参见[🎬 重新开启视频嵌入](https://imzbf.github.io/md-editor-v3/zh-CN/demo#%F0%9F%8E%AC%20%E9%87%8D%E6%96%B0%E5%BC%80%E5%90%AF%E8%A7%86%E9%A2%91%E5%B5%8C%E5%85%A5)。已配置 `extendedWhiteList.iframe` 的应用须显式列出 `src`、`width`、`height` 等所需属性，这些属性不再从内置白名单继承。

若必须在不可信内容中保留嵌入，应用须将 `src` 限定为可信来源，强制设置受限的 `sandbox`，限制 `allow` 授予的权限，并通过 `sanitize` 清洗完整的 HTML 输出。

### 📊 ECharts 渲染配置

默认的 `editorExtensions.echarts.sanitizeOption` 新增两项检查：

- 数据视图的 `buttonColor` 和 `buttonTextColor` 不再直接支持 `var(--accent, #123456)` 或 `color-mix()`。编辑器会移除这些颜色配置。请在应用样式中将表达式定义为 CSS 变量，再用 `var(--dv-bg)` 这样的形式引用。
- 内置 `dataset` 转换 `filter` 和 `echarts:filter` 的筛选条件中若含有 `reg`，编辑器会拒绝整个图表配置。请预先筛选数据或改用比较条件。

## 🧙🏼 从 6.x 升级到 7.x

### 事件

#### 📐 onInputBoxWidthChange

`MdEditor`的输入框宽度变化事件已更名，旧事件名称不再支持：

Vue 模板：

```diff
- <MdEditor @oninputBoxWidthChange="handleInputBoxWidthChange" />
+ <MdEditor @onInputBoxWidthChange="handleInputBoxWidthChange" />
```

JSX/TSX：

```diff
- <MdEditor oninputBoxWidthChange={handleInputBoxWidthChange} />
+ <MdEditor onInputBoxWidthChange={handleInputBoxWidthChange} />
```

### 💴 Config

#### 🍤 markdownItConfig：原生 HTML 默认关闭

这是一个破坏性变更：7.x 中，`MdEditor` 和 `MdPreview` 初始化 markdown-it 时，`html` 的默认值从 `true` 改为 `false`：

```diff
- html: true
+ html: false
```

升级后，Markdown 中直接书写的 `<u>`、`<img>`、`<br>`、`<iframe>`、`<details>` 等原生 HTML 会显示为文本，图片说明中的 HTML 也不再按标签渲染。下划线工具栏和快捷键仍插入 `<u>文字</u>`，默认不再显示下划线。

可以将已有内容中的 HTML 图片、上下标改为 `![描述](地址)`、`^上标^`、`~下标~` 等 Markdown 或插件语法。任务列表、代码块、公式和图表等由插件生成的 HTML 不受此选项影响。

若需要保留 6.x 的原生 HTML 渲染行为，请在创建编辑器或预览组件前显式开启：

```ts
import { config } from 'md-editor-v3';

config({
  markdownItConfig(mdit) {
    mdit.set({ html: true });
  },
});
```

`html` 控制原生 HTML 的解析，不负责清洗最终输出；需要清洗生成的 HTML 时，请使用 `sanitize`。更多配置说明见 [markdownItConfig](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%8D%A4%20markdownItConfig)。

#### 📊 editorExtensions.echarts.parseOption

6.x 的默认解析器会执行代码块中的 JavaScript，因此可以直接使用函数：

```js
{
  tooltip: {
    formatter: (params) => `${params[0].value}`,
  },
}
```

7.x 默认使用`JSON5.parse`，并要求顶层结果为非数组对象。配置需要调整为不包含函数、变量引用、`new`或调用表达式的 JSON5 数据：

```json5
{
  tooltip: {
    trigger: 'axis',
  },
  series: [
    {
      type: 'line',
      data: [1, 2, 3],
    },
  ],
}
```

如果仍需兼容函数写法，可以显式覆盖`parseOption(code, { editorId, element })`：

```ts
import { config } from 'md-editor-v3';

config({
  editorExtensions: {
    echarts: {
      parseOption(code) {
        return new Function(`"use strict"; return (${code}\n);`)();
      },
    },
  },
});
```

!!! warning

执行型解析器只适用于完全可信的 Markdown 内容，自定义解析器需要自行完成输入校验和安全控制。

!!!

#### 📊 editorExtensions.echarts.sanitizeOption

图表渲染新增独立防护：`parseOption → echartsConfig → sanitizeOption → setOption`。tooltip 默认使用 `richText`，HTML formatter 不再生成 HTML 节点；数据视图文案会转义，标题和树图链接协议受限。这些规则也覆盖时间轴与 media 配置。

原有自定义 `parseOption` 会继续经过默认防护。若完全可信的内容仍需 HTML tooltip，可单独配置 `editorExtensions.echarts.sanitizeOption: (option) => option`；这不会开启 JavaScript 解析。只需添加函数回调时，优先在应用的 `echartsConfig` 中设置。

`sanitize` 无法清洗 ECharts 在交互时生成的 DOM，因此不能替代此配置。完整接口见 [editorExtensions](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%A5%A0%20editorExtensions)。

#### 🛡 Mermaid 与 KaTeX 安全默认值

Mermaid 默认以 `securityLevel: 'strict'` 渲染，文档内的指令不能覆盖受保护配置；KaTeX 默认使用 `trust: false`。仅返回部分主题或排版配置也会保留这些默认值。

完全可信的内容可分别在 `mermaidConfig(base)` 中返回 `{ ...base, securityLevel: 'loose' }`，在 `katexConfig(base)` 中返回 `{ ...base, trust: true }` 或信任判断函数。`sanitizeMermaid` 继续作为异步 SVG 清洗入口；主题、清洗器或手动 `rerender()` 更新后，旧缓存和异步结果不再复用。

### 🎨 样式

#### 🌗 暗色主题选择器

暗色模式选择器需要按下面的方式迁移：

```diff
-.md-editor-dark,
-.md-editor-catalog-dark {
+.md-editor[data-theme='dark'],
+.md-editor-catalog[data-theme='dark'] {
  /* 自定义暗色样式 */
}
```

## 🧙🏼 从 5.x 升级到 6.x

### 🐈 UMD

为了跟进前端生态的发展，部分三方依赖自 6.x 开始已全面转向 ESM 模式，我们也不再继续提供 UMD 格式支持。

这里提供了全局使用的新的参考： [🤓 CDN 链接](https://imzbf.github.io/md-editor-v3/zh-CN/demo#%F0%9F%A4%93%20CDN%20%E9%93%BE%E6%8E%A5)

### 🔖 Props

#### 🧷 insertLinkDirect

移除，现在点击添加链接时不再弹出输入框

#### 🎱 mdHeadingId

类型变更

现在

```ts
type MdHeadingId = (options: {
  text: string;
  level: number;
  index: number;
  currentToken?: Token;
  nextToken?: Token;
}) => string;
```

以前

```ts
type MdHeadingId = (text: string, level: number, index: number) => string;
```

### 💴 Config

新：

```ts
import { config, type CodeMirrorExtension, type Themes } from 'md-editor-v3';
import { type KeyBinding } from '@codemirror/view';

config({
  codeMirrorExtensions(
    extensions: Array<CodeMirrorExtension>,
    options: {
      editorId: string;
      theme: Themes;
      keyBindings: Array<KeyBinding>;
    }
  ): Array<CodeMirrorExtension> {
    return extensions;
  },
});
```

```ts ::close
interface CodeMirrorExtension {
  /**
   * 仅用来提供开发者分别不同扩展的依据
   */
  type: string;
  /**
   * CodeMirror的扩展
   */
  extension: Extension | ((options: any) => Extension);
  /**
   * 包裹扩展的Compartment，只有部分扩展有，提供扩展更新的能力
   */
  compartment?: Compartment;
  options?: any;
}
```

!!! note

现在你可以从 extensions[i].type 中准确的知道这个哪个扩展。

!!!

旧：

```ts
import { config, type CodeMirrorExtension, type Themes } from 'md-editor-v3';
import { type KeyBinding } from '@codemirror/view';

config({
  codeMirrorExtensions(
    theme: Themes,
    extensions: Array<Extension>,
    keyBindings: Array<KeyBinding>,
    options: {
      editorId: string;
    }
  ): Array<Extension> {
    return extensions;
  },
});
```

## 🧙🏼 从 4.x 升级到 5.x

!!! warning

现在必须使用 vue >=3.5.3 的版本！！！

!!!

### 🔖 Props

| 名称          | 说明                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| editorId      | 标记为过时，仍然可以使用，建议使用 id 替换。注意：仅`MdEditor`和`MdPreview`组件调整，其他的组件仍然使用`editorId`，标识这是编辑器的 id 而非本身的。 |
| inputBoxWitdh | 拼写错误，修改为：inputBoxWidth 。                                                                                                                  |
| noIconfont    | 移除，现使用 [lucide](https://lucide.dev/icons/) 开源图标库替换。                                                                                   |
| customIcon    | 仍然支持自定义图标，但是更新了部分图标关键词，注意查阅 [CustomIcon](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%98%AC%20customIcon) 。    |

### 事件

| 名称                  | 说明                                    |
| --------------------- | --------------------------------------- |
| onInputBoxWitdhChange | 拼写错误，修改为：onInputBoxWidthChange |

### 🪤 内部扩展

1. 移除默认的 XSS 扩展，现在导出扩展`XSSPlugin`，请自行添加，[使用示例](https://imzbf.github.io/md-editor-v3/zh-CN/demo#%F0%9F%94%92%20%E6%B7%BB%E5%8A%A0%20xss%20%E6%89%A9%E5%B1%95)。
2. 移除 iconfont 相关的配置，详细的有：`iconfontType`、`editorExtensions.iconfont`、`editorExtensions.iconfontClass`、`editorExtensionsAttrs.iconfont`、`editorExtensionsAttrs.iconfontClass`。

---

## 🧙🏼 从 3.x 升级到 4.x

### 🏄🏼 引用方式

4.0 版本开始支持按需引用组件，不再默认导出编辑器。

#### 🏄🏼‍♂️ 全局引用

```diff
- <script src="https://unpkg.com/md-editor-v3@latest/lib/md-editor-v3.umd.js"></script>
+ <script src="https://unpkg.com/md-editor-v3@latest/lib/umd/index.js"></script>
<script>
  const App = {
    data() {
      return {
        text: 'Hello Editor!!'
      };
    }
  };
- Vue.createApp(App).use(MdEditorV3).mount('#md-editor-v3');
+ Vue.createApp(App).use(MdEditorV3.MdEditor).mount('#md-editor-v3');
</script>
```

#### 🏄🏼‍♀️ ES Module

```diff
<script setup>
- import MdEditor from 'md-editor-v3';
- const NormalToolbar = MdEditor.NormalToolbar;
- const DropdownToolbar = MdEditor.DropdownToolbar;
- const ModalToolbar = MdEditor.ModalToolbar;
- const MdCatalog = MdEditor.MdCatalog;
+ import { MdEditor, NormalToolbar, DropdownToolbar, ModalToolbar, MdCatalog } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
</script>
```

### 🔖 Props

| 名称        | 说明                            |
| ----------- | ------------------------------- |
| previewOnly | 已移除，使用组件`MdPreview`替换 |

### 🪤 内部组件

新增`MdPreview`组件，替换原编辑器的`previewOnly`属性，可以减少代码体积。

```diff
<template>
- <MdEditor previewOnly />
+ <MdPreview />
</template>

<script setup>
- import MdEditor from 'md-editor-v3';
+ import { MdPreview } from 'md-editor-v3';
- import 'md-editor-v3/lib/style.css';
+ import 'md-editor-v3/lib/preview.css';
</script>
```

---

## 🧙🏻‍♂️ 从 2.x 升级到 3.x

下面列举的是`3.x`不兼容`2.x`的内容，兼容内容不作展示。

### 🤹🏼‍♂️ 语法

- 删除线

  ```diff
  - ~It is a dream deeply rooted in the American dream.~
  + ~~It is a dream deeply rooted in the American dream.~~
  ```

### 🔩 Props

| 名称            | 说明                |
| --------------- | ------------------- |
| markedHeadingId | 修改为`mdHeadingId` |
| historyLength   | 已移除              |

### 🤿 配置项

```diff
MdEditor.config({
-  markedRenderer: (renderer) => renderer,
-  markedExtensions: [],
-  markedOptions,
+  codeMirrorExtensions: (theme, extensions) => extensions,
+  markdownItConfig: (mdit) { }
})
```

### 🎤 快捷键

| 键位     | 功能     | 说明   |
| -------- | -------- | ------ |
| CTRL + Q | 添加引用 | 已移除 |

### 🪤 内部组件

#### 🐻 目录导航

- **props**

  - **markedHeadingId**: 已删除，使用`mdHeadingId`代替。

---

## 🧙🏻‍♂️ 从 1.x 升级到 2.x

### Props

| 名称                | 说明                              |
| ------------------- | --------------------------------- |
| editorClass         | 修改为`class`                     |
| hljs                | 已移除，使用`MdEditor.config`配置 |
| highlightJs         | 同上                              |
| highlightCss        | 同上                              |
| languageUserDefined | 同上                              |
| prettier            | 修改为`noPrettier`，默认`false`   |
| prettierCDN         | 已移除，使用`MdEditor.config`配置 |
| prettierMDCDN       | 同上                              |
| cropperCss          | 同上                              |
| cropperJs           | 同上                              |
| iconfontJs          | 同上                              |
| screenfull          | 同上                              |
| screenfullJs        | 同上                              |
| mermaid             | 同上                              |
| mermaidJs           | 同上                              |
| katex               | 同上                              |
| katexJs             | 同上                              |
| katexCss            | 同上                              |
| extensions          | 同上                              |

### 内部组件

全局注册名称统一为组件的名称。

- 目录导航

  `Editor.Catalog`组件名称修改为`Editor.MdCatalog`。

  **局部注册**

  _App.vue_

  ```js
  <template>
    <md-editor editor-id="ddd" />
    <md-catalog editor-id="ddd" />
  </template>

  <script setup>
  import MdEditor from 'md-editor-v3';
  const { MdCatalog } = MdEditor;
  </script>
  ```

  **全局注册**

  这会使得内部的所有组件按照名称注册

  _main.js_

  ```js
  import { createApp } from 'vue';
  import MdEditor from 'md-editor-v3';

  createApp(App).use(MdEditor);
  ```

  _App.vue_

  ```js
  <template>
    <md-editor editor-id="ddd" />
    <md-catalog editor-id="ddd" />
  </template>

  <script setup>
  // 不需要再import
  </script>
  ```
