import { watch, inject, Ref, onMounted, onBeforeUnmount, ComputedRef } from 'vue';

import { ContentPreviewProps } from '../ContentPreview';
import { SettingType } from '~/type';
import { createImageZoom } from '~/utils/image-zoom';

/**
 * 放大图片
 *
 * @param props 基础属性
 * @param html 编译后的html
 * @param key 预览节点的key，变化时节点会重建
 */
const userZoom = (props: ContentPreviewProps, html: Ref<string>, key: Ref<string>) => {
  const editorId = inject('editorId') as string;
  const rootRef = inject('rootRef') as Ref<HTMLDivElement | undefined>;
  const setting = inject('setting') as ComputedRef<SettingType>;
  const syncZoom = createImageZoom();

  const updateZoom = () => {
    if (props.noImgZoomIn || !setting.value.preview) {
      syncZoom([]);
      return;
    }

    // 直接在本实例内查找，兼容 Shadow DOM 和尚未插入文档的容器。
    const preview = rootRef?.value?.querySelector(
      `#${CSS.escape(editorId + '-preview')}`
    );
    syncZoom(
      Array.from(preview?.querySelectorAll<HTMLElement>('img:not(.not-zoom)') || [])
    );
  };

  onMounted(updateZoom);

  // DOM 更新后按实际节点同步，保留按需更新中没有被替换的图片。
  watch([html, key, () => setting.value.preview, () => props.noImgZoomIn], updateZoom, {
    flush: 'post'
  });

  onBeforeUnmount(() => syncZoom([]));
};

export default userZoom;
