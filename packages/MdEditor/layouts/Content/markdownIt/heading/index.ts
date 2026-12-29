import markdownit, { Token } from 'markdown-it';
import { Ref } from 'vue';
import { mdHeadingId as defaultHeadingId } from '~/props';
import { HeadList, MdHeadingId } from '~/type';

export interface HeadingPluginOps extends markdownit.Options {
  mdHeadingId: MdHeadingId;
  headsRef: Ref<HeadList[]>;
}

const getHeadingText = (token: Token) =>
  token.children?.reduce((p, c) => {
    return (
      p + (['text', 'code_inline', 'math_inline'].includes(c.type) ? c.content || '' : '')
    );
  }, '') || '';

/** 默认 ID 保留标题原文，只为重复项追加不与任何原始标题冲突的后缀。 */
const getDefaultHeadingIds = (tokens: Token[]) => {
  const texts = new Map<number, string>();
  const reserved = new Set<string>();

  // 先保留全文所有原始标题，避免 Example 的重复项抢占后面的 Example-1。
  tokens.forEach((token, index) => {
    if (token.type === 'heading_open' && token.map) {
      const text = getHeadingText(tokens[index + 1]);
      texts.set(index, text);
      reserved.add(text);
    }
  });

  const ids = new Map<number, string>();
  const counters = new Map<string, number>();

  texts.forEach((text, index) => {
    let id = text;
    let suffix = counters.get(text);

    if (suffix !== undefined) {
      do {
        id = `${text}-${++suffix}`;
      } while (reserved.has(id));
    }

    counters.set(text, suffix ?? 0);
    ids.set(index, id);
  });

  return ids;
};

const HeadingPlugin = (md: markdownit, options: HeadingPluginOps) => {
  // 每次解析得到独立的 token 数组，重渲染和不同文章不会共用 ID 分配状态。
  const defaultIds = new WeakMap<Token[], Map<number, string>>();

  md.renderer.rules.heading_open = (tokens, idx) => {
    const token = tokens[idx];
    const text = getHeadingText(tokens[idx + 1]);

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
      let id: string;
      if (options.mdHeadingId === defaultHeadingId) {
        let ids = defaultIds.get(tokens);
        if (!ids) {
          ids = getDefaultHeadingIds(tokens);
          defaultIds.set(tokens, ids);
        }
        id = ids.get(idx) ?? text;
      } else {
        // 自定义标题 ID 策略由使用者负责，不自动调整其返回值。
        id = options.mdHeadingId({
          text,
          level,
          index: options.headsRef.value.length,
          currentToken: token,
          nextToken: tokens[idx + 1]
        });
      }
      token.attrSet('id', id);
    }

    return md.renderer.renderToken(tokens, idx, options);
  };

  md.renderer.rules.heading_close = (tokens, idx, opts, _env, self) => {
    return self.renderToken(tokens, idx, opts);
  };
};

export default HeadingPlugin;
