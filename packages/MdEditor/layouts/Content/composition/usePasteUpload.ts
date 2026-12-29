import { ShallowRef, inject, onMounted, onBeforeUnmount } from 'vue';
import CodeMirrorUt from '../codemirror';
import { ContentProps } from '../props';
import { UPLOAD_IMAGE } from '~/static/event-name';
import bus from '~/utils/event-bus';
import {
  getCodeLanguage,
  handleImagePaste,
  isInCode,
  uploadImages
} from '~/utils/pasted-images';
import { emitReplace } from '~/utils/replace';

/**
 * 处理粘贴板
 */
const usePasteUpload = (
  props: ContentProps,
  codeMirrorUt: ShallowRef<CodeMirrorUt | undefined>
) => {
  const editorId = inject('editorId') as string;

  const upload = (files: File[], done?: () => void) => {
    void uploadImages(codeMirrorUt.value, editorId, files, props.onUploadImg, done);
  };
  onMounted(() => bus.on(editorId, { name: UPLOAD_IMAGE, callback: upload }));
  onBeforeUnmount(() => bus.remove(editorId, UPLOAD_IMAGE, upload));

  // 粘贴板上传
  const pasteHandler = (e: ClipboardEvent) => {
    if (!e.clipboardData) {
      return;
    }

    // 处理图片文件
    const { files } = e.clipboardData;
    const images = Array.from(files).filter((file) => {
      return /image\/.*/.test(file.type);
    });

    if (images.length > 0) {
      bus.emit(editorId, UPLOAD_IMAGE, images);

      e.preventDefault();
      return;
    }
    const targetValue = e.clipboardData.getData('text/plain');

    // 只有非图片文件时没有可粘贴的内容，避免选中的文本被清空
    if (files.length > 0 && !targetValue) {
      e.preventDefault();
      return;
    }

    const editor = codeMirrorUt.value;
    // 代码上下文交给 CodeMirror 原样粘贴，避免转换示例图片或再次包裹围栏。
    if (!editor || isInCode(editor.view.state)) return;
    if (handleImagePaste(e, editor, editorId, targetValue, props.transformImgUrl)) {
      return;
    }

    // 识别vscode代码
    const mode = props.autoDetectCode && getCodeLanguage(e.clipboardData);
    if (mode) {
      emitReplace(editorId, {
        direct: 'code',
        params: {
          mode,
          text: targetValue
        }
      });

      e.preventDefault();
      return;
    }
  };

  return pasteHandler;
};

export default usePasteUpload;
