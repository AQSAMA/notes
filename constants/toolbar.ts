import { Ionicons } from '@expo/vector-icons';

export type ToolbarItemId =
  | 'undo'
  | 'redo'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'checkList'
  | 'quote'
  | 'code'
  | 'codeBlock'
  | 'link'
  | 'image'
  | 'horizontalRule'
  | 'indent'
  | 'outdent';

export interface ToolbarItem {
  id: ToolbarItemId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  markdown?: string;
  wrapSelection?: boolean;
  prefix?: string;
  suffix?: string;
}

export const TOOLBAR_ITEMS: ToolbarItem[] = [
  {
    id: 'undo',
    label: 'Undo',
    icon: 'arrow-undo',
  },
  {
    id: 'redo',
    label: 'Redo',
    icon: 'arrow-redo',
  },
  {
    id: 'bold',
    label: 'Bold',
    icon: 'text',
    prefix: '**',
    suffix: '**',
    wrapSelection: true,
  },
  {
    id: 'italic',
    label: 'Italic',
    icon: 'text-outline',
    prefix: '_',
    suffix: '_',
    wrapSelection: true,
  },
  {
    id: 'underline',
    label: 'Underline',
    icon: 'remove-outline',
    prefix: '<u>',
    suffix: '</u>',
    wrapSelection: true,
  },
  {
    id: 'strikethrough',
    label: 'Strikethrough',
    icon: 'remove',
    prefix: '~~',
    suffix: '~~',
    wrapSelection: true,
  },
  {
    id: 'heading1',
    label: 'Heading 1',
    icon: 'text',
    prefix: '# ',
  },
  {
    id: 'heading2',
    label: 'Heading 2',
    icon: 'text',
    prefix: '## ',
  },
  {
    id: 'heading3',
    label: 'Heading 3',
    icon: 'text',
    prefix: '### ',
  },
  {
    id: 'bulletList',
    label: 'Bullet List',
    icon: 'list',
    prefix: '- ',
  },
  {
    id: 'numberedList',
    label: 'Numbered List',
    icon: 'list-outline',
    prefix: '1. ',
  },
  {
    id: 'checkList',
    label: 'Checklist',
    icon: 'checkbox-outline',
    prefix: '- [ ] ',
  },
  {
    id: 'quote',
    label: 'Quote',
    icon: 'chatbox-ellipses-outline',
    prefix: '> ',
  },
  {
    id: 'code',
    label: 'Inline Code',
    icon: 'code-slash',
    prefix: '`',
    suffix: '`',
    wrapSelection: true,
  },
  {
    id: 'codeBlock',
    label: 'Code Block',
    icon: 'code',
    prefix: '```\n',
    suffix: '\n```',
    wrapSelection: true,
  },
  {
    id: 'link',
    label: 'Link',
    icon: 'link',
    prefix: '[',
    suffix: '](url)',
    wrapSelection: true,
  },
  {
    id: 'image',
    label: 'Image',
    icon: 'image-outline',
    prefix: '![',
    suffix: '](url)',
    wrapSelection: true,
  },
  {
    id: 'horizontalRule',
    label: 'Horizontal Rule',
    icon: 'remove-outline',
    markdown: '\n---\n',
  },
  {
    id: 'indent',
    label: 'Indent',
    icon: 'arrow-forward',
    prefix: '  ',
  },
  {
    id: 'outdent',
    label: 'Outdent',
    icon: 'arrow-back',
  },
];

export const DEFAULT_TOOLBAR_ORDER: ToolbarItemId[] = [
  'undo',
  'redo',
  'bold',
  'italic',
  'heading1',
  'heading2',
  'bulletList',
  'numberedList',
  'checkList',
  'quote',
  'code',
  'link',
];

export const getToolbarItemById = (id: ToolbarItemId): ToolbarItem | undefined => {
  return TOOLBAR_ITEMS.find(item => item.id === id);
};
