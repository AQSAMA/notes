import { create } from 'zustand';
import { Folder, FolderTreeNode } from '../types';
import * as FileSystemService from '../services/fileSystem';

interface FoldersState {
  folders: Folder[];
  folderTree: FolderTreeNode[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadFolders: () => Promise<void>;
  createFolder: (name: string, parentPath: string | null, color?: string) => Promise<Folder>;
  renameFolder: (folderId: string, newName: string) => Promise<void>;
  deleteFolder: (folderId: string) => Promise<void>;
  updateFolderColor: (folderId: string, color: string) => Promise<void>;
  toggleFolderExpanded: (folderId: string) => Promise<void>;
  moveFolder: (folderId: string, newParentPath: string | null) => Promise<void>;
  reorderFolders: (folderIds: string[]) => Promise<void>;
  getFolderByPath: (path: string) => Folder | undefined;
  getFolderById: (id: string) => Folder | undefined;
  getChildFolders: (parentPath: string | null) => Folder[];
  getBreadcrumbs: (folderPath: string) => { name: string; path: string }[];
}

export const useFoldersStore = create<FoldersState>((set, get) => ({
  folders: [],
  folderTree: [],
  isLoading: false,
  error: null,

  loadFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      await FileSystemService.initializeFileSystem();
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree, isLoading: false });
    } catch (error) {
      console.error('Error loading folders:', error);
      set({ error: 'Failed to load folders', isLoading: false });
    }
  },

  createFolder: async (name: string, parentPath: string | null, color?: string) => {
    set({ isLoading: true, error: null });
    try {
      const newFolder = await FileSystemService.createFolder(name, parentPath, color);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree, isLoading: false });
      return newFolder;
    } catch (error) {
      console.error('Error creating folder:', error);
      set({ error: 'Failed to create folder', isLoading: false });
      throw error;
    }
  },

  renameFolder: async (folderId: string, newName: string) => {
    set({ isLoading: true, error: null });
    try {
      await FileSystemService.renameFolder(folderId, newName);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree, isLoading: false });
    } catch (error) {
      console.error('Error renaming folder:', error);
      set({ error: 'Failed to rename folder', isLoading: false });
      throw error;
    }
  },

  deleteFolder: async (folderId: string) => {
    set({ isLoading: true, error: null });
    try {
      await FileSystemService.deleteFolder(folderId);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree, isLoading: false });
    } catch (error) {
      console.error('Error deleting folder:', error);
      set({ error: 'Failed to delete folder', isLoading: false });
      throw error;
    }
  },

  updateFolderColor: async (folderId: string, color: string) => {
    set({ error: null });
    try {
      await FileSystemService.updateFolderColor(folderId, color);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree });
    } catch (error) {
      console.error('Error updating folder color:', error);
      set({ error: 'Failed to update folder color' });
      throw error;
    }
  },

  toggleFolderExpanded: async (folderId: string) => {
    try {
      await FileSystemService.toggleFolderExpanded(folderId);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree });
    } catch (error) {
      console.error('Error toggling folder expanded:', error);
    }
  },

  moveFolder: async (folderId: string, newParentPath: string | null) => {
    set({ isLoading: true, error: null });
    try {
      await FileSystemService.moveFolder(folderId, newParentPath);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree, isLoading: false });
    } catch (error) {
      console.error('Error moving folder:', error);
      set({ error: 'Failed to move folder', isLoading: false });
      throw error;
    }
  },

  reorderFolders: async (folderIds: string[]) => {
    try {
      await FileSystemService.reorderFolders(folderIds);
      const folders = await FileSystemService.getAllFolders();
      const folderTree = await FileSystemService.buildFolderTree();
      set({ folders, folderTree });
    } catch (error) {
      console.error('Error reordering folders:', error);
    }
  },

  getFolderByPath: (path: string) => {
    const { folders } = get();
    return folders.find((folder) => folder.path === path);
  },

  getFolderById: (id: string) => {
    const { folders } = get();
    return folders.find((folder) => folder.id === id);
  },

  getChildFolders: (parentPath: string | null) => {
    const { folders } = get();
    return folders
      .filter((folder) => folder.parentPath === parentPath)
      .sort((a, b) => a.order - b.order);
  },

  getBreadcrumbs: (folderPath: string) => {
    if (!folderPath) return [];

    const parts = folderPath.split('/');
    const breadcrumbs: { name: string; path: string }[] = [];

    let currentPath = '';
    for (const part of parts) {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      breadcrumbs.push({
        name: part,
        path: currentPath,
      });
    }

    return breadcrumbs;
  },
}));
