import { history, historyField } from '@codemirror/commands';
import {
  Annotation,
  ChangeSet,
  Compartment,
  EditorState,
  Extension,
  Text
} from '@codemirror/state';
import { EditorView, ViewPlugin } from '@codemirror/view';
import { ERROR_CATCHER } from '~/static/event-name';
import bus from '~/utils/event-bus';

// 外部回填、组合输入回退时宿主已持有该值，不再以用户输入的名义重复回传。
export const syncValue = Annotation.define<boolean>();

// 允许逐步缩短已超长的旧稿。所有输入入口均按替换后的实际文档长度判定。
export const canChangeLength = (changes: ChangeSet, limit?: number) =>
  limit == null || changes.newLength <= limit || changes.newLength < changes.length;

// 回退组合串时恢复原有撤销栈，避免下一次撤销或重做带回无效拼音。
export const resetInputHistory = (
  view: EditorView,
  compartment: Compartment,
  before?: EditorState
) => {
  const saved = before?.field(historyField);
  const reset = view.state.update({
    effects: compartment.reconfigure(before ? historyField.init(() => saved) : [])
  });
  view.dispatch([
    reset,
    reset.state.update({ effects: compartment.reconfigure(history()) })
  ]);
};

export const createEditorInput = (
  editorId: string,
  historyComp: Compartment,
  getMaxLength: () => number | undefined,
  onChange: (value: string) => void,
  updateModelValue?: (value: string) => void
): Extension => {
  let composition: { start: EditorState; changes: ChangeSet; synced: Text } | undefined;

  const reportOverflow = (changes: ChangeSet) => {
    const inserted: string[] = [];
    changes.iterChanges((_fromA, _toA, _fromB, _toB, text) => {
      inserted.push(text.toString());
    });
    bus.emit(editorId, ERROR_CATCHER, {
      name: 'overlength',
      message: 'The input text is too long',
      data: inserted.join('\n')
    });
  };

  const finish = (_event: Event, view: EditorView) => {
    const pending = composition;
    if (!pending) return;
    // 浏览器可能先发 compositionend，CodeMirror 随后在微任务中提交最后一次 DOM 变更。
    queueMicrotask(() => {
      if (composition !== pending) return;
      composition = undefined;
      // React 换稿会先移除 DOM 再销毁视图，期间的失焦不能把旧候选词写回新稿。
      if (!view.dom.isConnected) return;
      const { changes, start, synced } = pending;
      if (changes.empty || start.doc.eq(view.state.doc)) {
        if (start.field(historyField) !== view.state.field(historyField)) {
          resetInputHistory(view, historyComp, start);
        }
        if (!synced.eq(start.doc)) onChange(start.doc.toString());
        return;
      }
      const locked = view.state.readOnly || !view.state.facet(EditorView.editable);
      if (locked || !canChangeLength(changes, getMaxLength())) {
        view.dispatch({
          changes: changes.invert(start.doc),
          selection: start.selection,
          annotations: syncValue.of(true),
          filter: false
        });
        resetInputHistory(view, historyComp, start);
        if (!synced.eq(start.doc)) onChange(start.doc.toString());
        if (!locked) reportOverflow(changes);
        return;
      }
      const value = view.state.doc.toString();
      if (!synced.eq(view.state.doc)) onChange(value);
      updateModelValue?.(value);
    });
  };

  return [
    EditorState.changeFilter.of((tr) => {
      if (!tr.docChanged || tr.annotation(syncValue)) return true;
      // 不能在候选串阶段拒绝输入，例如最后一个汉字的拼音可能占多个字符。
      if (composition && tr.isUserEvent('input.type.compose')) return true;
      if (canChangeLength(tr.changes, getMaxLength())) return true;
      if (tr.isUserEvent('input')) reportOverflow(tr.changes);
      return false;
    }),
    ViewPlugin.define(
      () => ({
        destroy() {
          composition = undefined;
        }
      }),
      {
        eventHandlers: {
          compositionstart(_event, view) {
            const start = view.state;
            composition = {
              start,
              changes: ChangeSet.empty(start.doc.length),
              synced: start.doc
            };
          },
          compositionend: finish,
          blur: finish
        }
      }
    ),
    EditorView.updateListener.of((update) => {
      if (!update.docChanged) return;
      if (update.transactions.some((tr) => tr.annotation(syncValue))) {
        composition = undefined;
        return;
      }
      if (
        composition &&
        update.transactions.some((tr) => tr.isUserEvent('input.type.compose'))
      ) {
        composition.changes = composition.changes.compose(update.changes);
        // 设置上限时，受控值只接收已校验的结果，不把超长拼音发送给保存回调。
        if (getMaxLength() == null) {
          composition.synced = update.state.doc;
          onChange(update.state.doc.toString());
        }
        return;
      }
      composition = undefined;
      const value = update.state.doc.toString();
      onChange(value);
      updateModelValue?.(value);
    })
  ];
};
