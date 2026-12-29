import { ShallowRef, inject } from 'vue';
import CodeMirrorUt from '../codemirror';
import { ContentProps } from '../props';
import { ERROR_CATCHER, UPLOAD_IMAGE } from '~/static/event-name';
import bus from '~/utils/event-bus';
import { handleImagePaste } from '~/utils/pasted-images';
import { emitReplace } from '~/utils/replace';

/**
 * 处理粘贴板
 */
const usePasteUpload = (
  props: ContentProps,
  codeMirrorUt: ShallowRef<CodeMirrorUt | undefined>
) => {
  const editorId = inject('editorId') as string;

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
    if (
      editor &&
      handleImagePaste(e, editor, editorId, targetValue, props.transformImgUrl)
    ) {
      return;
    }

    // 识别vscode代码
    if (props.autoDetectCode && e.clipboardData.types.includes('vscode-editor-data')) {
      const vscCoodInfo = JSON.parse(e.clipboardData.getData('vscode-editor-data'));

      emitReplace(editorId, {
        direct: 'code',
        params: {
          mode: vscCoodInfo.mode,
          text: e.clipboardData.getData('text/plain')
        }
      });

      e.preventDefault();
      return;
    }

    if (
      props.maxlength &&
      targetValue.length + props.modelValue.length > props.maxlength
    ) {
      bus.emit(editorId, ERROR_CATCHER, {
        name: 'overlength',
        message: 'The input text is too long',
        data: targetValue
      });
    }
  };

  return pasteHandler;
};

export default usePasteUpload;
