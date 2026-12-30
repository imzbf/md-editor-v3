import { randomId } from '@vavt/util';
import mdit from 'markdown-it';
import ImageFiguresPlugin from 'markdown-it-image-figures';
import SubPlugin from 'markdown-it-sub';
import SupPlugin from 'markdown-it-sup';
import {
  computed,
  ComputedRef,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toRef,
  watch
} from 'vue';

import useEcharts from './useEcharts';
import useHighlight from './useHighlight';
import useKatex from './useKatex';
import useMermaid from './useMermaid';

import { ContentPreviewProps } from '../ContentPreview';
import AdmonitionPlugin from '../markdownIt/admonition';
import CodePlugin from '../markdownIt/code';
import EchartsPlugin from '../markdownIt/echarts';
import HeadingPlugin from '../markdownIt/heading';
import KatexPlugin from '../markdownIt/katex';
import MermaidPlugin from '../markdownIt/mermaid';
import TaskListPlugin from '../markdownIt/task';
import { globalConfig, prefix } from '~/config';
import {
  GET_SAVE_RENDERER,
  CATALOG_CHANGED,
  PUSH_CATALOG,
  RERENDER
} from '~/static/event-name';
import {
  CustomIcon,
  HeadList,
  MarkdownItConfigPlugin,
  SettingType,
  StaticTextDefaultValue,
  Themes
} from '~/type';
import { generateCodeBlock, prepareCustomCodeHighlight } from '~/utils';
import { zoomMermaid, copyMermaid } from '~/utils/dom';
import bus from '~/utils/event-bus';
import { parseCodeBlockInfo } from '~/utils/md-it';

const initLineNumber = (md: mdit) => {
  md.core.ruler.push('init-line-number', (state) => {
    state.tokens.forEach((token) => {
      if (token.map) {
        // 使用官方属性 API 覆盖同名值，避免扩展提前声明 data-line 时产生重复属性。
        token.attrSet('data-line', token.map[0].toString());
      }
    });
    return true;
  });
};

const useMarkdownIt = (props: ContentPreviewProps, previewOnly: boolean) => {
  const { editorConfig, markdownItConfig, markdownItPlugins, editorExtensions } =
    globalConfig;
  //
  const editorId = inject('editorId') as string;
  const languageRef = inject('language') as ComputedRef<string>;
  const usedLanguageTextRef = inject(
    'usedLanguageText'
  ) as ComputedRef<StaticTextDefaultValue>;
  // 是否显示行号
  const showCodeRowNumberRef = inject('showCodeRowNumber') as ComputedRef<boolean>;
  const themeRef = inject('theme') as ComputedRef<Themes>;
  const customIconRef = inject('customIcon') as ComputedRef<CustomIcon>;
  const rootRef = inject('rootRef') as ComputedRef<HTMLDivElement>;
  const setting = inject('setting') as ComputedRef<SettingType>;
  const headsRef = ref<HeadList[]>([]);

  const hljsRef = useHighlight(props);
  const katexRef = useKatex(props);
  const { reRenderRef, replaceMermaid, invalidateMermaid, getCachedMermaid } =
    useMermaid(props);
  const { reRenderEcharts, replaceEcharts } = useEcharts(props);

  const md = mdit({
    // 关闭源文本中的原生 HTML 解析，插件生成的 HTML 不受影响。
    html: false,
    breaks: true,
    linkify: true
  });

  markdownItConfig(md, {
    editorId
  });

  const plugins: MarkdownItConfigPlugin[] = [
    {
      type: 'image',
      plugin: ImageFiguresPlugin,
      options: { figcaption: true, classes: 'md-zoom' }
    },
    {
      type: 'admonition',
      plugin: AdmonitionPlugin,
      options: {}
    },
    {
      type: 'taskList',
      plugin: TaskListPlugin,
      options: {}
    },
    {
      type: 'heading',
      plugin: HeadingPlugin,
      options: { mdHeadingId: props.mdHeadingId, headsRef }
    },
    {
      type: 'code',
      plugin: CodePlugin,
      options: {
        editorId,
        usedLanguageTextRef,
        // showCodeRowNumber,
        codeFoldable: props.codeFoldable,
        autoFoldThreshold: props.autoFoldThreshold,
        customIconRef
      }
    },

    {
      type: 'sub',
      plugin: SubPlugin,
      options: {}
    },
    {
      type: 'sup',
      plugin: SupPlugin,
      options: {}
    }
  ];

  if (!props.noKatex) {
    plugins.push({
      type: 'katex',
      plugin: KatexPlugin,
      options: { katexRef }
    });
  }

  if (!props.noMermaid) {
    plugins.push({
      type: 'mermaid',
      plugin: MermaidPlugin,
      options: { themeRef, revision: reRenderRef, getCached: getCachedMermaid }
    });
  }

  if (!props.noEcharts) {
    plugins.push({
      type: 'echarts',
      plugin: EchartsPlugin,
      options: { themeRef }
    });
  }

  markdownItPlugins(plugins, {
    editorId
  }).forEach((item) => {
    md.use(item.plugin, item.options);
  });

  const userDefHighlight = md.options.highlight;

  md.set({
    highlight: (str, language, attrs) => {
      const codeInfo = parseCodeBlockInfo(language, attrs);
      const { attrs: codeAttrs, language: codeLanguage, lineHighlightRanges } = codeInfo;
      let codeHtml = '';

      if (userDefHighlight) {
        const result = userDefHighlight(str, codeLanguage, codeAttrs);
        if (result) {
          const customCodeHighlight = prepareCustomCodeHighlight(result, str, {
            lineHighlightRanges,
            showLineNumber: showCodeRowNumberRef.value
          });
          if (customCodeHighlight.shouldReturnDirectly) {
            return customCodeHighlight.html;
          }

          codeHtml = customCodeHighlight.html;
        }
      }

      if (!codeHtml) {
        // 不高亮或者没有实例，返回默认
        if (!props.noHighlight && hljsRef.value) {
          const hljsLang = hljsRef.value.getLanguage(codeLanguage);
          if (hljsLang) {
            codeHtml = hljsRef.value.highlight(str, {
              language: codeLanguage,
              ignoreIllegals: true
            }).value;
          } else if (!codeLanguage) {
            codeHtml = hljsRef.value.highlightAuto(str).value;
          } else {
            // 显式声明但未注册的语言按纯文本展示，避免自动探测遍历所有语法阻塞预览。
            codeHtml = md.utils.escapeHtml(str);
          }
        } else {
          codeHtml = md.utils.escapeHtml(str);
        }
      }

      const escapedLanguage = md.utils.escapeHtml(codeLanguage);

      let codeSpan = `<span class="${prefix}-code-block">${codeHtml.replace(/^\n+|\n+$/g, '')}</span>`;

      if (showCodeRowNumberRef.value || lineHighlightRanges.length) {
        codeSpan = generateCodeBlock(codeHtml, str, {
          lineHighlightRanges,
          showLineNumber: showCodeRowNumberRef.value
        });
      }

      return `<pre><code class="language-${escapedLanguage}" language="${escapedLanguage}">${codeSpan}</code></pre>`;
    }
  });

  // if (!props.previewOnly) {
  initLineNumber(md);
  // }

  // 文章节点的key
  const key = ref(`_article-key_${randomId()}`);

  const renderMarkdown = (source: string) => {
    headsRef.value = [];
    return props.sanitize(md.render(source, { srcLines: source.split('\n') }));
  };

  const html = ref(renderMarkdown(props.modelValue));
  const renderedSource = ref(props.modelValue);

  // 保存可以编译尚未展示的 Markdown，但不能改动当前预览及目录的状态。
  const renderForSave = (source: string) => {
    const previewHeads = headsRef.value;
    try {
      return renderMarkdown(source);
    } finally {
      headsRef.value = previewHeads;
    }
  };

  // 存储每次mermaid更新后，需要清除的绑定事件
  let clearZoomMermaidEvents = () => {};
  let clearCopyMermaidEvents = () => {};
  // mermaid相关操作统一处理
  const handleMermaidActions = () => {
    const mermaidEles = rootRef.value?.querySelectorAll<HTMLElement>(
      `#${editorId} p.${prefix}-mermaid:not([data-closed=false])`
    );
    clearCopyMermaidEvents();
    clearCopyMermaidEvents = copyMermaid(mermaidEles, {
      customIcon: customIconRef.value
    });
    if (editorExtensions.mermaid?.enableZoom) {
      clearZoomMermaidEvents();
      clearZoomMermaidEvents = zoomMermaid(mermaidEles, {
        customIcon: customIconRef.value
      });
    }
  };

  const updatedTodo = () => {
    props.onHtmlChanged(html.value);
    // 传递标题
    props.onGetCatalog(headsRef.value);
    // 生成目录
    bus.emit(editorId, CATALOG_CHANGED, headsRef.value);

    void nextTick(() => {
      void replaceMermaid().then(handleMermaidActions);

      void replaceEcharts();
    });
  };

  const markHtml = () => {
    html.value = renderMarkdown(props.modelValue);
    renderedSource.value = props.modelValue;
  };

  const needReRender = computed<boolean>(() => {
    return (props.noKatex || !!katexRef.value) && (props.noHighlight || !!hljsRef.value);
  });

  // 语言和清洗策略都会影响生成的 HTML，即使 Markdown 未变化也要重新编译。
  watch(
    [
      toRef(props, 'modelValue'),
      toRef(props, 'sanitize'),
      needReRender,
      reRenderRef,
      languageRef,
      showCodeRowNumberRef
    ],
    (_value, _oldValue, onCleanup) => {
      const timer = window.setTimeout(
        () => {
          markHtml();
        },
        previewOnly ? 0 : editorConfig.renderDelay
      );

      // 连续输入或配置切换时取消上一轮延迟编译，避免堆积重复的 Markdown 渲染。
      onCleanup(() => {
        clearTimeout(timer);
      });
    }
  );

  watch(
    () => setting.value.preview,
    () => {
      if (setting.value.preview) {
        // 生成目录
        void nextTick(() => {
          void replaceMermaid().then(handleMermaidActions);

          void replaceEcharts();

          bus.emit(editorId, CATALOG_CHANGED, headsRef.value);
        });
      }
    }
  );

  watch([html, reRenderEcharts, key], () => {
    updatedTodo();
  });

  onMounted(updatedTodo);

  const provideSaveRenderer = (receive: (render: typeof renderForSave) => void) => {
    receive(renderForSave);
  };

  onMounted(() => {
    bus.on(editorId, {
      name: GET_SAVE_RENDERER,
      callback: provideSaveRenderer
    });
  });

  // 添加目录主动触发接收监听
  onMounted(() => {
    bus.on(editorId, {
      name: PUSH_CATALOG,
      callback() {
        bus.emit(editorId, CATALOG_CHANGED, headsRef.value);
      }
    });

    bus.on(editorId, {
      name: RERENDER,
      callback: () => {
        // 强制更新节点
        invalidateMermaid();
        key.value = `_article-key_${randomId()}`;
        markHtml();
      }
    });
  });

  onBeforeUnmount(() => {
    bus.remove(editorId, GET_SAVE_RENDERER, provideSaveRenderer);
    clearZoomMermaidEvents();
    clearCopyMermaidEvents();
  });

  return { html, key, renderedSource };
};

export default useMarkdownIt;
