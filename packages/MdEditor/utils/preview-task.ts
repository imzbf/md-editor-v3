import { prefix } from '~/config';
import { TASK_STATE_CHANGED } from '~/static/event-name';
import bus from '~/utils/event-bus';

/** label、松散列表和嵌套列表都可能在复选框与任务节点之间插入其他元素。 */
export const handleTaskClick = (
  event: MouseEvent,
  editorId: string,
  preview: { modelValue: string; onChange: (source: string) => void } | undefined,
  renderedSource: string
) => {
  const input = event.target;
  if (
    !(input instanceof HTMLInputElement) ||
    !input.matches('.task-list-item-checkbox') ||
    input.closest('.' + prefix) !== event.currentTarget
  ) {
    return;
  }
  const item = input.closest<HTMLElement>('.task-list-item.enabled');
  if (!item) return;
  event.preventDefault();
  const index = Number(item.dataset.taskLine ?? item.dataset.line);
  if (!Number.isInteger(index) || index < 0) return;

  if (!preview) {
    bus.emit(editorId, TASK_STATE_CHANGED, index);
    return;
  }

  // 独立预览没有编辑器事务可用于定位，文档已换时等待新预览，不能修改另一篇文章。
  if (preview.modelValue !== renderedSource) return;
  const lines = renderedSource.split('\n');
  const line = lines[index];
  if (!line) return;
  const next = line.replace(/\[[ xX]\]/, (mark) => (mark === '[ ]' ? '[x]' : '[ ]'));
  if (line === next) return;
  lines[index] = next;
  preview.onChange(lines.join('\n'));
};
