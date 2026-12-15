/**
 * 源码来自https://github.com/docarys/markdown-it-admonition
 *
 * 该代码只是正对md-editor-v3系列功能做了适配
 */
import markdownit, { Renderer } from 'markdown-it';
import { prefix } from '~/config';

export interface AdmonitionPluginOps {
  marker: string;
}

const AdmonitionPlugin = (md: markdownit, options: AdmonitionPluginOps) => {
  options = options || {};

  const markers = 3,
    markerStr = options.marker || '!',
    markerChar = markerStr.charCodeAt(0),
    markerLen = markerStr.length;

  const baseClass = `${prefix}-admonition`;
  const render: Renderer.RenderRule = (tokens, idx, _options, _env, self) => {
    const token = tokens[idx];

    if (token.type === 'admonition_open') {
      token.attrJoin(
        'class',
        token.info ? `${baseClass} ${baseClass}-${token.info}` : baseClass
      );
    } else if (token.type === 'admonition_title_open') {
      token.attrJoin('class', `${baseClass}-title`);
    }

    return self.renderToken(tokens, idx, _options);
  };

  md.block.ruler.before(
    'code',
    'admonition',
    (state, startLine, endLine, silent) => {
      let pos,
        nextLine,
        token,
        autoClosed = false,
        start = state.bMarks[startLine] + state.tShift[startLine],
        max = state.eMarks[startLine];

      // Check out the first character quickly,
      // this should filter out most of non-containers
      //
      if (markerChar !== state.src.charCodeAt(start)) {
        return false;
      }

      // Check out the rest of the marker string
      //
      for (pos = start + 1; pos <= max; pos++) {
        if (markerStr[(pos - start) % markerLen] !== state.src[pos]) {
          break;
        }
      }

      const markerCount = Math.floor((pos - start) / markerLen);
      if (markerCount !== markers) {
        return false;
      }

      // Since start is found, we can report success here in validation mode
      //
      if (silent) {
        return true;
      }

      pos -= (pos - start) % markerLen;

      const markup = state.src.slice(start, pos);
      const params = state.src.slice(pos, max).trim();
      // 类型只能占一个 class token；制表符、换页符等空白也必须作为标题分隔符。
      // 使用局部值，避免嵌套解析或 silent 探测覆盖外层提示块的类型和标题。
      const type = params.split(/\s+/, 1)[0];
      const title = params.slice(type.length).trimStart();

      // Search for the end of the block
      //
      nextLine = startLine;

      for (;;) {
        nextLine++;
        if (nextLine >= endLine) {
          // unclosed block should be autoclosed by end of document.
          // also block seems to be autoclosed by end of parent
          break;
        }

        start = state.bMarks[nextLine] + state.tShift[nextLine];
        max = state.eMarks[nextLine];

        if (start < max && state.sCount[nextLine] < state.blkIndent) {
          // non-empty line with negative indent should stop the list:
          // - ```
          //  test
          break;
        }

        if (markerChar !== state.src.charCodeAt(start)) {
          continue;
        }

        if (state.sCount[nextLine] - state.blkIndent >= 4) {
          // closing fence should be indented less than 4 spaces
          continue;
        }

        for (pos = start + 1; pos <= max; pos++) {
          if (markerStr[(pos - start) % markerLen] !== state.src[pos]) {
            break;
          }
        }

        // closing adminition fence must be at least as long as the opening one
        if (Math.floor((pos - start) / markerLen) < markerCount) {
          continue;
        }

        // make sure tail has spaces only
        pos -= (pos - start) % markerLen;
        pos = state.skipSpaces(pos);

        if (pos < max) {
          continue;
        }

        // found!
        autoClosed = true;
        break;
      }

      const oldParent = state.parentType;
      const oldLineMax = state.lineMax;
      // state.parentType = 'admonition';
      // UNKONW
      state.parentType = 'root';

      // this will prevent lazy continuations from ever going past our end marker
      state.lineMax = nextLine;

      token = state.push('admonition_open', 'div', 1);
      token.markup = markup;
      token.block = true;
      token.info = type;
      token.map = [startLine, nextLine];

      // admonition title
      if (title) {
        token = state.push('admonition_title_open', 'p', 1);
        token.markup = markup + ' ' + type;
        token.map = [startLine, nextLine];

        token = state.push('inline', '', 0);
        token.content = title;
        token.map = [startLine, state.line - 1];
        token.children = [];

        token = state.push('admonition_title_close', 'p', -1);
        token.markup = markup + ' ' + type;
      }

      state.md.block.tokenize(state, startLine + 1, nextLine);

      token = state.push('admonition_close', 'div', -1);
      token.markup = state.src.slice(start, pos);
      token.block = true;

      state.parentType = oldParent;
      state.lineMax = oldLineMax;
      state.line = nextLine + (autoClosed ? 1 : 0);

      return true;
    },
    {
      alt: ['paragraph', 'reference', 'blockquote', 'list']
    }
  );
  md.renderer.rules['admonition_open'] = render;
  md.renderer.rules['admonition_title_open'] = render;
  md.renderer.rules['admonition_title_close'] = render;
  md.renderer.rules['admonition_close'] = render;
};

export default AdmonitionPlugin;
