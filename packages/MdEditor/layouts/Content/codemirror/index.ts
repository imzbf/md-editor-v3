import { indentUnit } from '@codemirror/language';
import {
  EditorState,
  Extension,
  Compartment,
  StateEffect,
  EditorSelection
} from '@codemirror/state';
import { EditorView, placeholder } from '@codemirror/view';
import { syncValue, canChangeLength, resetInputHistory } from './input';
import { ERROR_CATCHER } from '~/static/event-name';
import { FocusOption } from '~/type';
import bus from '~/utils/event-bus';

const toggleWith = (view: EditorView) => {
  const mc = new Compartment();

  const toggle = (extension: Extension) => {
    if (mc.get(view.state)) {
      view.dispatch({ effects: mc.reconfigure(extension) });
    } else {
      view.dispatch({
        effects: StateEffect.appendConfig.of(mc.of(extension))
      });
    }
    return true;
  };

  return toggle;
};

export default class CodeMirrorUt {
  view: EditorView;

  private getMaxLength: () => number | undefined;

  // 切换tabSize的执行方法。切换时，Compartment实例需要相同
  private toggleTabSize: (extension: Extension) => boolean;
  private togglePlaceholder: (extension: Extension) => boolean;

  /**
   * 设置全部的扩展
   */
  setExtensions: (extensions: Extension[]) => void;

  toggleDisabled: (extensions: Extension[]) => void;

  toggleReadOnly: (extensions: Extension[]) => void;

  getValue() {
    return this.view.state.doc.toString();
  }

  setValue(insert: string, historyComp: Compartment) {
    const { view } = this;
    const composing = view.compositionStarted;
    if (composing) {
      // 旧选区留在编辑区内时，Chrome 收到迟到的候选词仍会重新聚焦并写入新稿。
      view.contentDOM.blur();
      const selection = view.contentDOM.ownerDocument.getSelection();
      if (selection && view.contentDOM.contains(selection.anchorNode)) {
        selection.removeAllRanges();
      }
    }
    const changes = view.state.changes({ from: 0, to: view.state.doc.length, insert });
    view.dispatch({ changes, annotations: syncValue.of(true) });
    // 保留普通回填的撤销语义，避免撤销到未确认的候选串或此前无法载入的旧稿。
    if (composing || !canChangeLength(changes, this.getMaxLength())) {
      resetInputHistory(view, historyComp);
    }
  }

  /**
   * 获取选中的文本
   */
  getSelectedText() {
    const { from, to } = this.view.state.selection.main;
    return this.view.state.sliceDoc(from, to);
  }

  /**
   * 使用新的内容替换选中的内容
   *
   * @param text 待替换内容
   * @param _options 替换与选区设置
   * @param editorId 用于发送超长提示的编辑器标识
   * @param pasteSelection 异步粘贴开始时的选区，已映射到当前文档
   */
  replaceSelectedText(
    text: string,
    _options: any,
    editorId: string,
    pasteSelection?: EditorSelection
  ) {
    const options = {
      // 是否选中
      select: true,
      // 选中时，开始位置的偏移量
      deviationStart: 0,
      // 结束的偏移量
      deviationEnd: 0,
      // 直接替换所有文本
      replaceAll: false,
      // 替换旧文本的开始位置
      replaceStart: -1,
      // 替换旧文本的结束位置
      replaceEnd: -1,
      ..._options
    };

    const { state } = this.view;
    const insert = state.toText(text);
    // 全文格式化未产生实际文本变化时跳过事务，保留选区与撤销栈，也避免已超长旧稿被误报 overlength。
    if (options.replaceAll && insert.eq(state.doc)) return;
    const from = options.replaceAll ? 0 : options.replaceStart;
    const to = options.replaceAll ? state.doc.length : options.replaceEnd;
    // 等待图片转换时用户可能已移走光标或焦点，只写入原位置，保留当前选区。
    const keepSelection = pasteSelection && !pasteSelection.eq(state.selection);
    const spec = keepSelection
      ? { changes: pasteSelection.ranges.map(({ from, to }) => ({ from, to, insert })) }
      : from === -1
        ? state.replaceSelection(insert)
        : { changes: { from, to, insert } };

    // 整行操作的替换范围可能与选区不同，按实际写入的变更校验长度。
    const changes = state.changes(spec.changes);
    if (!canChangeLength(changes, this.getMaxLength())) {
      bus.emit(editorId, ERROR_CATCHER, {
        name: 'overlength',
        message: 'The input text is too long',
        data: text
      });
      return;
    }

    this.view.dispatch({ ...spec, changes });
    if (options.replaceAll || keepSelection) return;

    // 单独更新选区，避免连续的格式化操作合并为一次撤销。
    if (options.select) {
      const start = from === -1 ? changes.mapPos(state.selection.main.from) : from;
      this.view.dispatch({
        selection: {
          anchor: start + options.deviationStart,
          head: start + insert.length + options.deviationEnd
        }
      });
    }

    // 异步回调完成时，用户可能正在其他输入框中编辑。
    if (!pasteSelection) this.view.focus();
  }

  constructor(view: EditorView, getMaxLength: () => number | undefined) {
    this.getMaxLength = getMaxLength;
    this.view = view;

    this.toggleTabSize = toggleWith(this.view);
    this.togglePlaceholder = toggleWith(this.view);
    this.setExtensions = toggleWith(this.view);
    this.toggleDisabled = toggleWith(this.view);
    this.toggleReadOnly = toggleWith(this.view);
  }

  /**
   * 设置tabSize
   *
   * @param tabSize 需要切换的大小
   */
  setTabSize(tabSize: number) {
    this.toggleTabSize([
      EditorState.tabSize.of(tabSize),
      indentUnit.of(' '.repeat(tabSize))
    ]);
  }

  /**
   * 设置placeholder
   *
   * @param t 目标内容
   */
  setPlaceholder(t: string) {
    this.togglePlaceholder(placeholder(t));
  }

  focus(options: FocusOption) {
    this.view.focus();

    if (!options) {
      return;
    }

    let anchor = 0;
    let head = 0;
    let pos = 0;

    switch (options) {
      case 'start': {
        break;
      }
      case 'end': {
        const length = this.getValue().length;
        anchor = head = pos = length;
        break;
      }
      default: {
        anchor = options.rangeAnchor ?? options.cursorPos;
        head = options.rangeHead ?? options.cursorPos;
        pos = options.cursorPos;
      }
    }

    this.view.dispatch({
      scrollIntoView: true,
      selection: EditorSelection.create(
        [EditorSelection.range(anchor, head), EditorSelection.cursor(pos)],
        1
      )
    });
  }

  setDisabled(d: boolean) {
    this.toggleDisabled([EditorView.editable.of(!d)]);
  }

  setReadOnly(r: boolean) {
    this.toggleReadOnly([EditorState.readOnly.of(r)]);
  }
}
