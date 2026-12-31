## 😁 基本使用示例

目前一直在迭代开发，所以尽量安装最新版本。发布日志请前往：[releases](https://github.com/imzbf/md-editor-v3/releases)

### 🤓 CDN 链接

通过直接链接生产版本来使用，下面是一个小例子：

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>全局引用</title>
    <link href="https://unpkg.com/md-editor-v3@${EDITOR_VERSION}/lib/style.css" rel="stylesheet" />
    <script type="importmap">
      {
        "imports": {
          "vue": "https://esm.sh/vue/dist/vue.esm-browser.js",
          "medium-zoom": "https://esm.sh/medium-zoom",
          "lru-cache": "https://esm.sh/lru-cache",
          "codemirror": "https://esm.sh/codemirror",
          "@lucide/": "https://esm.sh/@lucide/",
          "@vavt/": "https://esm.sh/@vavt/",
          "@codemirror/": "https://esm.sh/@codemirror/",
          "@lezer/": "https://esm.sh/@lezer/",
          "markdown-it": "https://esm.sh/markdown-it",
          "markdown-it-image-figures": "https://esm.sh/markdown-it-image-figures",
          "markdown-it-sub": "https://esm.sh/markdown-it-sub",
          "markdown-it-sup": "https://esm.sh/markdown-it-sup",
          "md-editor-v3": "https://cdn.jsdelivr.net/npm/md-editor-v3@${EDITOR_VERSION}/lib/es/index.mjs"
        }
      }
    </script>
  </head>
  <body>
    <div id="md-editor-v3">
      <md-editor v-model="text" />
    </div>
    <script type="module">
      import { createApp, ref } from 'vue';
      import { MdEditor } from 'md-editor-v3';

      const App = {
        components: { MdEditor },
        setup() {
          const text = ref('# Hello md-editor-v3!');
          return { text };
        },
      };

      createApp(App).mount('#md-editor-v3');
    </script>
  </body>
</html>
```

### 🤖 NPM 安装

```shell [install:npm]
npm install md-editor-v3
```

```shell [install:yarn]
yarn add md-editor-v3
```

!!! warning

~~当使用服务端渲染时，请务必设置`editorId`为固定值。~~

5.0 开始，没有该限制了。

!!!

#### 🥱 Setup 模板

```vue
<template>
  <MdEditor v-model="text" />
</template>

<script setup>
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const text = ref('Hello Editor!');
</script>
```

#### 🤗 Jsx 模板

```js
import { defineComponent, ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

export default defineComponent({
  name: 'MdEditor',
  setup() {
    const text = ref('');
    const onChange = (v: string) => (text.value = v);

    return () => <MdEditor modelValue={text.value} onChange={onChange} />;
  },
});
```

#### 📖 仅预览

```vue
<template>
  <MdPreview :id="id" :modelValue="text" />
  <MdCatalog :editorId="id" :scrollElement="scrollElement" />
</template>

<script setup>
import { ref } from 'vue';
import { MdPreview, MdCatalog } from 'md-editor-v3';
// preview.css相比style.css少了编辑器那部分样式
import 'md-editor-v3/lib/preview.css';

const id = 'preview-only';
const text = ref('# Hello Editor');
const scrollElement = 'html';
</script>
```

!!! warning

当使用服务端渲染时，`scrollElement`应该是字符类型，例：`html`、`body`、`#id`、`.class`。

!!!

## 🎛 Web Component 中使用

完整的示例参考源码中提供的[示例项目](https://github.com/imzbf/md-editor-v3/tree/main/examples/webComponent)

从 7.2.1 开始，内置图片放大支持 Shadow DOM。点击预览中的图片即可放大，按 Esc 关闭。可通过 `noImgZoomIn` 禁用。

请将编辑器和扩展库的样式引入组件的 Shadow Root，参见[自行引入扩展库](https://imzbf.github.io/md-editor-v3/zh-CN/demo#%F0%9F%99%8D%F0%9F%8F%BB%E2%80%8D%E2%99%82%EF%B8%8F%20%E8%87%AA%E8%A1%8C%E5%BC%95%E5%85%A5%E6%89%A9%E5%B1%95%E5%BA%93)。

## 🥂 扩展功能

这里包含了一些编辑器`api`的使用示范

### 🥶 自定义快捷键

- 内置的快捷键配置的源码：[commands.ts](https://github.com/imzbf/md-editor-v3/blob/develop/MdEditor/layouts/Content/codemirror/commands.ts)，它们作为扩展项被添加到了`codemirror`。

- 想要替换、删除快捷键的基本原理是找到对应的扩展，然后遍历这个快捷键配置的数组，找到并处理它。

- `config`中`codeMirrorExtensions`的第一入参`extensions`是一个数组，可以用`extensions[i].type`区分类型。

#### 💅 修改快捷键

将`Ctrl-b`修改为`Ctrl-m`

```js
import { config } from 'md-editor-v3';
import { keymap } from '@codemirror/view';

config({
  codeMirrorExtensions(extensions, { keyBindings }) {
    // 1. 先把默认的快捷键扩展移除
    const newExtensions = [...extensions].filter((item) => {
      return item.type !== 'keymap';
    });

    // 2. 参考快捷键配置的源码，找到CtrlB的配置项在keyBindings中的位置
    const CtrlB = keyBindings.find((i) => i.key === 'Ctrl-b');

    // 3. 配置codemirror快捷键的文档
    // https://codemirror.net/docs/ref/#commands
    const CtrlM = {
      // 这里我们需要CtrlB默认触发执行的run方法，如果是新增快捷键等，就需要自行处理触发逻辑
      ...CtrlB,
      key: 'Ctrl-m',
      mac: 'Cmd-m',
    };

    // 4. 把修改后的快捷键放到待构建扩展的数组中
    const newKeyBindings = [CtrlM, ...keyBindings.filter((i) => i.key !== 'Ctrl-b')];

    newExtensions.push({
      type: 'newKeymap',
      extension: keymap.of(newKeyBindings),
    });

    return newExtensions;
  },
});
```

#### ✂️ 删除快捷键

禁用所有快捷键

```js
import { config } from 'md-editor-v3';

config({
  codeMirrorExtensions(extensions) {
    // 1. 把默认的快捷键扩展移除
    const newExtensions = [...extensions].filter((item) => {
      return item.type !== 'keymap';
    });

    // 2. 返回扩展列表即可
    return newExtensions;
  },
});
```

#### 💉 新增快捷键

如果涉及到向编辑框插入内容，这是需要借助组件实例上绑定的`insert`方法，参考[手动向文本框插入内容](/md-editor-v3/zh-CN/docs#%F0%9F%92%89%20insert)。

如果不是在编辑器所在的组件中使用`config`，这是无法拿到编辑器组件实例，这时，你可能需要借助`event-bus`。

示例实现`Ctrl+m`向编辑框插入标记模块(`==mark==`)

`index.ts`

```js
import { config } from 'md-editor-v3';
import { keymap, KeyBinding } from '@codemirror/view';
// 假设你使用了EventBus
import bus from '@/utils/event-bus';

config({
  codeMirrorExtensions(extensions, { keyBindings }) {
    // 1. 把默认的快捷键扩展移除
    const newExtensions = [...extensions].filter((item) => {
      return item.type !== 'keymap';
    });

    // 2. 创建一个新的快捷键配置，参考https://codemirror.net/docs/ref/#commands
    const CtrlM: KeyBinding = {
      key: 'Ctrl-m',
      mac: 'Cmd-m',
      run: () => {
        bus.emit('insertMarkBlock');
        return true;
      },
    };

    // 4. 把新的快捷键添加到数组中
    const newKeyBindings = [...keyBindings, CtrlM];

    newExtensions.push({
      type: 'newKeymap',
      extension: keymap.of(newKeyBindings),
    });

    return newExtensions;
  },
});
```

接下来在编辑器所在组件监听`insertMarkBlock`这个事件

`index.vue`

```vue
<template>
  <MdEditor ref="mdEditorRef" v-model="text" />
</template>

<script setup lang="ts">
import { MdEditor } from 'md-editor-v3';
import type { ExposeParam } from 'md-editor-v3';
import { ref, onMounted } from 'vue';
// 假设你使用了EventBus
import bus from '@/utils/event-bus';

const text = ref<string>('## md-editor-v3\n\n');

const mdEditorRef = ref<ExposeParam>();

onMounted(() => {
  bus.on('insertMarkBlock', () => {
    mdEditorRef.value?.insert((selectedText) => {
      return {
        targetValue: `==${selectedText}==`,
        select: true,
        deviationStart: 2,
        deviationEnd: -2,
      };
    });
  });
});
</script>
```

附：`EventBus`最简单实现

```ts
/* eslint-disable @typescript-eslint/ban-types */
class EventBus {
  private events: Map<string, Function[]>;

  constructor() {
    this.events = new Map();
  }

  on(eventName: string, fn: Function) {
    if (!eventName) {
      console.error('无效的事件名称');
      return false;
    }

    if (!(fn instanceof Function)) {
      console.error('无效的回调方法');
      return false;
    }

    const fns = this.events.get(eventName) || [];
    fns.push(fn);
    this.events.set(eventName, fns);
  }

  emit(eventName: string, ...args: any[]) {
    this.events.get(eventName)?.forEach((fn) => {
      fn(args);
    });
  }
}

export default new EventBus();
```

### 🍦 主题切换

主题分为了编辑器主题（`theme`，称为全局主题）、预览内容主题（`previewTheme`）和块级代码主题（`codeTheme`），他们都支持响应式更新，而非只能预设。

#### 🍧 编辑器主题

支持默认和暗夜模式两种

```vue
<template>
  <MdEditor v-model="state.text" :theme="state.theme" />
</template>

<script setup>
import { reactive } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const state = reactive({
  text: '',
  theme: 'dark',
});
</script>
```

#### 🍡 预览主题

内置了`default`、`github`、`vuepress`、`mk-cute`、`smart-blue`、`cyanosis`6 种主题，在一些直接预览文档内容时使用。并且支持在线切换（修改`previewTheme`即可）和自行扩展。

- 使用

  ```vue
  <template>
    <MdEditor v-model="state.text" :previewTheme="state.theme" />
  </template>

  <script setup>
  import { reactive } from 'vue';
  import { MdEditor } from 'md-editor-v3';
  import 'md-editor-v3/lib/style.css';

  const state = reactive({
    text: '',
    theme: 'cyanosis',
  });
  </script>
  ```

- 自定义
  1. 先以`xxx-theme`为类名，定义你的主题`css`，xxx 是主题名称，具体的内容参考[markdown-theme](https://github.com/imzbf/markdown-theme)

  _xxx.css_

  ```css
  .xxx-theme code {
    color: red;
  }
  ```

  2. 全局引入

  ```js
  import 'xxx.css';
  ```

  3. 设置`previewTheme`为 xxx

  ```vue
  <template>
    <MdEditor previewTheme="xxx" />
  </template>
  ```

#### 🎄 代码主题

内置了`atom`、`a11y`、`github`、`gradient`、`kimbie`、`paraiso`、`qtcreator`、`stackoverflow`代码主题，均来自[highlight.js](https://highlightjs.org/)

- 使用

  ```vue
  <template>
    <MdEditor v-model="state.text" :codeTheme="state.theme" />
  </template>

  <script setup>
  import { reactive } from 'vue';
  import { MdEditor } from 'md-editor-v3';
  import 'md-editor-v3/lib/style.css';

  const state = reactive({
    text: '',
    theme: 'atom',
  });
  </script>
  ```

- 自定义
  1. 找到你喜欢的代码主题，最好支持暗夜模式

  ```js
  import { config } from 'md-editor-v3';

  config({
    editorExtensions: {
      highlight: {
        css: {
          xxxxx: {
            light: 'https://unpkg.com/highlight.js@11.2.0/styles/xxxxx-light.css',
            dark: 'https://unpkg.com/highlight.js@11.2.0/styles/xxxxx-dark.css',
          },
          yyyyy: {
            light: 'https://unpkg.com/highlight.js@11.2.0/styles/xxxxx-light.css',
            dark: 'https://unpkg.com/highlight.js@11.2.0/styles/xxxxx-dark.css',
          },
        },
      },
    },
  });
  ```

  你可以通过将`css`的`key`设置为内置名称来覆盖内置的链接。2. 设置`codeTheme`

  ```vue
  <template>
    <MdEditor codeTheme="xxxxx" />
  </template>
  ```

### 🛠 扩展库替换

默认通过 CDN 加载 Highlight.js、Prettier 和 Cropper 等扩展。在内网环境中，可以注入已安装的实例或配置自托管地址。

从 7.2.1 开始，编辑器已内置 `screenfull`。默认全屏无需单独安装或加载脚本。下面两种方式适用于需要指定 `screenfull` 版本的项目。

#### ⚰️ 内置实例

```vue
<template>
  <MdEditor v-model="text" />
</template>

<script setup>
import { ref } from 'vue';
// 引用screenfull
import screenfull from 'screenfull';
import { MdEditor, config } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

config({
  editorExtensions: {
    screenfull: {
      instance: screenfull,
    },
  },
});

const text = ref('');
</script>
```

#### 📡 内网链接

将能在浏览器中注册 `window.screenfull` 的脚本部署到应用的 `/vendor/screenfull.js`。默认内置版本会在自托管脚本就绪前处理全屏请求。

```vue
<template>
  <MdEditor v-model="text" />
</template>

<script setup>
import { ref } from 'vue';
import { MdEditor, config } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

config({
  editorExtensions: {
    screenfull: {
      js: '/vendor/screenfull.js',
    },
  },
});

const text = ref('');
</script>
```

### 📷 图片上传

可以多选图片，也可以粘贴截图。剪贴板中有图片文件时，`onUploadImg` 只接收图片。只有非图片文件时，编辑器会粘贴随附的文本，没有文本则保留选区。粘贴 Markdown 图片链接时，用 `transformImgUrl` 转换地址。

下面的示例假设上传接口返回 `{ url: string }`。`Promise.all` 保持原始文件顺序，文件名可直接用作图片标题。若要保留 GIF 动画，请上传原文件。

```vue
<template>
  <MdEditor v-model="text" @onUploadImg="onUploadImg" />
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const text = ref('# Hello Editor');

const onUploadImg = async (files, callback) => {
  const images = await Promise.all(
    files.map(async (file) => {
      const form = new FormData();
      form.append('file', file);
      const { data } = await axios.post('/api/img/upload', form);
      return { url: data.url, alt: '', title: file.name };
    })
  );

  callback(images);
};
</script>
```

### 🏳️‍🌈 语言扩展与替换

```vue
<template>
  <MdEditor v-model="state.text" :language="state.language" />
</template>

<script setup>
import { reactive } from 'vue';
import { MdEditor, config } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

config({
  editorConfig: {
    languageUserDefined: {
      'my-lang': {
        toolbarTips: {
          bold: '加粗',
          underline: '下划线',
          italic: '斜体',
          strikeThrough: '删除线',
          title: '标题',
          sub: '下标',
          sup: '上标',
          quote: '引用',
          unorderedList: '无序列表',
          orderedList: '有序列表',
          task: '任务列表',
          codeRow: '行内代码',
          code: '块级代码',
          link: '链接',
          image: '图片',
          table: '表格',
          mermaid: 'mermaid图',
          katex: 'katex公式',
          revoke: '后退',
          next: '前进',
          save: '保存',
          prettier: '美化',
          pageFullscreen: '浏览器全屏',
          fullscreen: '屏幕全屏',
          preview: '预览',
          htmlPreview: 'html代码预览',
          catalog: '目录',
          github: '源码地址',
        },
        titleItem: {
          h1: '一级标题',
          h2: '二级标题',
          h3: '三级标题',
          h4: '四级标题',
          h5: '五级标题',
          h6: '六级标题',
        },
        imgTitleItem: {
          link: '添加链接',
          upload: '上传图片',
          clip2upload: '裁剪上传',
        },
        linkModalTips: {
          linkTitle: '添加链接',
          imageTitle: '添加图片',
          descLabel: '链接描述：',
          descLabelPlaceHolder: '请输入描述...',
          urlLabel: '链接地址：',
          urlLabelPlaceHolder: '请输入链接...',
          buttonOK: '确定',
        },
        clipModalTips: {
          title: '裁剪图片上传',
          buttonUpload: '上传',
        },
        copyCode: {
          text: '复制代码',
          successTips: '已复制！',
          failTips: '复制失败！',
        },
        mermaid: {
          flow: '流程图',
          sequence: '时序图',
          gantt: '甘特图',
          class: '类图',
          state: '状态图',
          pie: '饼图',
          relationship: '关系图',
          journey: '旅程图',
        },
        katex: {
          inline: '行内公式',
          block: '块级公式',
        },
        footer: {
          markdownTotal: '字数',
          scrollAuto: '同步滚动',
        },
      },
    },
  },
});

const state = reactive({
  text: '',
  // 定义语言名称
  language: 'my-lang',
});
</script>
```

你也可以使用现成的扩展语言：[md-editor-extension](https://github.com/imzbf/md-editor-extension)。使用及贡献方式见扩展库文档~

### 📄 目录获取与展示

- 获取

  ```vue
  <template>
    <MdEditor v-model="state.text" @onGetCatalog="onGetCatalog" />
  </template>

  <script setup>
  import { reactive } from 'vue';
  import { MdEditor } from 'md-editor-v3';
  import 'md-editor-v3/lib/style.css';

  const state = reactive({
    text: '',
    catalogList: [],
  });

  const onGetCatalog = (list) => {
    state.catalogList = list;
  };
  </script>
  ```

- 展示

  使用内置`MdCatalog`组件

  ```vue
  <template>
    <MdPreview :modelValue="state.text" :id="state.id" :theme="state.theme" />
    <MdCatalog :editorId="state.id" :scrollElement="scrollElement" :theme="state.theme" />
  </template>

  <script setup>
  import { reactive } from 'vue';
  import { MdPreview, MdCatalog } from 'md-editor-v3';
  import 'md-editor-v3/lib/preview.css';

  const state = reactive({
    theme: 'dark',
    text: '## 标题\n\n> ## 标题',
    id: 'my-editor',
  });

  const scrollElement = 'html';
  </script>
  ```

### 🪚 调整工具栏

从`v1.6.0`开始，支持调整工具栏内容顺序和分割符了。

```vue
<template>
  <MdEditor v-model="text" :toolbars="toolbars" />
</template>

<script setup>
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const toolbars = ['italic', 'underline', '-', 'bold', '=', 'github'];
</script>
```

### 💪 自定义工具栏

这里包含了`mark`标记扩展普通工具栏和`emoji`扩展下拉工具栏的类型

可运行源码参考本文档[docs](https://github.com/imzbf/md-editor-v3/blob/docs/src/pages/Preview/index.vue)。

![标记及Emoji预览](https://imzbf.github.io/md-editor-v3/imgs/mark_emoji.gif)

> 更多 emoji，[https://getemoji.com/](https://getemoji.com/)。

### 🧙‍♂️ 调整编辑器样式

2.x 使用 css 变量定义了大部分内容：

```less
.css-vars(@isDark) {
  --md-color: if(@isDark, #999, #222);
  --md-hover-color: if(@isDark, #bbb, #000);
  --md-bk-color: if(@isDark, #000, #fff);
  --md-bk-color-outstand: if(@isDark, #333, #f2f2f2);
  --md-bk-hover-color: if(@isDark, #1b1a1a, #f5f7fa);
  --md-border-color: if(@isDark, #2d2d2d, #e6e6e6);
  --md-border-hover-color: if(@isDark, #636262, #b9b9b9);
  --md-border-active-color: if(@isDark, #777, #999);
  --md-modal-mask: #00000073;
  --md-scrollbar-bg-color: if(@isDark, #0f0f0f, #e2e2e2);
  --md-scrollbar-thumb-color: if(@isDark, #2d2d2d, #0000004d);
  --md-scrollbar-thumb-hover-color: if(@isDark, #3a3a3a, #00000059);
  --md-scrollbar-thumb-active-color: if(@isDark, #3a3a3a, #00000061);
}

.md-editor {
  .css-vars(false);
}

.md-editor[data-theme='dark'] {
  .css-vars(true);
}
```

只需要调整对应的 css 变量，比如调整暗夜模式下的背景：

```css
.md-editor[data-theme='dark'] {
  --md-bk-color: #333 !important;
}
```

### 🙍🏻‍♂️ 自行引入扩展库

这里给出一个完全不使用外部链接，全部自行引入的示例：

1. 安装依赖

```shell
yarn add echarts katex cropperjs@1 mermaid highlight.js prettier
```

!!! info
目前`cropperjs@2`正在优化中，暂未计划切换到 2.0 版本。
!!!

2. 配置到编辑器

!!! warning

我们建议你在项目入口配置，例如 vite 创建的项目中的 main.js。不要在组件中去调用 `config` ！

!!!

Prettier 主库和 Markdown 插件可独立配置，各自优先使用注入的实例。使用本地 Cropper 实例时，无需手动设置 `window.Cropper`。

main.js

```js
import { config } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

import * as echarts from 'echarts';

import katex from 'katex';
import 'katex/dist/katex.min.css';

import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

import mermaid from 'mermaid';

import highlight from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';

import * as prettier from 'prettier/standalone';
import parserMarkdown from 'prettier/plugins/markdown';

config({
  editorExtensions: {
    prettier: {
      prettierInstance: prettier,
      parserMarkdownInstance: parserMarkdown,
    },
    highlight: {
      instance: highlight,
    },
    echarts: {
      instance: echarts,
    },
    katex: {
      instance: katex,
    },
    cropper: {
      instance: Cropper,
    },
    mermaid: {
      instance: mermaid,
    },
  },
});
```

App.vue

```vue
<template>
  <MdEditor v-model="text" />
</template>

<script setup>
import { ref } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const text = ref('');
</script>
```

> 注意：highlight 的样式自行引入后，将不支持切换代码样式。

### 🔒 编译时处理 XSS

原生 HTML 解析（`html: false`）和 `XSSPlugin` 默认都关闭。启用插件不会开启 HTML 解析。如需渲染原生 HTML，请通过 [markdownItConfig](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%8D%A4%20markdownItConfig) 单独开启。

`XSSPlugin` 逐个过滤原生 HTML token（`html_block` 和 `html_inline`）。从 7.2.0 开始，默认白名单不再包含 `<iframe>`，插件会将其转义为文本。

插件在 js-xss 默认白名单的基础上，仅为 `img` 和 `input` 补充以下属性。

```json::close
{
  "img": ["class"],
  "input": ["class", "disabled", "type", "checked"]
}
```

#### 🔒 添加 xss 扩展

`markdownItPlugins` 的类型定义要求每个插件都提供 `options` 字段。使用默认配置时传入 `options: {}`。从 7.2.0 开始，如果改用 `md.use` 直接注册，可以省略配置对象，写成 `md.use(XSSPlugin)`。

```js
import { config, XSSPlugin } from 'md-editor-v3';

config({
  markdownItPlugins(plugins) {
    return [
      ...plugins,
      {
        type: 'xss',
        plugin: XSSPlugin,
        options: {},
      },
    ];
  },
});
```

#### 🔏 修改 xss 配置

`extendedWhiteList` 在 js-xss 和插件的默认白名单上追加标签和属性名。下例为 `img` 增加 `decoding` 属性。

```js
import { config, XSSPlugin } from 'md-editor-v3';

config({
  markdownItPlugins(plugins) {
    return [
      ...plugins,
      {
        type: 'xss',
        plugin: XSSPlugin,
        options: {
          extendedWhiteList: {
            img: ['decoding'],
          },
        },
      },
    ];
  },
});
```

如果提供 `xss` 回调，插件会直接使用回调返回的 [js-xss](https://github.com/leizongmin/js-xss/blob/master/README.zh.md) 配置，跳过白名单合并，`extendedWhiteList` 也不会生效。

#### 🎬 重新开启视频嵌入

!!! warning 仅适用于完全可信的 Markdown

`extendedWhiteList` 只指定允许的标签和属性名，不校验 `src` 的来源，也不限制 `allow` 授予的权限。将 `sandbox` 列入白名单可以保留已有的 `sandbox` 属性，但不会自动启用沙箱。

对于不可信内容，建议改用 Markdown 链接。若必须嵌入视频，应用须将 `src` 限定为可信来源，强制设置受限的 `sandbox`，限制 `allow` 授予的权限，并通过 `sanitize` 清洗完整的 HTML 输出。

!!!

以下是独立示例，请在创建 `MdEditor` 或 `MdPreview` 前配置一次。

若已通过 `markdownItPlugins` 注册 `XSSPlugin`，请将下例的属性名合并到该插件的 `options.extendedWhiteList.iframe` 中，并在 `markdownItConfig` 中开启 `html: true`。**不要再调用 `md.use(XSSPlugin)` 重复注册**，否则嵌入代码仍可能被转义为文本。

```js
import { config, XSSPlugin } from 'md-editor-v3';

const iframeAttrs = [
  'width', 'height', 'src', 'title', 'frameborder',
  'allow', 'referrerpolicy', 'allowfullscreen', 'sandbox',
];

config({
  markdownItConfig(md) {
    md.set({ html: true });
  },
  markdownItPlugins(plugins) {
    return [
      ...plugins,
      {
        type: 'xss',
        plugin: XSSPlugin,
        options: { extendedWhiteList: { iframe: iframeAttrs } },
      },
    ];
  },
});
```

将视频平台提供的完整嵌入代码直接粘贴到 Markdown 的空行中，不要用代码块包裹。

```html
<iframe width="560" height="315" src="https://www.youtube.com/embed/d1QurfIzO2E?si=TDr9jCQo5U9FG5KK" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
```

### 🔒 编译后处理 XSS

处理不可信 HTML 时，即使已启用 `XSSPlugin`，也应通过 `sanitize` 接入 DOMPurify 等工具，清洗完整的 HTML 输出。下例使用 `sanitize-html`。

```shell
yarn add sanitize-html
```

```vue
<template>
  <MdEditor :sanitize="sanitize" />
</template>

<script setup>
import sanitizeHtml from 'sanitize-html';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const sanitize = (html) => {
  return sanitizeHtml(html);
};
</script>
```

更详细的实现可以参考本文档的源码！

### 🗂 折叠文档内容

```js
import { config } from 'md-editor-v3';
import { foldGutter } from '@codemirror/language';
import { lineNumbers } from '@codemirror/view';

config({
  codeMirrorExtensions(extensions) {
    return [
      ...extensions,
      {
        type: 'lineNumbers',
        extension: lineNumbers(),
      },
      {
        type: 'foldGutter',
        extension: foldGutter(),
      },
    ];
  },
});
```

### 🏄🏻‍♂️ 新窗口打开链接

1. 安装额外的扩展

```shell
yarn add markdown-it-link-attributes
```

2. 将扩展添加到编译器中

```js
import { config } from 'md-editor-v3';
import LinkAttr from 'markdown-it-link-attributes';
// import Anchor from 'markdown-it-anchor';

config({
  markdownItPlugins(plugins) {
    return [
      ...plugins,
      {
        type: 'linkAttr',
        plugin: LinkAttr,
        options: {
          matcher(href: string) {
            // 如果使用了markdown-it-anchor
            // 应该忽略标题头部的锚点链接
            return !href.startsWith('#');
          },
          attrs: {
            target: '_blank',
          },
        },
      },
      // {
      //   type: 'anchor',
      //   plugin: Anchor,
      //   options: {
      //     permalink: Anchor.permalink.headerLink(),
      //     slugify(s: string) {
      //       return s;
      //     }
      //   }
      // }
    ];
  },
});
```

### ☑️ 可切换状态的任务列表

任务复选框默认只读。将 `taskList` 的 `enabled` 设为 `true` 后，点击复选框即可更新 Markdown。重新打开预览或调用 `rerender()` 后仍可切换。编辑器会跟踪任务的位置，跳过已删除或已改写的任务。处理 CRLF 文档时不会额外插入空行。

```js
import { config } from 'md-editor-v3';
config({
  markdownItPlugins(plugins, { editorId }) {
    return plugins.map((item) => {
      if (item.type === 'taskList') {
        return {
          ...item,
          options: {
            ...item.options,
            enabled: true,
            // 如果只是想对某个编辑器开启这个功能
            // enabled: editorId === 'myId'
          },
        };
      }
      return item;
    });
  },
});
```

```vue
<MdEditor id="myId" v-model="text" />
```

单独使用 `MdPreview` 时，通过 `v-model` 接收并保存变更。

```vue
<MdPreview v-model="text" />
```

### 🎳 协同办公

安装[yjs](https://github.com/yjs/yjs)及相关库

```shell
npm i yjs y-codemirror.next y-websocket
```

在 `editorConfig.ts` 中添加 `yjs` 扩展：

```ts
import { config } from 'md-editor-v3';
import { Compartment } from '@codemirror/state';
import * as Y from 'yjs';
import { yCollab } from 'y-codemirror.next';
import { WebsocketProvider } from 'y-websocket';
import * as random from 'lib0/random';

const usercolors = [
  { color: '#30bced', light: '#30bced33' },
  { color: '#6eeb83', light: '#6eeb8333' },
  { color: '#ffbc42', light: '#ffbc4233' },
  { color: '#ecd444', light: '#ecd44433' },
  { color: '#ee6352', light: '#ee635233' },
  { color: '#9ac2c9', light: '#9ac2c933' },
  { color: '#8acb88', light: '#8acb8833' },
  { color: '#1be7ff', light: '#1be7ff33' },
];

export const yjsCompartment = new Compartment();

let currentProvider: WebsocketProvider | null = null;
let currentDoc: Y.Doc | null = null;

export const cleanupYjs = () => {
  currentProvider?.destroy();
  currentDoc?.destroy();
  currentProvider = null;
  currentDoc = null;
};

export const createYjsExtension = (roomId: string) => {
  cleanupYjs();

  const userColor = usercolors[random.uint32() % usercolors.length];

  const ydoc = new Y.Doc();
  const provider = new WebsocketProvider('ws://127.0.0.1:1234/ws', roomId, ydoc);
  const ytext = ydoc.getText('module-name');

  const undoManager = new Y.UndoManager(ytext);

  provider.awareness.setLocalStateField('user', {
    name: 'Anonymous ' + Math.floor(Math.random() * 100),
    color: userColor.color,
    colorLight: userColor.light,
  });

  currentDoc = ydoc;
  currentProvider = provider;

  return yCollab(ytext, provider.awareness, { undoManager });
};

config({
  codeMirrorExtensions(extensions) {
    return [
      ...extensions,
      {
        type: 'yjs',
        extension: yjsCompartment.of([]),
      },
    ];
  },
});
```

如果只想在某一个编辑器中使用，尝试通过`editorId`进行区别(`^4.20.0`)：

```js
config({
  codeMirrorExtensions(extensions, { editorId }) {
    return editorId === 'myId'
      ? [
          ...extensions,
          {
            type: 'yjs',
            extension: yjsCompartment.of([]),
          },
        ]
      : extensions;
  },
});
```

MyEditor.vue

```vue
<template>
  <input v-model="roomId" />
  <MdEditor :id="id" v-model="text" ref="editorRef" />
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useId, watch } from 'vue';
import { MdEditor } from 'md-editor-v3';
import type { ExposeParam } from 'md-editor-v3';
import { createYjsExtension, yjsCompartment, cleanupYjs } from './extendEditor';

defineOptions({
  name: 'MyEditor',
});

const roomId = ref('default-room');

const id = useId();
const text = ref('');
const editorRef = ref<ExposeParam>();

const updateEditorExtension = () => {
  const view = editorRef.value?.getEditorView();
  if (view) {
    const extension = createYjsExtension(roomId.value);
    view.dispatch({
      effects: yjsCompartment.reconfigure(extension),
    });
  }
};

onMounted(() => {
  updateEditorExtension();
});

watch([roomId], (newVal, oldVal) => {
  if (newVal !== oldVal) {
    updateEditorExtension(newVal);
  }
});

onBeforeUnmount(() => {
  cleanupYjs();
});
</script>
```

!!! tip

上面的代码只展示了单个编辑器切换房间的方式，如果单页面存在多个编辑器并且需要切换房间，请自行探索。

!!!

### 📝 扩展代码块工具

```js
config({
  markdownItPlugins(plugins, { editorId }) {
    return plugins.map((item) => {
      switch (item.type) {
        case 'code': {
          return {
            ...item,
            options: {
              ...item.options,
              extraTools: '<span class="extra-code-tools">额外的功能</span>',
              // 或者
              // extraTools: ({ lang }) => '<span class="extra-code-tools">额外的功能</span>',
            },
          };
        }

        default: {
          return item;
        }
      }
    });
  },
});
```

它会被显示在复制代码按钮后面，配合`onRemount`事件，你能够正确的通过`querySelectorAll`获取到它们并绑定监听事件。

下面是一个打印代码的示例：

```js
const onRemount = () => {
  document.querySelectorAll(`#${editorId} .${prefix}-preview .${prefix}-code`).forEach((codeBlock: Element) => {
    const tools = codeBlock.querySelectorAll('.extra-code-tools');
    tools.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();

        const activeCode = codeBlock.querySelector('input:checked + pre code') || codeBlock.querySelector('pre code');

        const codeText = activeCode?.textContent;

        console.log(codeText);
      });
    });
  });
};
```

### 🛞 缩短链接配置

```js
import { config } from 'md-editor-v3';

config({
  codeMirrorExtensions(extensions) {
    return extensions.map((item) => {
      if (item.type === 'linkShortener') {
        return {
          ...item,
          options: {
            maxLength: 100,
            shortenText: (url: string) => '...',
          },
        };
      }

      return item;
    });
  },
});
```

## 🛡 安全默认值与受信任内容

内置渲染默认按不可信文档处理，各模块可在应用挂载前通过 `config()` 独立开放能力。

| 模块 | 默认行为 | 受信任配置入口 |
| --- | --- | --- |
| 原生 HTML | `html: false`，标签作为文本显示 | `markdownItConfig(md)` 中调用 `md.set({ html: true })` |
| Mermaid | `securityLevel: 'strict'`，文档不能覆盖受保护配置 | `mermaidConfig(base)` 返回 `{ ...base, securityLevel: 'loose' }` |
| KaTeX | `trust: false` | `katexConfig(base)` 返回 `{ ...base, trust: true }` 或提供信任判断函数 |
| ECharts | 解析 JSON5 对象，使用 `richText` 提示框，转义数据视图文案，校验按钮颜色和链接协议 | 分别配置 `parseOption` 和 `sanitizeOption` |

ECharts 默认将 HTML formatter 的内容显示为文本，并拒绝 `dataset` 内置 `filter` 中的 `reg` 条件。从 7.2.1 开始，时间轴 `options` 和树图的 `data`、`levels`、`children` 需要使用数组。这些检查也覆盖 `baseOption`、时间轴帧和 `media[].option` 中的系列。更换 `parseOption` 不会关闭渲染防护。仅对完全可信的文档才可覆盖 `editorExtensions.echarts.sanitizeOption`。详见 [ECharts 配置与渲染防护](https://imzbf.github.io/md-editor-v3/zh-CN/api#%F0%9F%A5%A0%20editorExtensions)。

## 🧻 编辑此页面

[demo-zh-CN](https://github.com/imzbf/md-editor-v3/blob/dev-docs/public/demo-zh-CN.md)
