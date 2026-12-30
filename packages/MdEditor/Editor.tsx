import {
  computed,
  defineComponent,
  getCurrentInstance,
  onBeforeUnmount,
  reactive,
  ref
} from 'vue';
import {
  useOnSave,
  useProvide,
  useExpansion,
  useConfig,
  useCatalog,
  useExpose,
  useErrorCatcher,
  useEditorId,
  useFullscreen
} from './composition';
import { ContentExposeParam } from './layouts/Content/type';
import { editorProps as props, editorEmits as emits } from './props';
import { prefix } from '~/config';
import Content from '~/layouts/Content';
import Footer from '~/layouts/Footer';
import ToolBar from '~/layouts/Toolbar';
import { EditorContext, HeadList, UploadImgEvent } from '~/type';
import bus from '~/utils/event-bus';

import { getSlot } from '~/utils/vue-tsx';

const Editor = defineComponent({
  name: 'MdEditorV3',
  props,
  emits,
  setup(props, ctx: EditorContext) {
    const { noKatex, noMermaid, noHighlight } = props;

    const state = reactive({
      scrollAuto: props.scrollAuto
    });

    const rootRef = ref<HTMLDivElement>();
    const codeRef = ref<ContentExposeParam>();

    const defToolbars = computed(() => getSlot({ props, ctx }, 'defToolbars'));
    const defFooters = computed(() => getSlot({ props, ctx }, 'defFooters'));

    const editorId = useEditorId(props);

    // 部分配置重构
    const [setting, updateSetting] = useConfig(props);
    // 原生全屏生命周期与按需加载
    useFullscreen(props, editorId, updateSetting);
    // 目录状态
    const catalogVisible = useCatalog(props, { editorId });
    // 快捷键监听
    useOnSave(props, ctx, {
      editorId
    });
    // 插入扩展的外链
    useExpansion(props);
    // 错误捕获
    useErrorCatcher(props, ctx, {
      editorId
    });
    // 向外暴露属性
    useExpose(props, ctx, {
      editorId,
      catalogVisible,
      setting,
      updateSetting,
      codeRef
    });

    // provide 部分
    useProvide(props, {
      rootRef,
      editorId,
      setting,
      updateSetting,
      catalogVisible,
      defToolbars
    });

    // 卸载组件前清空全部事件监听
    onBeforeUnmount(() => {
      bus.clear(editorId);
    });

    const handleUpdateModelValue = (value: string) => {
      ctx.emit('update:modelValue', value);
    };

    const handleChange = (value: string) => {
      props.onChange?.(value);
      ctx.emit('onChange', value);
    };

    const handleHtmlChanged = (html: string) => {
      props.onHtmlChanged?.(html);
      ctx.emit('onHtmlChanged', html);
    };

    const handleGetCatalog = (list: HeadList[]) => {
      props.onGetCatalog?.(list);
      ctx.emit('onGetCatalog', list);
    };

    const instance = getCurrentInstance();
    const handleUploadImg: UploadImgEvent = (files, callback) => {
      if (props.onUploadImg) return props.onUploadImg(files, callback);
      // 未绑定 @onUploadImg 时无人会回调，及时释放待上传的原始选区。
      // Vue 3 emit 对非 update: 事件仅匹配 onOnUploadImg / onOnUploadImgOnce，不会匹配连字符键 onOn-upload-img。
      const listeners = instance?.vnode.props;
      if (!listeners?.onOnUploadImg && !listeners?.onOnUploadImgOnce) {
        callback([]);
        return;
      }
      ctx.emit('onUploadImg', files, callback);
    };

    const handleBlur = (e: FocusEvent) => {
      props.onBlur?.(e);
      ctx.emit('onBlur', e);
    };

    const handleFocus = (e: FocusEvent) => {
      props.onFocus?.(e);
      ctx.emit('onFocus', e);
    };

    const handleInput = (e: Event) => {
      props.onInput?.(e);
      ctx.emit('onInput', e);
    };

    const handleDrop = (e: DragEvent) => {
      props.onDrop?.(e);
      ctx.emit('onDrop', e);
    };

    const handleInputBoxWidthChange = (width: string) => {
      props.onInputBoxWidthChange?.(width);
      ctx.emit('onInputBoxWidthChange', width);
    };

    const handleRemount = () => {
      props.onRemount?.();
      ctx.emit('onRemount');
    };

    const handleScrollAutoChange = (v: boolean) => {
      state.scrollAuto = v;
    };

    return () => {
      return (
        <div
          id={editorId}
          class={[
            prefix,
            props.class,
            setting.fullscreen || setting.pageFullscreen ? `${prefix}-fullscreen` : ''
          ]}
          data-theme={props.theme}
          style={props.style}
          ref={rootRef}
        >
          {props.toolbars.length > 0 && (
            <ToolBar toolbars={props.toolbars} toolbarsExclude={props.toolbarsExclude} />
          )}
          <Content
            ref={codeRef}
            modelValue={props.modelValue}
            mdHeadingId={props.mdHeadingId}
            noMermaid={noMermaid}
            sanitize={props.sanitize}
            placeholder={props.placeholder}
            noKatex={noKatex}
            scrollAuto={state.scrollAuto}
            formatCopiedText={props.formatCopiedText}
            autofocus={props.autoFocus}
            readonly={props.readOnly}
            maxlength={props.maxLength}
            autoDetectCode={props.autoDetectCode}
            noHighlight={noHighlight}
            // 区别v-model，它在compositionend之前不会触发
            updateModelValue={handleUpdateModelValue}
            onChange={handleChange}
            onUploadImg={handleUploadImg}
            onHtmlChanged={handleHtmlChanged}
            onGetCatalog={handleGetCatalog}
            onBlur={handleBlur}
            onFocus={handleFocus}
            onInput={handleInput}
            completions={props.completions}
            noImgZoomIn={props.noImgZoomIn}
            onDrop={handleDrop}
            inputBoxWidth={props.inputBoxWidth}
            onInputBoxWidthChange={handleInputBoxWidthChange}
            sanitizeMermaid={props.sanitizeMermaid}
            transformImgUrl={props.transformImgUrl}
            codeFoldable={props.codeFoldable}
            autoFoldThreshold={props.autoFoldThreshold}
            onRemount={handleRemount}
            catalogLayout={props.catalogLayout}
            catalogMaxDepth={props.catalogMaxDepth}
            noEcharts={props.noEcharts}
            previewComponent={props.previewComponent}
          />
          {props.footers.length > 0 && (
            <Footer
              modelValue={props.modelValue}
              footers={props.footers}
              defFooters={defFooters.value}
              noScrollAuto={
                (!setting.preview && !setting.htmlPreview) || setting.previewOnly
              }
              scrollAuto={state.scrollAuto}
              onScrollAutoChange={handleScrollAutoChange}
            />
          )}
        </div>
      );
    };
  }
});

export default Editor;
