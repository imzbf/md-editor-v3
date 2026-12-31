import { escapeHtml } from './md-it';

type Option = Record<string, any>;

const isOption = (value: unknown): value is Option => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

const asList = <T>(value: T | T[]): T[] => (Array.isArray(value) ? value : [value]);

// ECharts 会按 length 和下标读取时间轴帧和树节点。只接受真正的数组，避免漏检
// 索引下的配置，也避免按不可信的 length 分配空间。
const getOptionArray = (option: Option, key: string): unknown[] | undefined => {
  const value = option[key];
  if (value == null) return;
  if (!Array.isArray(value)) {
    throw new TypeError(`ECharts "${key}" must be an array.`);
  }
  return value;
};

// ECharts 的组件既支持单个对象，也支持数组；只访问已知配置节点，保留业务数据。
const mapComponents = (value: any, transform: (item: Option) => Option) => {
  if (Array.isArray(value)) {
    return value.map((item) => (isOption(item) ? transform(item) : item));
  }
  return isOption(value) ? transform(value) : value;
};

const safeLink = (value: unknown) => {
  if (typeof value !== 'string') return '';

  try {
    // URL 与浏览器一致地处理前导空白、控制字符和相对地址，避免仅检查字符串前缀。
    const url = new URL(value, 'https://md-editor.invalid/');
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? value : '';
  } catch {
    return '';
  }
};

// DataView 会把 lang[0..2] 写入 innerHTML，数字键对象等非数组配置也必须转义。
const escapeDataViewLang = (value: any) => {
  return [0, 1, 2].map((index) => {
    const text = value[index];
    return text == null ? text : escapeHtml(String(text));
  });
};

// DataView 将按钮颜色拼入 cssText，只允许常用颜色和不带回退值的 CSS 变量。
const SAFE_CSS_COLOR =
  /^(?:#[\da-f]{3,4}|#[\da-f]{6}(?:[\da-f]{2})?|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([a-z\d.%\s,/+-]+\)|var\(--[\w-]+\))$/i;

// 根配置、toolbox 和 dataView 都可能提供这些字段，title 则由各层分别处理。
const sanitizeDataViewFields = (option: Option): Option => {
  const result = { ...option };
  if (option.lang != null) result.lang = escapeDataViewLang(option.lang);

  // 只有缺少颜色键时，ECharts 才会填入主题默认色。
  for (const key of ['buttonColor', 'buttonTextColor']) {
    if (!Object.hasOwn(option, key)) continue;
    const value = option[key];
    const color = typeof value === 'string' ? value.trim() : '';
    if (SAFE_CSS_COLOR.test(color)) result[key] = color;
    else delete result[key];
  }
  return result;
};

const sanitizeDataViewHost = (host: Option): Option => {
  const result = sanitizeDataViewFields(host);
  const dataView = host.feature?.dataView;
  if (isOption(dataView)) {
    const next = sanitizeDataViewFields(dataView);
    if (dataView.title != null) next.title = escapeHtml(String(dataView.title));
    result.feature = { ...host.feature, dataView: next };
  }
  return result;
};

const assertSafeFilter = (condition: unknown): void => {
  if (!isOption(condition)) return;

  // ECharts 在渲染线程编译并执行 reg，无法用定时器中断。拒绝整个条件可避免
  // 删除 reg 后扩大过滤结果；只检查条件节点，不检查 source 或比较值中的同名字段。
  if (Object.hasOwn(condition, 'reg')) {
    throw new TypeError(
      'ECharts dataset filter "reg" is disabled for untrusted content.'
    );
  }
  for (const key of ['and', 'or']) {
    if (Array.isArray(condition[key])) condition[key].forEach(assertSafeFilter);
  }
  if (condition.not) assertSafeFilter(condition.not);
};

const sanitizeTreeNode = (node: Option): Option => {
  const result = { ...node };
  if (Object.hasOwn(node, 'link')) result.link = safeLink(node.link);
  const children = getOptionArray(node, 'children');
  if (children) result.children = mapComponents(children, sanitizeTreeNode);
  return result;
};

const getSeriesId = (series: Option) => {
  const id = series.id;
  return typeof id === 'string' || typeof id === 'number' ? String(id) : undefined;
};

/**
 * 收敛 ECharts 自身的 HTML 与导航入口。JSON5 只限制语法，字符串模板仍可能进入
 * innerHTML。只处理配置节点与内置数据过滤条件，保留 dataset.source 和系列业务数据。
 * 应用提供的函数仍是受信任代码；这个处理器不是 JavaScript 沙箱。
 */
export const sanitizeEchartsOption = (option: unknown): Option => {
  if (!isOption(option)) {
    throw new TypeError('ECharts option must be an object.');
  }

  // ECharts 只展开根配置上的 baseOption/options/media，不递归解释增量项中的同名字段。
  const layers = [isOption(option.baseOption) ? option.baseOption : option];
  const frames = getOptionArray(option, 'options');
  frames?.forEach((frame) => {
    if (isOption(frame)) layers.push(frame);
  });
  if (Array.isArray(option.media)) {
    option.media.forEach((item) => {
      if (isOption(item) && isOption(item.option)) layers.push(item.option);
    });
  }

  // 增量配置可以省略 type；id 是稳定身份，名称可能重复，不能单独据此判断类型。
  const seriesIds = new Map<string, boolean>();
  let hasTreeSeries = false;
  for (const layer of layers) {
    for (const series of asList(layer.series)) {
      if (!isOption(series) || !series.type) continue;

      const isTree = series.type === 'treemap' || series.type === 'sunburst';
      hasTreeSeries ||= isTree;
      const id = getSeriesId(series);
      if (id !== undefined) {
        seriesIds.set(id, seriesIds.get(id) === true || isTree);
      }
    }
  }

  const sanitizeLayer = (layer: Option): Option => {
    const result = sanitizeDataViewHost(layer);

    for (const dataset of asList(layer.dataset)) {
      if (!isOption(dataset)) continue;
      for (const transform of asList(dataset.transform)) {
        if (transform?.type === 'filter' || transform?.type === 'echarts:filter') {
          assertSafeFilter(transform.config);
        }
      }
    }

    // 标题和 sunburst 节点的模型会回退到全局 link/sublink，父级也需要限制协议。
    for (const key of ['link', 'sublink']) {
      if (Object.hasOwn(layer, key)) result[key] = safeLink(layer[key]);
    }

    if (layer.tooltip != null) {
      // 非对象的组件声明也可能创建 tooltip，不能因此保留其默认 HTML 渲染模式。
      const tooltip = (value: unknown) => ({
        ...(isOption(value) ? value : {}),
        ...(value === false ? { show: false } : {}),
        renderMode: 'richText'
      });
      result.tooltip = Array.isArray(layer.tooltip)
        ? layer.tooltip.map(tooltip)
        : tooltip(layer.tooltip);
    }

    if (layer.title) {
      result.title = mapComponents(layer.title, (title) => {
        const next = { ...title };
        for (const key of ['link', 'sublink']) {
          if (Object.hasOwn(title, key)) next[key] = safeLink(title[key]);
        }
        return next;
      });
    }

    if (layer.toolbox) {
      result.toolbox = mapComponents(layer.toolbox, (toolbox) => {
        const next = sanitizeDataViewHost(toolbox);
        // dataView.title 为 null 时还会继承 toolbox.title。
        if (toolbox.title != null) next.title = escapeHtml(String(toolbox.title));
        return next;
      });
    }

    if (layer.series) {
      result.series = mapComponents(layer.series, (series) => {
        const id = getSeriesId(series);
        const byId = id === undefined ? undefined : seriesIds.get(id);
        // 空 type 也会继承原类型。没有稳定 id 的增量项可能按名称或空位匹配到树图。
        const isTree = series.type
          ? series.type === 'treemap' || series.type === 'sunburst'
          : (byId ?? hasTreeSeries);
        if (!isTree) return series;

        const next = sanitizeTreeNode(series);
        for (const key of ['data', 'levels']) {
          const nodes = getOptionArray(series, key);
          if (nodes) next[key] = mapComponents(nodes, sanitizeTreeNode);
        }
        return next;
      });
    }

    return result;
  };

  const result = sanitizeLayer(option);
  if (isOption(option.baseOption)) result.baseOption = sanitizeLayer(option.baseOption);
  if (frames) result.options = mapComponents(frames, sanitizeLayer);
  if (Array.isArray(option.media)) {
    result.media = option.media.map((item) =>
      isOption(item) && isOption(item.option)
        ? { ...item, option: sanitizeLayer(item.option) }
        : item
    );
  }
  return result;
};
