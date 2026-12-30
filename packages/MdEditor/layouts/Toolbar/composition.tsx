import { inject, ComputedRef, cloneVNode, VNode } from 'vue';

import ToolbarBold from './tools/Bold';
import ToolbarCatalog from './tools/Catalog';
import ToolbarCode from './tools/Code';
import ToolbarCodeRow from './tools/CodeRow';
import ToolbarFullscreen from './tools/Fullscreen';
import ToolbarGithub from './tools/Github';
import ToolbarHtmlPreview from './tools/HtmlPreview';
import ToolbarImage from './tools/Image';
import ToolbarImageDropdown from './tools/ImageDropdown';
import ToolbarItalic from './tools/Italic';
import ToolbarKatex from './tools/Katex';
import ToolbarLink from './tools/Link';
import ToolbarMermaid from './tools/Mermaid';
import ToolbarNext from './tools/Next';
import ToolbarOrderedList from './tools/OrderedList';
import ToolbarPageFullscreen from './tools/PageFullscreen';
import ToolbarPrettier from './tools/Prettier';
import ToolbarPreview from './tools/Preview';
import ToolbarPreviewOnly from './tools/PreviewOnly';
import ToolbarQuote from './tools/Quote';
import ToolbarRevoke from './tools/Revoke';
import ToolbarSave from './tools/Save';
import ToolbarStrikeThrough from './tools/StrikeThrough';
import ToolbarSub from './tools/Sub';
import ToolbarSup from './tools/Sup';
import ToolbarTable from './tools/Table';
import ToolbarTask from './tools/Task';
import ToolbarTitle from './tools/Title';
import ToolbarUnderline from './tools/Underline';
import ToolbarUnorderedList from './tools/UnorderedList';
import Divider from '~/components/Divider';
import { allToolbar } from '~/config';
import {
  InsertContentGenerator,
  PreviewThemes,
  SettingType,
  Themes,
  ToolbarNames
} from '~/type';
import { emitReplace } from '~/utils/replace';

let splitNum = 0;

export const useBarRender = () => {
  const editorId = inject('editorId') as string;
  const theme = inject('theme') as ComputedRef<Themes>;
  const previewTheme = inject('previewTheme') as ComputedRef<PreviewThemes>;
  const language = inject('language') as ComputedRef<string>;
  const disabled = inject('disabled') as ComputedRef<boolean>;
  const noUploadImg = inject('noUploadImg') as boolean;
  const noPrettier = inject('noPrettier') as boolean;
  const codeTheme = inject('codeTheme') as ComputedRef<string>;
  const showToolbarName = inject('showToolbarName') as ComputedRef<boolean>;
  const setting = inject('setting') as ComputedRef<SettingType>;
  const defToolbars = inject('defToolbars') as ComputedRef<VNode | VNode[]>;

  const barRender = (barItem: ToolbarNames) => {
    if (allToolbar.includes(barItem as string)) {
      switch (barItem) {
        case '-': {
          return <Divider key={`bar-${splitNum++}`} />;
        }
        case 'bold': {
          return <ToolbarBold key="bar-bold" />;
        }
        case 'underline': {
          return <ToolbarUnderline key="bar-unorderline" />;
        }
        case 'italic': {
          return <ToolbarItalic key="bar-italic" />;
        }
        case 'strikeThrough': {
          return <ToolbarStrikeThrough key="bar-strikeThrough" />;
        }
        case 'title': {
          return <ToolbarTitle key="bar-title" />;
        }
        case 'sub': {
          return <ToolbarSub key="bar-sub" />;
        }
        case 'sup': {
          return <ToolbarSup key="bar-sup" />;
        }
        case 'quote': {
          return <ToolbarQuote key="bar-quote" />;
        }
        case 'unorderedList': {
          return <ToolbarUnorderedList key="bar-unorderedList" />;
        }
        case 'orderedList': {
          return <ToolbarOrderedList key="bar-orderedList" />;
        }
        case 'task': {
          return <ToolbarTask key="bar-task" />;
        }
        case 'codeRow': {
          return <ToolbarCodeRow key="bar-codeRow" />;
        }
        case 'code': {
          return <ToolbarCode key="bar-code" />;
        }
        case 'link': {
          return <ToolbarLink key="bar-link" />;
        }
        case 'image': {
          return noUploadImg ? (
            <ToolbarImage key="bar-image" />
          ) : (
            <ToolbarImageDropdown key="bar-imageDropdown" />
          );
        }
        case 'table': {
          return <ToolbarTable key="bar-table" />;
        }
        case 'revoke': {
          return <ToolbarRevoke key="bar-revoke" />;
        }
        case 'next': {
          return <ToolbarNext key="bar-next" />;
        }
        case 'save': {
          return <ToolbarSave key="bar-save" />;
        }
        case 'prettier': {
          return !noPrettier && <ToolbarPrettier key="bar-prettier" />;
        }
        case 'pageFullscreen': {
          return (
            !setting.value.fullscreen && (
              <ToolbarPageFullscreen key="bar-pageFullscreen" />
            )
          );
        }
        case 'fullscreen': {
          return <ToolbarFullscreen key="bar-fullscreen" />;
        }
        case 'catalog': {
          return <ToolbarCatalog key="bar-catalog" />;
        }
        case 'preview': {
          return <ToolbarPreview key="bar-preview" />;
        }
        case 'previewOnly': {
          return <ToolbarPreviewOnly key="bar-previewOnly" />;
        }
        case 'htmlPreview': {
          return <ToolbarHtmlPreview key="bar-htmlPreview" />;
        }
        case 'github': {
          return <ToolbarGithub key="bar-github" />;
        }
        case 'mermaid': {
          return <ToolbarMermaid key="bar-mermaid" />;
        }
        case 'katex': {
          return <ToolbarKatex key="bar-katex" />;
        }
      }
    } else if (defToolbars.value instanceof Array) {
      // vue3模板，插槽内容永远是个数组对象
      const defItem = defToolbars.value[barItem as number];

      if (defItem) {
        const defItemCloned = cloneVNode(defItem, {
          theme: defItem.props?.theme || theme.value,
          previewTheme: defItem.props?.theme || previewTheme.value,
          language: defItem.props?.theme || language.value,
          codeTheme: defItem.props?.codeTheme || codeTheme.value,
          // `disabled` 是自定义工具栏的公开属性，只绑定真正的 disabled 状态；
          // 只读下的正文写入由统一替换入口拦截。
          disabled: defItem.props?.disabled || disabled.value,
          showToolbarName: defItem.props?.showToolbarName || showToolbarName.value,
          insert(generate: InsertContentGenerator) {
            emitReplace(editorId, { direct: 'universal', params: { generate } });
          }
        });
        return defItemCloned;
      }

      return '';
    } else if (defToolbars.value?.children instanceof Array) {
      // jsx语法，<></>包裹下，defToolbars是包裹插槽内容的对象
      const defItem = defToolbars.value.children[barItem as number] as VNode;

      if (defItem) {
        const defItemCloned = cloneVNode(defItem, {
          theme: defItem.props?.theme || theme.value,
          previewTheme: defItem.props?.theme || previewTheme.value,
          language: defItem.props?.theme || language.value,
          codeTheme: defItem.props?.codeTheme || codeTheme.value,
          // 只读时仍保留非编辑型自定义操作的可用性。
          disabled: defItem.props?.disabled || disabled.value,
          showToolbarName: defItem.props?.showToolbarName || showToolbarName.value,
          insert(generate: InsertContentGenerator) {
            emitReplace(editorId, { direct: 'universal', params: { generate } });
          }
        });
        return defItemCloned;
      }

      return '';
    } else {
      return '';
    }
  };

  return {
    barRender
  };
};
