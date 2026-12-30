import { mdHeadingId as defaultHeadingId } from '~/props';
import { HeadList, MdHeadingId } from '~/type';

/** 目录默认使用渲染器实际生成的 ID，显式传入的映射仍保持原有行为。 */
export const getHeadingElement = (
  root: Document | ShadowRoot | null | undefined,
  editorId: string,
  heading: HeadList,
  index: number,
  mdHeadingId: MdHeadingId
) => {
  const id =
    mdHeadingId === defaultHeadingId
      ? (heading.currentToken?.attrGet('id') ?? heading.text)
      : mdHeadingId({
          text: heading.text,
          level: heading.level,
          index,
          currentToken: heading.currentToken,
          nextToken: heading.nextToken
        });

  // 同一页面的不同编辑器可以使用相同标题，查询必须限制在绑定的预览中。
  const preview = root?.querySelector(`#${CSS.escape(editorId + '-preview')}`);
  return preview?.querySelector<HTMLElement>(id ? `#${CSS.escape(id)}` : '[id=""]');
};
