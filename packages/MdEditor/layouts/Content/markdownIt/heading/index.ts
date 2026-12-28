import markdownit from 'markdown-it';
import { Ref } from 'vue';
import { HeadList, MdHeadingId } from '~/type';

export interface HeadingPluginOps extends markdownit.Options {
  mdHeadingId: MdHeadingId;
  headsRef: Ref<HeadList[]>;
}

const HeadingPlugin = (md: markdownit, options: HeadingPluginOps) => {
  md.renderer.rules.heading_open = (tokens, idx) => {
    const token = tokens[idx];

    const text =
      tokens[idx + 1].children?.reduce((p, c) => {
        return (
          p +
          (['text', 'code_inline', 'math_inline'].includes(c.type) ? c.content || '' : '')
        );
      }, '') || '';

    // setext 标题的 markup 只有一个 = 或 -，层级要从 tag（h1~h6）取
    const level = Number(token.tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;

    options.headsRef.value.push({
      text,
      level,
      line: token.map![0],
      currentToken: token,
      nextToken: tokens[idx + 1]
    });

    // 嵌套的标题也在目录中，同样需要 id
    if (token.map) {
      token.attrSet(
        'id',
        options.mdHeadingId({
          text,
          level,
          index: options.headsRef.value.length,
          currentToken: token,
          nextToken: tokens[idx + 1]
        })
      );
    }

    return md.renderer.renderToken(tokens, idx, options);
  };

  md.renderer.rules.heading_close = (tokens, idx, opts, _env, self) => {
    return self.renderToken(tokens, idx, opts);
  };
};

export default HeadingPlugin;
