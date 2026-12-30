import screenfull from 'screenfull';
import { globalConfig, screenfullUrl } from '~/config';
import { CDN_IDS } from '~/static';
import { CHANGE_FULL_SCREEN, ERROR_CATCHER } from '~/static/event-name';
import type { UpdateSetting } from '~/type';
import { appendHandler, getGlobalExtension } from '~/utils/dom';
import bus from '~/utils/event-bus';

// 同一文档可能同时运行 Vue、React 或多份打包产物，原生全屏的归属必须跨实例共享。
const ownerKey = Symbol.for('md-editor.fullscreen.owner');
type FullscreenDocument = Document & { [ownerKey]?: symbol };

const getExtension = (): typeof screenfull | undefined =>
  globalConfig.editorExtensions.screenfull?.instance || getGlobalExtension('screenfull');

/** 默认使用随编辑器打包的兼容层，保留宿主配置的外部脚本。 */
export const preloadFullscreen = () => {
  const { editorExtensions, editorExtensionsAttrs } = globalConfig;
  const src = editorExtensions.screenfull?.js;
  if (!src || src === screenfullUrl || getExtension()) return;

  appendHandler('script', {
    ...editorExtensionsAttrs.screenfull?.js,
    src,
    id: CDN_IDS.screenfull
  });
};

/** 工具栏和公开 API 共用一个监听，浮动工具栏重建不影响当前全屏。 */
export const registerFullscreen = (editorId: string, updateSetting: UpdateSetting) => {
  const doc: FullscreenDocument = document;
  let mounted = true;
  let setTarget: ((status?: boolean) => void) | undefined;

  const report = (error: unknown) => {
    if (mounted) {
      bus.emit(editorId, ERROR_CATCHER, { name: 'fullscreen', message: String(error) });
    }
  };

  const toggle = async (status?: boolean) => {
    if (setTarget) {
      setTarget(status);
      return;
    }
    if (status === false || doc[ownerKey] || doc.fullscreenElement) return;

    // 不能等待 CDN 后再请求，浏览器需要在本次用户操作中调用 request。
    const extension = getExtension();
    if (!extension) preloadFullscreen();
    const api = extension || screenfull;
    if (!api.isEnabled) {
      report('browser does not support screenfull!');
      return;
    }
    if (api.isFullscreen) return;

    // request 是异步的，在发起请求前先占用，避免另一个编辑器同时认领 change 事件。
    const owner = Symbol();
    doc[ownerKey] = owner;
    let wanted = true;
    let entered = false;
    let exiting = false;

    const release = () => {
      if (doc[ownerKey] !== owner) return;
      delete doc[ownerKey];
      setTarget = undefined;
      api.off('change', sync);
      if (mounted && entered) updateSetting('fullscreen', false);
    };

    const exit = async () => {
      exiting = true;
      try {
        await api.exit();
        // 部分扩展的 Promise 早于实际退出，仍以浏览器状态为准。
        if (!api.isFullscreen) release();
      } catch (error) {
        if (doc[ownerKey] !== owner) return;
        exiting = false;
        wanted = true;
        if (!mounted || !api.isFullscreen) release();
        else sync();
        report(error);
      }
    };

    const sync = () => {
      if (doc[ownerKey] !== owner) return;
      if (!api.isFullscreen) {
        release();
        return;
      }
      // 宿主视频等元素可叠加在编辑器全屏之上，等它自行退出后再处理底层请求。
      const element = doc.fullscreenElement || api.element;
      if (element && element !== doc.documentElement) return;
      if (!wanted) {
        if (!exiting) void exit();
      } else if (!entered) {
        entered = true;
        updateSetting('fullscreen', true);
      }
    };

    setTarget = (next) => {
      // 请求完成前取消或卸载也要保留归属，以便成功后补一次退出。
      wanted = next ?? !wanted;
      if (entered || api.isFullscreen) sync();
    };
    try {
      api.on('change', sync);
      await api.request();
      if (api.isFullscreen) sync();
    } catch (error) {
      if (doc[ownerKey] !== owner) return;
      release();
      report(error);
    }
  };

  bus.on(editorId, { name: CHANGE_FULL_SCREEN, callback: toggle });
  return () => {
    mounted = false;
    bus.remove(editorId, CHANGE_FULL_SCREEN, toggle);
    setTarget?.(false);
  };
};
