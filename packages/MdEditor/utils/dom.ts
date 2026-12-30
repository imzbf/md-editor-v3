import copy2Clipboard from '@vavt/copy2clipboard';
import StrIcon from '~/components/Icon/Str';
import { prefix } from '~/config';
import { CustomIcon } from '~/type';

// 全屏实例共享 body 滚动锁；只有最后一个实例退出时才恢复进入全屏前的样式。
const bodyScrollLocks = new WeakMap<
  HTMLElement,
  { count: number; restore: () => void }
>();

export const lockBodyScroll = () => {
  const body = document.body;
  let lock = bodyScrollLocks.get(body);

  if (!lock) {
    // 分别保存两轴及其优先级，避免覆盖宿主页面原有的 overflow-x/y。
    const styles = ['overflow-x', 'overflow-y'].map(
      (property) =>
        [
          property,
          body.style.getPropertyValue(property),
          body.style.getPropertyPriority(property)
        ] as const
    );
    lock = {
      count: 0,
      restore: () => {
        styles.forEach(([property, value, priority]) =>
          body.style.setProperty(property, value, priority)
        );
      }
    };
    bodyScrollLocks.set(body, lock);
    body.style.overflow = 'hidden';
  }

  lock.count++;
  let released = false;

  return () => {
    if (released) return;
    released = true;

    if (--lock.count === 0) {
      lock.restore();
      bodyScrollLocks.delete(body);
    }
  };
};

/** 获取当前可通过 Tab 访问的控件，避免将焦点移入隐藏或禁用的内容。 */
export const getFocusableElements = (container: HTMLElement) => {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, [tabindex], [contenteditable]:not([contenteditable="false"])'
    )
  ).filter(
    (element) =>
      // contenteditable 未声明 tabindex 时仍可通过 Tab 访问，但其 tabIndex 为 -1。
      (element.tabIndex >= 0 ||
        (element.isContentEditable && !element.hasAttribute('tabindex'))) &&
      !element.matches(':disabled, [aria-disabled="true"]') &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility === 'visible'
  );
};

/**
 * 设置页面元素可移动
 *
 * @param trigger 触发器，通过该元素移动父级元素
 * @param moveHandler
 */
export const keyMove = (
  trigger: HTMLElement,
  moveHandler?: (left: number, top: number) => void
): (() => void) => {
  const triggerMouseDown = (mdown: MouseEvent) => {
    const parent: HTMLElement = trigger.parentElement || document.body;
    // 被移动框大小
    const width = parent.offsetWidth;
    const height = parent.offsetHeight;
    // 当前页长宽
    const { clientWidth, clientHeight } = document.documentElement;

    const x = mdown.offsetX;
    const y = mdown.offsetY;

    const mouseMoveHandler = (e: MouseEvent) => {
      let tx = e.x + document.body.scrollLeft - document.body.clientLeft - x;
      let ty = e.y + document.body.scrollTop - document.body.clientTop - y;
      tx = tx < 1 ? 1 : tx < clientWidth - width - 1 ? tx : clientWidth - width - 1;
      ty = ty < 1 ? 1 : ty < clientHeight - height - 1 ? ty : clientHeight - height - 1;

      if (moveHandler) {
        moveHandler(tx, ty);
      } else {
        parent.style.left = `${tx}px`;
        parent.style.top = `${ty}px`;
      }
    };

    document.addEventListener('mousemove', mouseMoveHandler);

    const mouseUpHandler = () => {
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
    };
    document.addEventListener('mouseup', mouseUpHandler);
  };

  trigger.addEventListener('mousedown', triggerMouseDown);

  return () => {
    // 清除时间监听
    trigger.removeEventListener('mousedown', triggerMouseDown);
  };
};

// 标记保存在 head 中的资源上，使多个预览及重复打包的加载器仍能共享同一资源。
// 不使用全局 ID 查询，文档标题可合法地与扩展资源重名。
const findManagedElement = (tagName: keyof HTMLElementTagNameMap, id?: string) => {
  if (!id) return;

  return Array.from(
    document.head.querySelectorAll<HTMLElement>(`${tagName}[data-md-editor-resource]`)
  ).find((element) => element.id === id);
};

const normalizeScriptType = (type: unknown) => {
  const value = typeof type === 'string' ? type.trim().toLowerCase() : '';
  return value === 'text/javascript' || value === 'application/javascript' ? '' : value;
};

const findPreloadedScript = (
  attrs: Partial<Pick<HTMLScriptElement, 'id' | 'src' | 'type' | 'noModule'>>
) => {
  const { id, src } = attrs;
  if (!id || typeof src !== 'string') return;

  let requestedSrc: string;
  try {
    requestedSrc = new URL(src, document.baseURI).href;
  } catch {
    return;
  }
  const type = normalizeScriptType(attrs.type);
  const noModule = Boolean(attrs.noModule);
  return Array.from(document.querySelectorAll<HTMLScriptElement>('script[id]')).find(
    (script) =>
      script.id === id &&
      script.src === requestedSrc &&
      normalizeScriptType(script.type) === type &&
      script.noModule === noModule
  );
};

/**
 * 读取 window 上由脚本注册的扩展实例。
 * 排除同 id/name 暴露的 DOM 节点、HTMLCollection 以及 iframe 对应的 WindowProxy。
 */
export const getGlobalExtension = <T = any>(key: string): T | undefined => {
  if (!key || !Object.hasOwn(window, key)) return undefined;
  const extension = Reflect.get(window, key);
  if (!extension || (typeof extension !== 'object' && typeof extension !== 'function')) {
    return undefined;
  }
  try {
    // 跨域 WindowProxy 访问非白名单属性会抛 SecurityError，先通过白名单属性 window 排除。
    if (extension.window === extension) return undefined;
  } catch {
    return undefined;
  }
  if (
    'nodeType' in extension ||
    (typeof window.HTMLCollection === 'function' &&
      extension instanceof window.HTMLCollection) ||
    (typeof window.NodeList === 'function' && extension instanceof window.NodeList)
  ) {
    return undefined;
  }
  return extension as T;
};

/** 插入或复用扩展资源；checkKey 非空时通知调用方脚本的加载状态。 */
export const appendHandler = <K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  attributes: Partial<HTMLElementTagNameMap[K]>,
  checkKey = ''
) => {
  const existing =
    findManagedElement(tagName, attributes.id) ??
    (tagName === 'script' ? findPreloadedScript(attributes) : undefined);

  if (!existing) {
    const attrsCopy = { ...attributes };
    delete attrsCopy.onload;
    const ele = createHTMLElement(tagName, attrsCopy);
    ele.setAttribute('data-md-editor-resource', '');
    ele.addEventListener('load', () => (ele.dataset.mdEditorLoaded = 'true'), {
      once: true
    });
    if (attributes.onload) {
      ele.addEventListener('load', attributes.onload, { once: true });
    }
    document.head.appendChild(ele);
    return;
  }

  if (checkKey === '') return;

  // 自管资源以 load 事件为准，宿主预加载的脚本还可通过全局实例确认就绪。
  if (
    existing.dataset.mdEditorLoaded === 'true' ||
    (!existing.hasAttribute('data-md-editor-resource') && getGlobalExtension(checkKey))
  ) {
    attributes.onload?.call(existing, new Event('load'));
  } else if (attributes.onload) {
    existing.addEventListener('load', attributes.onload, { once: true });
  }
};

/** 替换加载器创建的同类资源，保留页面中同 ID 的其他元素。 */
export const updateHandler = <K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  attributes: Partial<HTMLElementTagNameMap[K]>
) => {
  findManagedElement(tagName, attributes.id)?.remove();

  appendHandler(tagName, attributes);
};

/**
 * 创建带属性的原始标签
 *
 * @param tagName
 * @param attributes
 * @returns
 */
export const createHTMLElement = <K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  attributes: Partial<HTMLElementTagNameMap[K]>
): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tagName);

  // 设置提供的属性到标签上
  Object.keys(attributes).forEach((key) => {
    if (attributes[key as keyof HTMLElementTagNameMap[K]] !== undefined) {
      (element as any)[key] = attributes[key as keyof HTMLElementTagNameMap[K]];
    }
  });

  return element;
};

/**
 * mermaid复制代码事件绑定
 */
export const copyMermaid = (
  containers: NodeListOf<HTMLElement> | undefined,
  options: { customIcon: CustomIcon }
) => {
  const removeEventsMap = new Map<HTMLElement, { removeClick?: () => void }>();
  containers?.forEach((mm) => {
    let actionDiv = mm.querySelector(`.${prefix}-mermaid-action`);
    if (!actionDiv) {
      mm.insertAdjacentHTML(
        'beforeend',
        `<div class="${prefix}-mermaid-action"><span class="${prefix}-mermaid-copy">${StrIcon('copy', options.customIcon)}</span></div>`
      );
      actionDiv = mm.querySelector(`.${prefix}-mermaid-action`)!;
    } else {
      // 如果没有copy按钮则补充
      if (!actionDiv.querySelector(`.${prefix}-mermaid-copy`)) {
        actionDiv.insertAdjacentHTML(
          'beforeend',
          `<span class="${prefix}-mermaid-copy">${StrIcon('copy', options.customIcon)}</span>`
        );
      }
    }
    const copySpan = actionDiv.querySelector(`.${prefix}-mermaid-copy`)!;
    let clearTimer = -1;
    const copyEvent = () => {
      clearTimeout(clearTimer);
      copy2Clipboard(mm.dataset.content || '')
        .then(() => {
          copySpan.innerHTML = StrIcon('check', options.customIcon);
        })
        .catch(() => {
          copySpan.innerHTML = StrIcon('copy', options.customIcon);
        })
        .finally(() => {
          clearTimer = window.setTimeout(() => {
            copySpan.innerHTML = StrIcon('copy', options.customIcon);
          }, 1500);
        });
    };
    copySpan.addEventListener('click', copyEvent);
    removeEventsMap.set(mm, {
      removeClick: () => {
        copySpan.removeEventListener('click', copyEvent);
      }
    });
  });
  return () => {
    removeEventsMap.forEach(({ removeClick }) => {
      removeClick?.();
    });
    removeEventsMap.clear();
  };
};

/**
 * 缩放、拖拽mermaid模块
 */
export const zoomMermaid = (() => {
  const addEvent = (container: HTMLElement | null) => {
    if (!container) {
      return () => {};
    }
    const content = container.firstChild as HTMLElement;

    let scale = 1;
    let posX = 0;
    let posY = 0;
    let isDragging = false;
    let startX: number, startY: number;
    let initialDistance: number;
    let initialScale = 1;

    const updateTransform = () => {
      content.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
    };

    // 处理拖拽和单指移动
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        isDragging = true;
        startX = event.touches[0].clientX - posX;
        startY = event.touches[0].clientY - posY;
      } else if (event.touches.length === 2) {
        initialDistance = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY
        );
        initialScale = scale;
      }
    };

    const onTouchMove = (event: TouchEvent) => {
      event.preventDefault();

      if (isDragging && event.touches.length === 1) {
        posX = event.touches[0].clientX - startX;
        posY = event.touches[0].clientY - startY;
        updateTransform();
      } else if (event.touches.length === 2) {
        const newDistance = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY
        );
        const scaleChange = newDistance / initialDistance;
        const previousScale = scale;
        scale = initialScale * (1 + (scaleChange - 1)); // 调整缩放速度

        // 计算双指中心点
        const centerX = (event.touches[0].clientX + event.touches[1].clientX) / 2;
        const centerY = (event.touches[0].clientY + event.touches[1].clientY) / 2;

        // 获取内容区域的边界
        const rect = content.getBoundingClientRect();
        // 计算相对位置
        const relativeX = (centerX - rect.left) / previousScale;
        const relativeY = (centerY - rect.top) / previousScale;

        // 调整 posX 和 posY 使得缩放发生在双指中心
        posX -= relativeX * (scale - previousScale);
        posY -= relativeY * (scale - previousScale);

        updateTransform();
      }
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    // PC 端缩放功能
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const scaleAmount = 0.02; // 缩放速度
      const previousScale = scale;

      if (event.deltaY < 0) {
        scale += scaleAmount;
      } else {
        scale = Math.max(0.1, scale - scaleAmount);
      }

      // 计算鼠标相对于内容的位置
      const rect = content.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      // 调整 posX 和 posY，以使缩放中心为鼠标位置
      posX -= (mouseX / previousScale) * (scale - previousScale);
      posY -= (mouseY / previousScale) * (scale - previousScale);

      updateTransform();
    };

    // PC 端拖拽功能
    const onMouseDown = (event: MouseEvent) => {
      isDragging = true;
      startX = event.clientX - posX;
      startY = event.clientY - posY;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (isDragging) {
        posX = event.clientX - startX;
        posY = event.clientY - startY;
        updateTransform();
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onMouseLeave = () => {
      isDragging = false;
    };

    container.addEventListener('touchstart', onTouchStart, { passive: false });
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('mousedown', onMouseDown);
    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseup', onMouseUp);
    container.addEventListener('mouseleave', onMouseLeave);

    // 返回一个函数用于注销所有事件
    return () => {
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('mousedown', onMouseDown);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('mouseleave', onMouseLeave);
    };
  };

  const handler = (
    containers: NodeListOf<HTMLElement>,
    options: { customIcon: CustomIcon }
  ) => {
    const removeEventsMap = new Map<
      HTMLElement,
      { removeEvent?: () => void; removeClick?: () => void }
    >();

    containers?.forEach((mm) => {
      let actionDiv = mm.querySelector(`.${prefix}-mermaid-action`);

      if (!actionDiv) {
        mm.insertAdjacentHTML(
          'beforeend',
          `<div class="${prefix}-mermaid-action"><span class="${prefix}-mermaid-zoom">${StrIcon('pin-off', options.customIcon)}</span></div>`
        );

        actionDiv = mm.querySelector(`.${prefix}-mermaid-action`)!;
      } else {
        // 如果没有zoom按钮则补充
        if (!actionDiv.querySelector(`.${prefix}-mermaid-zoom`)) {
          actionDiv.insertAdjacentHTML(
            'beforeend',
            `<span class="${prefix}-mermaid-zoom">${StrIcon('pin-off', options.customIcon)}</span>`
          );
        }
      }
      const zoomSpan = actionDiv.querySelector(`.${prefix}-mermaid-zoom`)!;
      const onClick = () => {
        const current = removeEventsMap.get(mm);

        if (current?.removeEvent) {
          // 如果有事件，则注销并移除
          current.removeEvent();
          mm.removeAttribute('data-grab');
          removeEventsMap.set(mm, { removeClick: current.removeClick });
          zoomSpan.innerHTML = StrIcon('pin-off', options.customIcon);
        } else {
          // 添加事件并记录
          const removeEvent = addEvent(mm);
          mm.setAttribute('data-grab', '');
          removeEventsMap.set(mm, { removeEvent, removeClick: current?.removeClick });
          zoomSpan.innerHTML = StrIcon('pin', options.customIcon);
        }
      };

      // 绑定点击事件
      zoomSpan.addEventListener('click', onClick);

      // 将 `click` 事件也放入 Map 中，以便未来注销
      removeEventsMap.set(mm, {
        removeClick: () => zoomSpan.removeEventListener('click', onClick)
      });
    });

    // 返回一个函数，用于注销所有事件（包括 click 和 addEvent）
    return () => {
      removeEventsMap.forEach(({ removeEvent, removeClick }) => {
        removeEvent?.();
        removeClick?.();
      });
      removeEventsMap.clear();
    };
  };

  return handler;
})();
