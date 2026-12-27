import { markdownLanguage } from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import type { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import type CodeMirrorUt from '~/layouts/Content/codemirror';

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

const isInCode = (state: EditorState, pos: number) => {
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
        const changed = paste.selection.ranges.some(({ from, to, empty }) => {
          const touched = changes.touchesRange(from, to);
          return empty ? touched === 'cover' : touched;
        });
        if (changed) pending.delete(paste);
        else paste.selection = paste.selection.map(changes);
      }
    },
    destroy() {
      pending.clear();
    }
  };
});

export const handleImagePaste = (
  event: ClipboardEvent,
  editor: CodeMirrorUt,
  editorId: string,
  source: string,
  transform: (url: string) => string | Promise<string>
) => {
  const { view } = editor;
  const { state } = view;
  const { from } = state.selection.main;
  const lineStart = state.doc.sliceString(state.doc.lineAt(from).from, from);
  if (!source.includes('![') && !lineStart.includes('![')) return false;
  if (isInCode(state, from)) return false;

  const destinations = isPastingImageUrl(lineStart)
    ? [{ from: 0, to: source.length, url: source }]
    : getPastedImageUrls(source);
  if (!destinations.length) return false;
  const pending = view.plugin(imagePasteTracker)?.pending;
  if (!pending) return false;

  event.preventDefault();
  const editable = () => !view.state.readOnly && view.state.facet(EditorView.editable);
  if (!editable()) return true;

  const paste = { selection: state.selection };
  pending.add(paste);
  const insert = (text: string) => {
    if (pending.delete(paste) && editable()) {
      editor.replaceSelectedText(text, {}, editorId, paste.selection);
    }
  };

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
