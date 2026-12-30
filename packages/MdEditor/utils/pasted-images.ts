import { markdownLanguage } from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import type { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import type CodeMirrorUt from '~/layouts/Content/codemirror';
import type { UploadImgCallBack, UploadImgEvent } from '~/type';
import { uploadedImagesMarkdown } from '~/utils/content-help';

interface ImageDestination {
  from: number;
  to: number;
  url: string;
}

/** 保留剪贴板中的原始位置，跳过普通链接、代码块、行内代码和图片描述。 */
const getPastedImageUrls = (source: string): ImageDestination[] => {
  const destinations: ImageDestination[] = [];
  if (!source.includes('![')) return destinations;

  markdownLanguage.parser.parse(source).iterate({
    enter(node) {
      if (node.name !== 'Image') return;

      const url = node.node.getChild('URL');
      if (url) {
        // 尖括号是 Markdown 定界符，不传给转换函数。
        const offset = source[url.from] === '<' ? 1 : 0;
        const from = url.from + offset;
        const to = url.to - offset;
        if (to > from) destinations.push({ from, to, url: source.slice(from, to) });
      }
      return false;
    }
  });
  return destinations;
};

// 在选区起点补全图片语法，防止同一行前面的图片让普通链接被误判。
const isPastingImageUrl = (lineStart: string) => {
  if (!lineStart.includes('![') || !/\(\s*$/.test(lineStart)) return false;
  const placeholder = '__md_editor_paste__';
  return getPastedImageUrls(lineStart + placeholder + ')').some(
    ({ from }) => from === lineStart.length
  );
};

// 剪贴板里的编辑器元数据是可选提示。无法解析时仍然交给原生纯文本粘贴。
export const getCodeLanguage = (clipboard: DataTransfer) => {
  const data = clipboard.getData('vscode-editor-data');
  if (!data) return;
  try {
    const mode = JSON.parse(data)?.mode;
    if (typeof mode === 'string') return mode;
  } catch {
    return;
  }
};

export const isInCode = (state: EditorState) => {
  const pos = state.selection.main.from;
  // 工具栏刚插入的空行内代码尚未被解析器识别为 InlineCode。
  if (pos > 0 && state.doc.sliceString(pos - 1, pos + 1) === '``') return true;
  let node = syntaxTree(state).resolve(pos, -1);
  while (node.parent) {
    if (node.name === 'CodeBlock') return true;
    if (node.name === 'InlineCode') return pos < node.to;
    if (node.name === 'FencedCode') {
      // 光标位于块末尾时，只有已输入独立的结束标记，才算离开代码块。
      return (
        pos < node.to ||
        node.lastChild?.name !== 'CodeMark' ||
        node.firstChild?.to === node.to
      );
    }
    node = node.parent;
  }
  return false;
};

/** 转换期间跟随文档变更移动原选区。已被改写的选区不能再用迟到的结果覆盖。 */
export const imagePasteTracker = ViewPlugin.define(() => {
  const pending = new Set<{ selection: EditorSelection }>();
  return {
    pending,
    update({ changes, docChanged }: ViewUpdate) {
      if (!docChanged) return;
      for (const paste of pending) {
        // touchesRange 也会命中紧邻选区的插入。只取消真正改写原内容的操作，
        // 其余交给 SelectionRange.map，把左右边界新增的文本留在选区外。
        let changed = false;
        changes.iterChangedRanges((start, end) => {
          changed ||= paste.selection.ranges.some(
            ({ from, to }) => start < to && end > from
          );
        }, true);
        if (changed) pending.delete(paste);
        else paste.selection = paste.selection.map(changes);
      }
    },
    destroy() {
      pending.clear();
    }
  };
});

/** 文件上传、裁剪和图片地址转换都在开始时绑定文档和选区，完成时只允许写入一次。 */
const trackImageInsert = (editor: CodeMirrorUt, editorId: string) => {
  const { view } = editor;
  const pending = view.plugin(imagePasteTracker)?.pending;
  const editable = () => !view.state.readOnly && view.state.facet(EditorView.editable);
  if (!pending || !editable()) return;

  const paste = { selection: view.state.selection };
  pending.add(paste);
  return (text: string) => {
    if (pending.delete(paste) && text && editable()) {
      // 与原生粘贴一致，继续输入时应追加内容，不能覆盖刚插入的图片或整段文稿。
      editor.replaceSelectedText(text, { select: false }, editorId, paste.selection);
    }
  };
};

export const uploadImages = async (
  editor: CodeMirrorUt | null | undefined,
  editorId: string,
  files: File[],
  upload?: UploadImgEvent,
  done?: () => void
) => {
  const insert = editor && upload && files.length && trackImageInsert(editor, editorId);
  if (!insert || !upload) {
    done?.();
    return;
  }

  // 上传失败、选区失效、切换文档时也要结束裁剪弹窗的等待状态。
  let finished = false;
  const finish: UploadImgCallBack = (urls) => {
    if (finished) return;
    finished = true;
    try {
      insert(uploadedImagesMarkdown(urls));
    } finally {
      done?.();
    }
  };
  try {
    // 接口允许同步回调，实际调用方也可能返回上传请求的 Promise。
    await Promise.resolve(upload(files, finish));
  } catch (error) {
    finish([]);
    console.error(error);
  }
};

export const handleImagePaste = (
  event: ClipboardEvent,
  editor: CodeMirrorUt,
  editorId: string,
  source: string,
  transform: (url: string) => string | Promise<string>
) => {
  // 剪贴板无纯文本内容时不按图片地址拦截或调用转换函数。
  if (!source) return false;
  const { view } = editor;
  const { state } = view;
  const { from } = state.selection.main;
  const lineStart = state.doc.sliceString(state.doc.lineAt(from).from, from);
  if (!source.includes('![') && !lineStart.includes('![')) return false;

  const destinations = isPastingImageUrl(lineStart)
    ? [{ from: 0, to: source.length, url: source }]
    : getPastedImageUrls(source);
  if (!destinations.length) return false;

  event.preventDefault();
  const insert = trackImageInsert(editor, editorId);
  if (!insert) return true;

  // 任一转换抛错或拒绝时整段回退，避免吞掉粘贴内容或只替换部分地址。
  void Promise.all(destinations.map(async ({ url }) => transform(url))).then(
    (urls) => {
      let start = 0;
      const parts = destinations.map(({ from, to }, index) => {
        const part = source.slice(start, from) + urls[index];
        start = to;
        return part;
      });
      insert(parts.join('') + source.slice(start));
    },
    (error) => {
      console.error(error);
      insert(source);
    }
  );
  return true;
};
