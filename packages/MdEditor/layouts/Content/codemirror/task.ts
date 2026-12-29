import { ChangeDesc, MapMode, Text } from '@codemirror/state';
import { ViewPlugin, ViewUpdate } from '@codemirror/view';
import { TASK_PREVIEW_CHANGED, TASK_STATE_CHANGED } from '~/static/event-name';
import bus from '~/utils/event-bus';

/** 预览行号属于上一次编译的文档。防抖期间只跟踪位置变化，不用旧行覆盖新正文。 */
export const createTaskTracker = (editorId: string, disabled: () => boolean) =>
  ViewPlugin.define((view) => {
    let rendered: Text | undefined = view.state.doc;
    let mapping: ChangeDesc | undefined;

    const reset = (source?: string) => {
      mapping = undefined;
      // 预览被关闭、没有可点击的任务，或外部值尚未同步时，停用映射。
      rendered =
        source && view.state.doc.toString() === source.replace(/\r\n?/g, '\n')
          ? view.state.doc
          : undefined;
    };

    const toggle = (index: number) => {
      if (disabled() || !rendered || index < 0 || index >= rendered.lines) return;
      // 整行删除后立即撤销，预览内容可能始终不变，旧的删除映射已不再适用。
      if (mapping && rendered.eq(view.state.doc)) mapping = undefined;
      const original = rendered.line(index + 1);
      const offset = original.text.search(/\[[ xX]\]/);
      if (offset < 0) return;

      // 跟踪左括号。整行被删或全文替换后，即使存在同名任务，也不能转写到别处。
      const pos = original.from + offset;
      const mapped = mapping ? mapping.mapPos(pos, 1, MapMode.TrackAfter) : pos;
      if (mapped === null) return;
      const current = view.state.doc.lineAt(mapped);
      if (
        current.from + offset !== mapped ||
        current.text.slice(0, offset) !== original.text.slice(0, offset) ||
        current.text.slice(offset + 3) !== original.text.slice(offset + 3)
      ) {
        return;
      }

      // 连点时以编辑器里的实际状态为准。只改标记中的单个字符，保留选区和其他内容。
      const marker = current.text.slice(offset, offset + 3);
      if (!/^\[[ xX]\]$/.test(marker)) return;
      view.dispatch({
        changes: {
          from: mapped + 1,
          to: mapped + 2,
          insert: marker === '[ ]' ? 'x' : ' '
        }
      });
    };

    bus.on(editorId, { name: TASK_PREVIEW_CHANGED, callback: reset });
    bus.on(editorId, { name: TASK_STATE_CHANGED, callback: toggle });

    return {
      update({ changes, docChanged }: ViewUpdate) {
        if (!docChanged || !rendered) return;
        mapping = mapping ? mapping.composeDesc(changes.desc) : changes.desc;
      },
      destroy() {
        bus.remove(editorId, TASK_PREVIEW_CHANGED, reset);
        bus.remove(editorId, TASK_STATE_CHANGED, toggle);
      }
    };
  });
