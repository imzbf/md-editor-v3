/**
 * 清空组件带来的副作用，仅移除加载器写入 head 的共享 CDN 资源标签，
 * 避免误删正文中同 ID 的标题节点或宿主自行管理的标签。
 */
export const clearSideEffects = () => {
  document.head
    .querySelectorAll('[data-md-editor-resource]')
    .forEach((ele) => ele.remove());
};
