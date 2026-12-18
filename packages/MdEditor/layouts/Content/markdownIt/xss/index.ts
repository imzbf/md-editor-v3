/**
 * 重写markdown-it-xss，它的作者好像不维护了
 */

// 为了不与之前的配置冲突，目前采用全量引入
import markdownit from 'markdown-it';
import * as xss from 'xss';

export interface XSSPluginType {
  // https://github.com/leizongmin/js-xss/blob/master/README.zh.md
  xss?: (_xss: typeof xss) => XSS.IFilterXSSOptions | xss.IFilterXSSOptions;
  /**
   * 在 js-xss 和插件的默认白名单上追加标签和属性名。
   * 如需启用 iframe，宿主还应校验来源、强制使用受限的 sandbox 并限制 allow 权限。
   */
  extendedWhiteList?: xss.IFilterXSSOptions['whiteList'];
}

const MdWhiteList: xss.IFilterXSSOptions['whiteList'] = {
  img: ['class'],
  // 支持任务列表
  input: ['class', 'disabled', 'type', 'checked']
};

/**
 * 仅过滤 Markdown 中的原生 HTML token，默认转义 iframe。
 * 渲染不可信 HTML 时，请通过组件的 sanitize 接入 DOMPurify 等工具清洗完整输出。
 */
export const XSSPlugin = (md: markdownit, options: XSSPluginType = {}) => {
  const { extendedWhiteList = {}, xss: xssOption = {} } = options;
  let xssIns: xss.FilterXSS;

  if (typeof xssOption === 'function') {
    xssIns = new xss.FilterXSS(xssOption(xss) as xss.IFilterXSSOptions);
  } else {
    const whiteList = xss.getDefaultWhiteList();

    // 把内置的和用户自定义的key拿出来，与默认的合并一下
    const keys = [...Object.keys(extendedWhiteList), ...Object.keys(MdWhiteList)];

    keys.forEach((key) => {
      const xssWhiteItem = whiteList[key] || [];
      const innerWhiteItem = MdWhiteList[key] || [];
      const userDefWhiteItem = extendedWhiteList[key] || [];
      whiteList[key] = [
        ...new Set([...xssWhiteItem, ...innerWhiteItem, ...userDefWhiteItem])
      ];
    });

    xssIns = new xss.FilterXSS({
      whiteList,
      // 自定义的优先级最高
      ...xssOption
    });
  }

  md.core.ruler.after('linkify', 'xss', (state) => {
    for (let i = 0; i < state.tokens.length; i++) {
      const cur = state.tokens[i];

      switch (cur.type) {
        case 'html_block': {
          cur.content = xssIns.process(cur.content);
          break;
        }

        case 'inline': {
          const inlineTokens = cur.children || [];

          inlineTokens.forEach((it) => {
            if (it.type === 'html_inline') {
              it.content = xssIns.process(it.content);
            }
          });

          break;
        }
      }
    }
  });
};
