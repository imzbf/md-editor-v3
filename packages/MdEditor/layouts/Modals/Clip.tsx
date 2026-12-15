import {
  defineComponent,
  PropType,
  inject,
  ref,
  reactive,
  nextTick,
  ComputedRef,
  watch,
  Ref,
  toRef
} from 'vue';
import Icon from '~/components/Icon';
import Modal from '~/components/Modal';
import { globalConfig, prefix } from '~/config';
import { ERROR_CATCHER, UPLOAD_IMAGE } from '~/static/event-name';
import { StaticTextDefaultValue } from '~/type';
import { base642File } from '~/utils';
import { getGlobalExtension } from '~/utils/dom';
import bus from '~/utils/event-bus';

const props = {
  visible: {
    type: Boolean as PropType<boolean>,
    default: false
  },
  onCancel: {
    type: Function as PropType<() => void>,
    default: () => {}
  },
  onOk: {
    type: Function as PropType<(data?: any) => void>,
    default: () => {}
  }
};

export default defineComponent({
  name: `${prefix}-modal-clip`,
  props,
  setup(props) {
    const ult = inject('usedLanguageText') as ComputedRef<StaticTextDefaultValue>;
    const editorId = inject('editorId') as string;
    const rootRef = inject('rootRef') as Ref<HTMLDivElement>;
    // 传递下来的图片裁剪构造函数
    let Cropper = globalConfig.editorExtensions.cropper!.instance;

    const uploadRef = ref();
    const uploadImgRef = ref();

    // 预览框
    const previewTargetRef = ref();

    const data = reactive({
      cropperInited: false,
      imgSelected: false,
      imgSrc: '',
      // 是否全屏
      isFullscreen: false
    });

    let cropper: any = null;

    watch(
      () => props.visible,
      () => {
        // 显示时构建实例及监听事件
        if (props.visible && !data.cropperInited) {
          const globalCropper = getGlobalExtension('Cropper');
          if (!Cropper && typeof globalCropper === 'function') {
            Cropper = globalCropper;
          }

          // 直接定义onchange，防止创建新的实例时遗留事件
          (uploadRef.value as HTMLInputElement).onchange = () => {
            const CropperConstructor = Cropper || getGlobalExtension('Cropper');
            if (typeof CropperConstructor !== 'function') {
              bus.emit(editorId, ERROR_CATCHER, {
                name: 'Cropper',
                message: 'Cropper is undefined'
              });
              return;
            }
            Cropper = CropperConstructor;

            const fileList = (uploadRef.value as HTMLInputElement).files || [];

            // 切换模式
            data.imgSelected = true;

            if (fileList?.length > 0) {
              const fileReader = new FileReader();

              fileReader.onload = (e: any) => {
                data.imgSrc = e.target.result;
              };

              fileReader.readAsDataURL(fileList[0]);
            }
          };
        }
      }
    );

    // 图片选择变化时，清除cropper残留样式
    watch(
      () => [data.imgSelected],
      () => {
        previewTargetRef.value.style = '';
      }
    );

    // 全屏变化时，清理cropper
    watch([toRef(() => data.isFullscreen), toRef(() => data.imgSrc)], () => {
      if (data.imgSrc) {
        void nextTick(() => {
          cropper?.destroy();
          previewTargetRef.value.style = '';

          if (uploadImgRef.value && typeof Cropper === 'function') {
            cropper = new Cropper(uploadImgRef.value, {
              viewMode: 2,
              preview: (
                rootRef.value.getRootNode() as Document | ShadowRoot
              ).querySelector(`.${prefix}-clip-preview-target`)
              // aspectRatio: 16 / 9,
            });
          }
        });
      }
    });

    const reset = () => {
      cropper.clear();
      cropper.destroy();
      cropper = null;
      (uploadRef.value as HTMLInputElement).value = '';
      data.imgSelected = false;
      data.imgSrc = '';
    };

    const handleAdjust = (val: boolean) => {
      data.isFullscreen = val;
    };

    return () => (
      <Modal
        class={`${prefix}-modal-clip`}
        title={ult.value.clipModalTips?.title}
        visible={props.visible}
        onClose={props.onCancel}
        showAdjust
        isFullscreen={data.isFullscreen}
        onAdjust={handleAdjust}
        width="668px"
        height="421px"
      >
        <div class={`${prefix}-form-item ${prefix}-clip`}>
          <div class={`${prefix}-clip-main`}>
            {data.imgSelected ? (
              <div class={`${prefix}-clip-cropper`}>
                <img
                  src={data.imgSrc}
                  ref={uploadImgRef}
                  style={{ display: 'none' }}
                  alt=""
                />
                <div class={`${prefix}-clip-delete`} onClick={reset}>
                  <Icon name="delete" />
                </div>
              </div>
            ) : (
              <button
                class={`${prefix}-clip-upload`}
                type="button"
                onClick={() => {
                  (uploadRef.value as HTMLInputElement).click();
                }}
                aria-label={ult.value.imgTitleItem?.upload}
              >
                <Icon name="upload" />
              </button>
            )}
          </div>
          <div class={`${prefix}-clip-preview`}>
            <div class={`${prefix}-clip-preview-target`} ref={previewTargetRef}></div>
          </div>
        </div>
        <div class={`${prefix}-form-item`}>
          <button
            class={`${prefix}-btn`}
            type="button"
            onClick={() => {
              if (cropper) {
                const cvs: HTMLCanvasElement = cropper.getCroppedCanvas();
                bus.emit(
                  editorId,
                  UPLOAD_IMAGE,
                  [base642File(cvs.toDataURL('image/png'))],
                  props.onOk
                );

                reset();
              }
            }}
          >
            {ult.value.clipModalTips?.buttonUpload || ult.value.linkModalTips?.buttonOK}
          </button>
        </div>
        <input
          ref={uploadRef}
          accept="image/*"
          type="file"
          multiple={false}
          style={{ display: 'none' }}
          aria-hidden="true"
        />
      </Modal>
    );
  }
});
