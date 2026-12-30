import mediumZoom, { Zoom } from 'medium-zoom';

// medium-zoom 1.x 没有销毁 document/window 监听器的 API，整个库复用一个实例，
// 避免预览反复更新或卸载时留下新的全局监听器。每个预览只管理自身的图片。
let zoom: Zoom | undefined;
const pendingDetach = new Set<HTMLElement>();
let activeClone: HTMLImageElement | undefined;
let transitionTimer: number | undefined;
let cancelUpgrade: (() => void) | undefined;
let closeRequested = false;

const SHADOW_ZOOM_CSS =
  '.medium-zoom-image{cursor:pointer;cursor:zoom-in;transition:transform .3s cubic-bezier(.2,0,.2,1)!important}' +
  '.medium-zoom-image--hidden{visibility:hidden}';
let shadowZoomSheet: CSSStyleSheet | undefined;
const styledShadowRoots = new WeakSet<ShadowRoot>();

// medium-zoom 仅将基础样式注入到 document.head，Shadow DOM 内需补充缩放指针与打开期间的原图隐藏样式。
const ensureShadowStyle = (root: ShadowRoot) => {
  if (
    styledShadowRoots.has(root) ||
    !('adoptedStyleSheets' in root) ||
    typeof CSSStyleSheet !== 'function'
  ) {
    return;
  }
  styledShadowRoots.add(root);
  if (!shadowZoomSheet) {
    shadowZoomSheet = new CSSStyleSheet();
    shadowZoomSheet.replaceSync(SHADOW_ZOOM_CSS);
  }
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, shadowZoomSheet];
};

// 点击事件跨过 Shadow 边界冒泡到 document 后 target 会被重定向为宿主元素，需在 Shadow 内直接触发切换。
function handleShadowClick(event: Event) {
  const target = event.currentTarget as HTMLElement;
  if (target.getRootNode() instanceof ShadowRoot) {
    void zoom?.toggle({ target });
  }
}

const flushDetached = () => {
  if (!zoom || zoom.getZoomedImage() || pendingDetach.size === 0) return;

  // detach 会隐式关闭当前缩放，必须等它完全结束后再释放其他预览的图片。
  for (const img of pendingDetach) {
    img.removeEventListener('click', handleShadowClick);
    img.removeEventListener('medium-zoom:open', handleOpen);
    img.removeEventListener('medium-zoom:opened', handleOpened);
    img.removeEventListener('medium-zoom:close', handleClose);
    img.removeEventListener('medium-zoom:closed', handleClosed);
  }
  zoom.detach(...pendingDetach);
  pendingDetach.clear();
};

// 库在打开动画期间会忽略退出操作，记录这次点击或按键，待 opened 后执行。
const rememberClose = (event: Event) => {
  if (
    (event as KeyboardEvent).key === 'Escape' ||
    event.target === activeClone ||
    event.target === activeClone?.previousElementSibling
  ) {
    closeRequested = true;
  }
};

const closeReleasedImage = () => {
  const target = zoom?.getZoomedImage();
  // 打开动画期间 close 会直接返回，opened 事件会重新尝试关闭。
  if (target && pendingDetach.has(target)) void zoom?.close();
};

// 宿主页禁用过渡时不会触发 transitionend，只为当前克隆图补发一次结束事件。
const guardTransition = () => {
  const clone = activeClone;
  if (!clone) return;
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(
    () => {
      if (clone === activeClone && clone.isConnected) {
        clone.dispatchEvent(new Event('transitionend'));
      }
    },
    getComputedStyle(clone).transitionDuration === '0s' ? 40 : 450
  );
};

/** 高清图失败或超时仍可操作已经打开的缩略图，关闭后不得再更新克隆节点。 */
const upgradeImage = (target: HTMLImageElement, clone: HTMLImageElement) => {
  const hd = new Image();
  if (target.crossOrigin !== null) hd.crossOrigin = target.crossOrigin;
  hd.referrerPolicy = target.referrerPolicy;

  const cancel = () => {
    window.clearTimeout(timer);
    hd.onload = hd.onerror = null;
    hd.removeAttribute('srcset');
    hd.removeAttribute('src');
    cancelUpgrade = undefined;
  };
  const timer = window.setTimeout(cancel, 10000);
  cancelUpgrade = cancel;
  hd.onerror = cancel;
  hd.onload = () => {
    // medium-zoom 的默认放大倍率受原图分辨率限制，高清图就绪后再按实际尺寸居中。
    const { width, height, left, top } = target.getBoundingClientRect();
    if (clone === activeClone && width && height) {
      const { clientWidth, clientHeight } = document.documentElement;
      const scale = Math.min(
        Math.min(clientWidth, Math.max(width, hd.naturalWidth)) / width,
        Math.min(clientHeight, Math.max(height, hd.naturalHeight)) / height
      );
      if (scale > 0) {
        const x = ((clientWidth - width) / 2 - left) / scale;
        const y = ((clientHeight - height) / 2 - top) / scale;
        clone.src = hd.currentSrc;
        // 与 medium-zoom 原生打开动画保持相同的变换函数顺序，避免过渡期切换触发矩阵分解插值。
        clone.style.transform = `scale(${scale}) translate3d(${x}px, ${y}px, 0)`;
      }
    }
    cancel();
  };

  if (target.dataset.zoomSrc) hd.src = target.dataset.zoomSrc;
  else hd.srcset = target.srcset;
};

function handleOpen(event: Event) {
  const target = event.currentTarget as HTMLImageElement;
  if (zoom?.getZoomedImage() !== target) return;
  // 1.x 在派发 open 后同步克隆并读取高清属性。它对 srcset 仅监听 load，
  // 一旦请求失败就永远停在打开动画中。让它先用当前图打开，高清图独立加载。
  const srcset = target.getAttribute('srcset');
  const zoomSrc = target.getAttribute('data-zoom-src');
  const thumbnail = target.currentSrc;
  if (srcset !== null) target.removeAttribute('srcset');
  if (zoomSrc) target.removeAttribute('data-zoom-src');

  const selector = 'body > .medium-zoom-image--opened';
  const existing = new Set(Array.from(document.querySelectorAll(selector)));
  queueMicrotask(() => {
    if (srcset !== null) target.setAttribute('srcset', srcset);
    if (zoomSrc) target.setAttribute('data-zoom-src', zoomSrc);
    if (zoom?.getZoomedImage() !== target) return;
    activeClone = Array.from(document.querySelectorAll<HTMLImageElement>(selector)).find(
      (img) => !existing.has(img)
    );
    if (!activeClone) return;
    if (thumbnail && srcset) activeClone.src = thumbnail;
    document.addEventListener('click', rememberClose, true);
    document.addEventListener('keyup', rememberClose, true);
    guardTransition();
    if (srcset || zoomSrc) upgradeImage(target, activeClone);
  });
}

function handleOpened() {
  window.clearTimeout(transitionTimer);
  document.removeEventListener('click', rememberClose, true);
  document.removeEventListener('keyup', rememberClose, true);
  if (closeRequested) {
    closeRequested = false;
    void zoom?.close();
  } else {
    closeReleasedImage();
  }
}

function handleClose() {
  cancelUpgrade?.();
  guardTransition();
}

function handleClosed() {
  window.clearTimeout(transitionTimer);
  activeClone = undefined;
  // closed 事件触发时库尚未清空当前图片，等待其内部状态更新再 detach。
  queueMicrotask(flushDetached);
}

/**
 * 创建一个预览的图片缩放生命周期；传入空列表即可释放其全部图片。
 */
export const createImageZoom = () => {
  let owned = new Set<HTMLElement>();

  return (images: HTMLElement[]) => {
    const next = new Set(
      images.filter(
        (img) =>
          owned.has(img) ||
          pendingDetach.has(img) ||
          !img.classList.contains('medium-zoom-image')
      )
    );

    for (const img of owned) {
      if (!next.has(img)) pendingDetach.add(img);
    }

    for (const img of next) {
      if (owned.has(img)) continue;

      // 预览在动画结束前又复用了该图片时，不要解绑它。
      if (pendingDetach.delete(img)) continue;

      zoom ??= mediumZoom({ background: '#00000073' });
      zoom.attach(img);
      const root = img.getRootNode();
      if (root instanceof ShadowRoot) ensureShadowStyle(root);
      img.addEventListener('click', handleShadowClick);
      img.addEventListener('medium-zoom:open', handleOpen);
      img.addEventListener('medium-zoom:opened', handleOpened);
      img.addEventListener('medium-zoom:close', handleClose);
      img.addEventListener('medium-zoom:closed', handleClosed);
    }

    owned = next;
    closeReleasedImage();
    flushDetached();
  };
};
