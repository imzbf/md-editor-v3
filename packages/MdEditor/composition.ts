import { deepClone, deepMerge } from '@vavt/util';
import {
  reactive,
  watch,
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  Ref,
  useId,
  ComputedRef
} from 'vue';
import { ContentExposeParam } from './layouts/Content/type';
import { CDN_IDS } from './static';
import { prefix, staticTextDefault, codeCss, globalConfig } from '~/config';
import {
  CHANGE_CATALOG_VISIBLE,
  CHANGE_FULL_SCREEN,
  ON_SAVE,
  PAGE_FULL_SCREEN_CHANGED,
  FULL_SCREEN_CHANGED,
  PREVIEW_CHANGED,
  HTML_PREVIEW_CHANGED,
  CATALOG_VISIBLE_CHANGED,
  GET_SAVE_RENDERER,
  ERROR_CATCHER,
  RERENDER,
  EVENT_LISTENER,
  PREVIEW_ONLY_CHANGED
} from '~/static/event-name';
import {
  InnerError,
  SettingType,
  ExposeParam,
  UpdateSetting,
  MdPreviewProps,
  FocusOption,
  StaticTextDefaultValue,
  EditorProps,
  EditorContext
} from '~/type';
import { appendHandler, lockBodyScroll } from '~/utils/dom';
import bus from '~/utils/event-bus';
import { preloadFullscreen, registerFullscreen } from '~/utils/fullscreen';
import { emitReplace } from '~/utils/replace';

/**
 * 处理保存逻辑，主要是需要异步返回编译后的html
 *
 * @param props
 * @param context
 */
export const useOnSave = (
  props: EditorProps,
  context: EditorContext,
  options: { editorId: string }
) => {
  const { editorId } = options;

  onMounted(() => {
    bus.on(editorId, {
      name: ON_SAVE,
      callback() {
        // 保存的 Markdown 和编译结果必须来自同一份快照。预览防抖会跳过中间
        // 文本，不能再等待下一次预览编译完成事件。
        const markdown = props.modelValue;
        const htmlPromise = new Promise<string>((resolve, reject) => {
          const request: { render?: (source: string) => string } = {};
          bus.emit(editorId, GET_SAVE_RENDERER, (render: (source: string) => string) => {
            request.render = render;
          });

          if (!request.render) {
            reject(new Error('Save renderer is unavailable.'));
            return;
          }

          resolve(request.render(markdown));
        });

        if (props.onSave) {
          props.onSave(markdown, htmlPromise);
        } else {
          context.emit('onSave', markdown, htmlPromise);
        }
      }
    });
  });
};

export interface ProvideOptions {
  rootRef: Ref<HTMLDivElement | undefined>;
  editorId: string;
  setting: SettingType;
  updateSetting: UpdateSetting;
  catalogVisible: Ref<boolean>;
  defToolbars: ComputedRef<any>;
}

/**
 * 抽离预览组件需要提供的组件全局属性
 *
 * @param props 预览组件的props
 */
export const useProvidePreview = (
  props: MdPreviewProps,
  {
    editorId,
    rootRef,
    setting
  }: Partial<Pick<ProvideOptions, 'editorId' | 'rootRef' | 'setting'>>
) => {
  const hljsUrls = globalConfig.editorExtensions.highlight;
  const hljsAttrs = globalConfig.editorExtensionsAttrs.highlight;

  provide('editorId', editorId);

  // 提供一个顶层元素的引用
  provide('rootRef', rootRef);

  provide(
    'theme',
    computed(() => props.theme)
  );

  provide(
    'language',
    computed(() => props.language)
  );

  // 注入高亮src
  provide(
    'highlight',
    computed(() => {
      // 链接
      const { js: jsUrl } = hljsUrls!;
      const cssList = {
        ...codeCss,
        ...hljsUrls!.css
      };

      // 属性
      const { js: jsAttrs, css: cssAttrs = {} } = hljsAttrs || {};

      const _theme =
        props.codeStyleReverse && props.codeStyleReverseList.includes(props.previewTheme)
          ? 'dark'
          : props.theme;

      // 找到对应代码主题的链接和属性
      const codeCssHref = cssList[props.codeTheme]
        ? cssList[props.codeTheme][_theme]
        : codeCss.atom[_theme];

      const codeCssAttrs =
        cssList[props.codeTheme] && cssAttrs[props.codeTheme]
          ? cssAttrs[props.codeTheme][_theme]
          : cssAttrs['atom']
            ? cssAttrs['atom'][_theme]
            : {};

      return {
        js: {
          src: jsUrl,
          ...jsAttrs
        },
        css: {
          href: codeCssHref,
          ...codeCssAttrs
        }
      };
    })
  );

  // 注入代码行号控制
  provide('showCodeRowNumber', props.showCodeRowNumber);

  // 注入语言设置
  const usedLanguageText = computed((): StaticTextDefaultValue => {
    const allText: { [key: string]: StaticTextDefaultValue } = {
      ...staticTextDefault,
      ...globalConfig.editorConfig.languageUserDefined
    };

    return deepMerge(
      deepClone(staticTextDefault['en-US']),
      allText[props.language] || {}
    );
  });

  provide('usedLanguageText', usedLanguageText);

  // 提供预览主题
  provide(
    'previewTheme',
    computed(() => props.previewTheme)
  );

  // 自定义的图标和默认的结合
  provide(
    'customIcon',
    computed(() => props.customIcon)
  );

  provide(
    'setting',
    computed(() => {
      return setting
        ? {
            // setting是reactive，不转化是可以直接赋值的
            ...setting
          }
        : {
            preview: true,
            htmlPreview: false,
            previewOnly: false,
            pageFullscreen: false,
            fullscreen: false
          };
    })
  );

  return { editorId };
};

/**
 * 向下提供部分公共参数
 *
 * @param props
 */
export const useProvide = (props: EditorProps, options: ProvideOptions) => {
  // tab=2space
  provide('tabWidth', props.tabWidth);

  provide(
    'disabled',
    computed(() => props.disabled)
  );

  // 内容写入入口统一使用组合状态，CodeMirror 本身仍分别处理 disabled
  // 与 readOnly，以保留只读状态下选中、复制文本的能力。
  provide(
    'contentDisabled',
    computed(() => props.disabled || props.readOnly)
  );

  provide(
    'showToolbarName',
    computed(() => props.showToolbarName)
  );

  provide('noUploadImg', props.noUploadImg);

  provide(
    'tableShape',
    computed(() => props.tableShape)
  );

  provide('noPrettier', props.noPrettier);

  provide(
    'codeTheme',
    computed(() => props.codeTheme)
  );

  provide('updateSetting', options.updateSetting);

  provide(
    'catalogVisible',
    computed(() => options.catalogVisible.value)
  );

  provide('defToolbars', options.defToolbars);

  provide(
    'floatingToolbars',
    computed(() => props.floatingToolbars)
  );

  return useProvidePreview(props, options);
};

/**
 * 抽离预览组件需要嵌入的脚本
 *
 * @param props 预览组件的props
 */
// export const useExpansionPreview = (props: MdPreviewProps) => {};

/**
 * 插入编辑器支持的扩展外链
 *
 * @param props
 */
export const useExpansion = (props: EditorProps) => {
  // 这部分内容只配置，不需要响应式更新
  const { noPrettier, noUploadImg } = props;

  const { editorExtensions, editorExtensionsAttrs } = globalConfig;

  // 判断是否需要插入prettier标签
  const noPrettierScript = noPrettier || editorExtensions.prettier!.prettierInstance;

  // 判断是否需要插入prettier markdown扩展标签
  const noParserMarkdownScript =
    noPrettier || editorExtensions.prettier!.parserMarkdownInstance;

  // 判断是否需要插入裁剪图片标签
  const noCropperScript = noUploadImg || editorExtensions.cropper!.instance;

  onMounted(() => {
    // 非仅预览模式才添加扩展
    if (!noCropperScript) {
      // 裁剪图片
      const { js = {}, css = {} } = editorExtensionsAttrs.cropper || {};

      appendHandler('link', {
        ...css,
        rel: 'stylesheet',
        href: editorExtensions.cropper!.css,
        id: CDN_IDS.croppercss
      });
      appendHandler('script', {
        ...js,
        src: editorExtensions.cropper!.js,
        id: CDN_IDS.cropperjs
      });
    }

    if (!noPrettierScript) {
      const { standaloneJs = {} } = editorExtensionsAttrs.prettier || {};

      appendHandler('script', {
        ...standaloneJs,
        src: editorExtensions.prettier!.standaloneJs,
        id: CDN_IDS.prettier
      });
    }

    if (!noParserMarkdownScript) {
      const { parserMarkdownJs = {} } = editorExtensionsAttrs.prettier || {};

      appendHandler('script', {
        ...parserMarkdownJs,
        src: editorExtensions.prettier!.parserMarkdownJs,
        id: CDN_IDS.prettierMD
      });
    }
  });

  // useExpansionPreview(props);
};

/**
 * 错误收集
 *
 * @param props
 * @param context
 */
export const useErrorCatcher = (
  props: EditorProps,
  context: EditorContext,
  options: {
    editorId: string;
  }
) => {
  const { editorId } = options;

  onMounted(() => {
    bus.on(editorId, {
      name: ERROR_CATCHER,
      callback: (err: InnerError) => {
        props.onError?.(err);
        context.emit('onError', err);
      }
    });
  });
};

/** 收集整理公共配置 */
export const useConfig = (
  props: EditorProps
): [setting: SettingType, updateSetting: UpdateSetting] => {
  // ----编辑器设置----
  const setting = reactive<SettingType>({
    pageFullscreen: props.pageFullscreen,
    fullscreen: false,
    preview: props.preview,
    htmlPreview: props.preview ? false : props.htmlPreview,
    previewOnly: false
  });

  let previewOnlyFallback = false;

  const updateSetting: UpdateSetting = (k, v) => {
    const realValue = v === undefined ? !setting[k] : v;

    switch (k) {
      case 'preview': {
        // 关闭未展示的预览时，不影响另一个预览
        if (realValue || setting.preview) {
          setting.htmlPreview = false;
          setting.previewOnly = false;
        }

        break;
      }

      case 'htmlPreview': {
        if (realValue || setting.htmlPreview) {
          setting.preview = false;
          setting.previewOnly = false;
        }

        break;
      }

      case 'previewOnly': {
        if (realValue === setting.previewOnly) return;

        if (realValue) {
          // 仅预览模式临时开启的预览，在退出时才需要还原。
          previewOnlyFallback = !setting.preview && !setting.htmlPreview;
          if (previewOnlyFallback) {
            setting.preview = true;
          }
        } else if (previewOnlyFallback) {
          setting.preview = false;
        }

        break;
      }
    }

    setting[k] = realValue;
  };

  let releaseBodyScroll: (() => void) | undefined;

  const adjustBody = () => {
    if (setting.pageFullscreen || setting.fullscreen) {
      releaseBodyScroll ??= lockBodyScroll();
    } else {
      releaseBodyScroll?.();
      releaseBodyScroll = undefined;
    }
  };

  watch(() => setting.pageFullscreen || setting.fullscreen, adjustBody);
  onMounted(adjustBody);
  onBeforeUnmount(() => releaseBodyScroll?.());

  return [setting, updateSetting];
};

export const useFullscreen = (
  props: EditorProps,
  editorId: string,
  updateSetting: UpdateSetting
) => {
  let dispose: (() => void) | undefined;
  onMounted(() => {
    dispose = registerFullscreen(editorId, updateSetting);
  });
  onBeforeUnmount(() => dispose?.());

  const hasTool = computed(
    () =>
      (props.toolbars.includes('fullscreen') &&
        !props.toolbarsExclude.includes('fullscreen')) ||
      props.floatingToolbars.includes('fullscreen')
  );
  onMounted(() => {
    if (hasTool.value) preloadFullscreen();
  });
  watch(hasTool, (enabled) => {
    if (enabled) preloadFullscreen();
  });
};

/**
 * 目录状态整理
 *
 * @param props
 * @returns
 */
export const useCatalog = (_props: EditorProps, options: { editorId: string }) => {
  const { editorId } = options;
  const catalogShow = ref(false);

  onMounted(() => {
    bus.on(editorId, {
      name: CHANGE_CATALOG_VISIBLE,
      callback: (v: boolean | undefined) => {
        if (v === undefined) {
          catalogShow.value = !catalogShow.value;
        } else {
          catalogShow.value = v;
        }
      }
    });
  });

  return catalogShow;
};

/**
 * 向外暴露属性
 *
 * @param props 组件属性
 * @param ctx vue conext
 * @param catalogVisible 目录显示状态
 * @param setting 内部状态集合
 * @param updateSetting 更新内部集合
 */
export const useExpose = (
  props: EditorProps,
  ctx: EditorContext,
  options: {
    editorId: string;
    catalogVisible: Ref<boolean>;
    setting: SettingType;
    updateSetting: UpdateSetting;
    codeRef: Ref<ContentExposeParam | undefined>;
  }
) => {
  const { editorId, catalogVisible, setting, updateSetting, codeRef } = options;

  watch(
    () => setting.pageFullscreen,
    (newVal) => {
      bus.emit(editorId, PAGE_FULL_SCREEN_CHANGED, newVal);
    }
  );

  watch(
    () => setting.fullscreen,
    (newVal) => {
      bus.emit(editorId, FULL_SCREEN_CHANGED, newVal);
    }
  );

  watch(
    () => setting.preview,
    (newVal) => {
      bus.emit(editorId, PREVIEW_CHANGED, newVal);
    }
  );

  watch(
    () => setting.previewOnly,
    (newVal) => {
      bus.emit(editorId, PREVIEW_ONLY_CHANGED, newVal);
    }
  );

  watch(
    () => setting.htmlPreview,
    (newVal) => {
      bus.emit(editorId, HTML_PREVIEW_CHANGED, newVal);
    }
  );

  watch(catalogVisible, (newVal) => {
    bus.emit(editorId, CATALOG_VISIBLE_CHANGED, newVal);
  });

  const exposeParam: ExposeParam = {
    on(eventName, callBack) {
      switch (eventName) {
        case 'pageFullscreen': {
          bus.on(editorId, {
            name: PAGE_FULL_SCREEN_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }
        case 'fullscreen': {
          bus.on(editorId, {
            name: FULL_SCREEN_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }

        case 'preview': {
          bus.on(editorId, {
            name: PREVIEW_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }

        case 'previewOnly': {
          bus.on(editorId, {
            name: PREVIEW_ONLY_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }

        case 'htmlPreview': {
          bus.on(editorId, {
            name: HTML_PREVIEW_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }

        case 'catalog': {
          bus.on(editorId, {
            name: CATALOG_VISIBLE_CHANGED,
            callback(status: boolean) {
              callBack(status);
            }
          });

          break;
        }

        default: {
          //
        }
      }
    },
    togglePageFullscreen(status) {
      updateSetting('pageFullscreen', status);
    },
    toggleFullscreen(status) {
      bus.emit(editorId, CHANGE_FULL_SCREEN, status);
    },
    togglePreview(status) {
      updateSetting('preview', status);
    },
    togglePreviewOnly(status) {
      updateSetting('previewOnly', status);
    },
    toggleHtmlPreview(status) {
      updateSetting('htmlPreview', status);
    },
    toggleCatalog(status) {
      bus.emit(editorId, CHANGE_CATALOG_VISIBLE, status);
    },
    triggerSave() {
      bus.emit(editorId, ON_SAVE);
    },
    insert(generate) {
      emitReplace(editorId, {
        direct: 'universal',
        params: { generate },
        source: 'programmatic'
      });
    },
    focus(options: FocusOption) {
      codeRef.value?.focus(options);
    },
    rerender() {
      bus.emit(editorId, RERENDER);
    },
    getSelectedText() {
      return codeRef.value?.getSelectedText();
    },
    resetHistory() {
      codeRef.value?.resetHistory();
    },
    domEventHandlers(handlers) {
      bus.emit(editorId, EVENT_LISTENER, handlers);
    },
    execCommand(direct) {
      emitReplace(editorId, { direct, source: 'programmatic' });
    },
    getEditorView() {
      return codeRef.value?.getEditorView();
    }
  };

  ctx.expose(exposeParam);
};

export const useEditorId = (props: MdPreviewProps) => {
  const defaultId = useId();
  return props.id || props.editorId || `${prefix}-${defaultId}`;
};
