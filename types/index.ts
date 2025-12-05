export interface Note {
  id: string;
  title: string;
  content: string;
  folderPath: string;
  createdAt: number;
  updatedAt: number;
  isDeleted: boolean;
  deletedAt?: number;
}

export interface Folder {
  id: string;
  name: string;
  path: string;
  parentPath: string | null;
  color: string;
  order: number;
  isExpanded: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[];
}

export type ThemeMode = 'system' | 'dark' | 'light';

export interface Settings {
  autoSave: boolean;
  showLinkPreviews: boolean;
  theme: ThemeMode;
  toolbarItems: ToolbarItem[];
}

export interface ToolbarItem {
  id: string;
  name: string;
  icon: string;
  action: string;
  isVisible: boolean;
  order: number;
}

export const DEFAULT_TOOLBAR_ITEMS: ToolbarItem[] = [
  { id: 'undo', name: 'Undo', icon: 'arrow-undo', action: 'undo', isVisible: true, order: 0 },
  { id: 'redo', name: 'Redo', icon: 'arrow-redo', action: 'redo', isVisible: true, order: 1 },
  { id: 'bold', name: 'Bold', icon: 'bold', action: 'bold', isVisible: true, order: 2 },
  { id: 'italic', name: 'Italic', icon: 'italic', action: 'italic', isVisible: true, order: 3 },
  { id: 'underline', name: 'Underline', icon: 'underline', action: 'underline', isVisible: true, order: 4 },
  { id: 'strikethrough', name: 'Strikethrough', icon: 'strikethrough', action: 'strikethrough', isVisible: true, order: 5 },
  { id: 'heading', name: 'Heading', icon: 'text', action: 'heading', isVisible: true, order: 6 },
  { id: 'bullet-list', name: 'Bullet List', icon: 'list', action: 'bullet-list', isVisible: true, order: 7 },
  { id: 'numbered-list', name: 'Numbered List', icon: 'list-number', action: 'numbered-list', isVisible: true, order: 8 },
  { id: 'checkbox', name: 'Checkbox', icon: 'checkbox-outline', action: 'checkbox', isVisible: true, order: 9 },
  { id: 'link', name: 'Link', icon: 'link', action: 'link', isVisible: true, order: 10 },
  { id: 'code', name: 'Code', icon: 'code-slash', action: 'code', isVisible: true, order: 11 },
  { id: 'quote', name: 'Quote', icon: 'chatbox-ellipses', action: 'quote', isVisible: true, order: 12 },
  { id: 'divider', name: 'Divider', icon: 'remove', action: 'divider', isVisible: false, order: 13 },
  { id: 'image', name: 'Image', icon: 'image', action: 'image', isVisible: false, order: 14 },
];

export const DEFAULT_SETTINGS: Settings = {
  autoSave: true,
  showLinkPreviews: true,
  theme: 'dark',
  toolbarItems: DEFAULT_TOOLBAR_ITEMS,
};

export const FOLDER_COLORS = [
  '#FF6B6B', // Red
  '#FF8E53', // Orange
  '#FFD93D', // Yellow
  '#6BCB77', // Green
  '#4D96FF', // Blue
  '#9B59B6', // Purple
  '#E91E63', // Pink
  '#00BCD4', // Cyan
  '#607D8B', // Gray
  '#FFFFFF', // White
];

export interface FolderContextMenuAction {
  id: string;
  label: string;
  icon: string;
  destructive?: boolean;
}

export const FOLDER_CONTEXT_ACTIONS: FolderContextMenuAction[] = [
  { id: 'create-subfolder', label: 'Create subfolder', icon: 'folder-open' },
  { id: 'rename', label: 'Rename', icon: 'pencil' },
  { id: 'change-color', label: 'Change color', icon: 'color-palette' },
  { id: 'delete', label: 'Delete', icon: 'trash', destructive: true },
];

export interface BreadcrumbItem {
  name: string;
  path: string;
}
