/**
 * 源码来自https://github.com/waylonflinn/markdown-it-katex
 *
 * 该代码只是正对md-editor-v3系列功能做了适配
 */
import markdownit, { Renderer, Token, ParserInline, ParserBlock } from 'markdown-it';
import { ShallowRef } from 'vue';
import { prefix, globalConfig } from '~/config';
import { renderTokenContent } from '~/utils/md-it';

interface CreateOptions {
  delimiters: Array<{
    open: string;
    close: string;
  }>;
  className: string;
  tag: 'p' | 'span';
}

interface KatexOptions {
  katexRef: ShallowRef;
  inlineDelimiters?: Array<{
    open: string;
    close: string;
  }>;
  blockDelimiters?: Array<{
    open: string;
    close: string;
  }>;
}

const delimiters = {
  block: [
    { open: '$$', close: '$$' },
    { open: '\\[', close: '\\]' }
  ],
  inline: [
    { open: '$$', close: '$$' },
    { open: '$', close: '$' },
    { open: '\\[', close: '\\]' },
    { open: '\\(', close: '\\)' }
  ]
};

// 奇数个连续反斜杠会转义紧随其后的结束符。
const isEscaped = (src: string, pos: number) => {
  let start = pos;
  while (start > 0 && src[start - 1] === '\\') start--;
  return (pos - start) % 2 === 1;
};

const findClose = (src: string, close: string, start: number) => {
  let match = src.indexOf(close, start);
  while (match !== -1 && isEscaped(src, match)) {
    // 转义的美元符号后可以立即跟 $$，两个候选结束符会重叠。
    match = src.indexOf(close, match + 1);
  }
  return match;
};

const create_math_inline =
  (options: CreateOptions): ParserInline.RuleInline =>
  (state, silent) => {
    const delimiters = options.delimiters;

    for (const delim of delimiters) {
      if (!state.src.startsWith(delim.open, state.pos)) {
        continue;
      }

      const start = state.pos + delim.open.length;
      const match = findClose(state.src, delim.close, start);

      // 未找到结束符
      if (match === -1) {
        continue;
      }

      // 空内容处理
      if (match - start === 0) {
        if (!silent) {
          state.pending += delim.open + delim.close;
        }
        state.pos = match + delim.close.length;
        return true;
      }

      // 创建数学公式 token
      if (!silent) {
        const token = state.push('math_inline', options.tag, 0);
        token.attrSet('class', options.className);
        token.markup = delim.open;
        token.content = state.src.slice(start, match);
      }

      state.pos = match + delim.close.length;
      return true;
    }

    return false;
  };

const create_math_block =
  (options: CreateOptions): ParserBlock.RuleBlock =>
  (state, start, end, silent) => {
    const delimiters = options.delimiters;
    const pos = state.bMarks[start] + state.tShift[start];
    const max = state.eMarks[start];

    // 辅助函数：创建数学块 token
    const createMathToken = (content: string, endLine: number, markup: string) => {
      state.line = endLine;
      const token = state.push('math_block', options.tag, 0);
      token.attrSet('class', options.className);
      token.block = true;
      token.content = content;
      token.map = [start, state.line];
      token.markup = markup;
      return true;
    };

    for (const delim of delimiters) {
      const contentStart = pos;

      // 确保开始符号在行首
      if (
        state.src.slice(contentStart, contentStart + delim.open.length) !== delim.open
      ) {
        continue;
      }

      const openEnd = contentStart + delim.open.length;
      const restOfLine = state.src.slice(openEnd, max).trim();

      // 单行块的第一个未转义结束符必须位于行尾。$$a$$ and $$b$$ 交给行内规则。
      if (
        restOfLine &&
        (!restOfLine.endsWith(delim.close) ||
          findClose(restOfLine, delim.close, 0) !==
            restOfLine.length - delim.close.length)
      ) {
        continue;
      }

      if (silent) {
        return true;
      }

      if (restOfLine) {
        return createMathToken(
          restOfLine.slice(0, -delim.close.length),
          start + 1,
          delim.open
        );
      }

      // 开始符号单独占一行时，继续查找多行公式的结束符。
      let next = start + 1;
      let found = false;
      let lastLine = '';

      for (; next < end; next++) {
        const linePos = state.bMarks[next] + state.tShift[next];
        const lineMax = state.eMarks[next];

        if (linePos < lineMax && state.tShift[next] < state.blkIndent) {
          break;
        }

        const lineContent = state.src.slice(linePos, lineMax).trimEnd();
        const lastPos = lineContent.length - delim.close.length;
        if (lineContent.endsWith(delim.close) && !isEscaped(lineContent, lastPos)) {
          lastLine = lineContent.slice(0, lastPos);
          found = true;
          break;
        }
      }

      if (!found) {
        continue;
      }

      const middleLines = state.getLines(start + 1, next, state.tShift[start], true);
      const content = middleLines + (lastLine.trim() ? lastLine : '');

      return createMathToken(content, next + 1, delim.open);
    }

    return false;
  };

const KatexPlugin = (
  md: markdownit,
  { katexRef, inlineDelimiters, blockDelimiters }: KatexOptions
) => {
  const renderKatex = (token: Token, slf: Renderer, displayMode = false) => {
    if (!katexRef.value) {
      // KaTeX 默认在 mounted 后异步加载，首屏公式必须按普通文本输出，不能让
      // token.content 绕过 html_inline/html_block 的 XSS 处理直接进入 innerHTML。
      return renderTokenContent(token, md.utils.escapeHtml(token.content), slf);
    }

    const baseConfig = { throwOnError: false, displayMode, trust: false };
    const configured = globalConfig.katexConfig(baseConfig);
    const html = katexRef.value.renderToString(token.content, {
      ...baseConfig,
      ...configured,
      // 配置其他选项不应隐式开放 HTML 命令；调用方仍可显式传 true 或判断函数。
      trust: configured?.trust ?? false
    });

    token.attrSet('data-processed', '');
    return renderTokenContent(token, String(html), slf);
  };

  const katexInline: Renderer.RenderRule = (tokens, idx, options, env, slf) => {
    return renderKatex(tokens[idx], slf);
  };

  const katexBlock: Renderer.RenderRule = (tokens, idx, options, env, slf) => {
    return renderKatex(tokens[idx], slf, true);
  };

  md.inline.ruler.before(
    'escape',
    'math_inline',
    create_math_inline({
      delimiters: inlineDelimiters || delimiters.inline,
      className: `${prefix}-katex-inline`,
      tag: 'span'
    })
  );
  md.block.ruler.after(
    'blockquote',
    'math_block',
    create_math_block({
      delimiters: blockDelimiters || delimiters.block,
      className: `${prefix}-katex-block`,
      tag: 'p'
    }),
    {
      alt: ['paragraph', 'reference', 'blockquote', 'list']
    }
  );

  md.renderer.rules.math_inline = katexInline;
  md.renderer.rules.math_block = katexBlock;
};

export default KatexPlugin;
