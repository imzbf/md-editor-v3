import { ComputedRef, inject, Ref, watch, watchPostEffect } from 'vue';
import { ContentPreviewProps } from '../ContentPreview';
import { TASK_PREVIEW_CHANGED } from '~/static/event-name';
import { SettingType } from '~/type';
import bus from '~/utils/event-bus';
import { handleTaskClick } from '~/utils/preview-task';

export const useTaskState = (
  props: ContentPreviewProps,
  html: Ref<string>,
  renderedSource: Ref<string>
) => {
  const editorId = inject('editorId') as string;
  const rootRef = inject('rootRef') as Ref<HTMLDivElement>;
  const setting = inject('setting') as ComputedRef<SettingType>;

  // 只在预览实际提交后重置位置，保存时的独立编译不能改变复选框的行号。
  watchPostEffect(() => {
    if (!props.previewOnly) {
      const active =
        setting.value.preview && html.value.includes('task-list-item-checkbox');
      bus.emit(editorId, TASK_PREVIEW_CHANGED, active ? renderedSource.value : undefined);
    }
  });

  // 委托到稳定的根节点，预览重建和开关预览都不需要给每个复选框重新绑定。
  watch(
    rootRef,
    (root, _, onCleanup) => {
      if (!root) return;
      const listener = (e: MouseEvent) =>
        handleTaskClick(
          e,
          editorId,
          props.previewOnly ? props : undefined,
          renderedSource.value
        );
      // 自定义预览可能拦截冒泡，在捕获阶段处理当前编辑器内的任务。
      root.addEventListener('click', listener, true);
      onCleanup(() => root.removeEventListener('click', listener, true));
    },
    { immediate: true, flush: 'post' }
  );
};
