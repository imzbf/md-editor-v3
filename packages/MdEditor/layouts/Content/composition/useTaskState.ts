import { ComputedRef, inject, nextTick, onBeforeUnmount, Ref, watch } from 'vue';
import { ContentPreviewProps } from '../ContentPreview';
import { TASK_STATE_CHANGED } from '~/static/event-name';
import { SettingType } from '~/type';
import bus from '~/utils/event-bus';

const template = {
  checked: {
    regexp: /\[[xX]\]/,
    value: '[ ]'
  },
  unChecked: {
    regexp: /\[ \]/,
    value: '[x]'
  }
};

export const useTaskState = (
  props: ContentPreviewProps,
  html: Ref<string>,
  key: Ref<string>
) => {
  const editorId = inject('editorId') as string;
  const rootRef = inject('rootRef') as Ref<HTMLDivElement>;
  const setting = inject('setting') as ComputedRef<SettingType>;

  let removeListener = () => {};

  const addListener = () => {
    // immediate会在服务端也执行
    if (!rootRef.value) {
      return false;
    }

    const tasks = rootRef.value.querySelectorAll(
      '.task-list-item.enabled .task-list-item-checkbox'
    );

    const listener = (e: Event) => {
      e.preventDefault();
      const nextValue = (e.target as HTMLInputElement).checked ? 'unChecked' : 'checked';
      const line = (e.target as HTMLInputElement).parentElement?.dataset.line;

      if (!line) {
        return;
      }

      const lineNumber = Number(line);

      const lines = props.modelValue.split('\n');
      const targetValue = lines[Number(lineNumber)].replace(
        template[nextValue].regexp,
        template[nextValue].value
      );

      if (props.previewOnly) {
        lines[Number(lineNumber)] = targetValue;
        props.onChange(lines.join('\n'));
      } else {
        // 编辑器会把残留的 \r 当作换行
        bus.emit(
          editorId,
          TASK_STATE_CHANGED,
          lineNumber + 1,
          targetValue.replace(/\r$/, '')
        );
      }
    };

    tasks.forEach((item) => {
      item.addEventListener('click', listener);
    });

    removeListener = () => {
      tasks.forEach((item) => {
        item.removeEventListener('click', listener);
      });
    };
  };

  onBeforeUnmount(() => {
    removeListener();
  });

  // 重新渲染或切换预览时节点会重建，需要重新绑定
  watch(
    [html, key, () => setting.value.preview],
    () => {
      removeListener();
      void nextTick(addListener);
    },
    {
      immediate: true
    }
  );
};
