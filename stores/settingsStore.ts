import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, ToolbarItem, Settings, DEFAULT_SETTINGS, DEFAULT_TOOLBAR_ITEMS } from '../types';
import { DEFAULT_TOOLBAR_ORDER, ToolbarItemId } from '../constants/toolbar';

interface SettingsState extends Settings {
  // Actions
  setAutoSave: (enabled: boolean) => void;
  setShowLinkPreviews: (enabled: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setToolbarItems: (items: ToolbarItem[]) => void;
  updateToolbarItem: (id: string, updates: Partial<ToolbarItem>) => void;
  reorderToolbarItems: (orderedIds: string[]) => void;
  toggleToolbarItemVisibility: (id: string) => void;
  resetToolbarToDefaults: () => void;
  resetAllSettings: () => void;
  getVisibleToolbarItems: () => ToolbarItem[];
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      // Initial state from defaults
      autoSave: DEFAULT_SETTINGS.autoSave,
      showLinkPreviews: DEFAULT_SETTINGS.showLinkPreviews,
      theme: DEFAULT_SETTINGS.theme,
      toolbarItems: DEFAULT_SETTINGS.toolbarItems,

      // Actions
      setAutoSave: (enabled: boolean) => {
        set({ autoSave: enabled });
      },

      setShowLinkPreviews: (enabled: boolean) => {
        set({ showLinkPreviews: enabled });
      },

      setTheme: (theme: ThemeMode) => {
        set({ theme });
      },

      setToolbarItems: (items: ToolbarItem[]) => {
        set({ toolbarItems: items });
      },

      updateToolbarItem: (id: string, updates: Partial<ToolbarItem>) => {
        const { toolbarItems } = get();
        const updatedItems = toolbarItems.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        );
        set({ toolbarItems: updatedItems });
      },

      reorderToolbarItems: (orderedIds: string[]) => {
        const { toolbarItems } = get();
        const reorderedItems = orderedIds.map((id, index) => {
          const item = toolbarItems.find((i) => i.id === id);
          if (item) {
            return { ...item, order: index };
          }
          return null;
        }).filter((item): item is ToolbarItem => item !== null);

        // Add any items that weren't in the orderedIds array (shouldn't happen, but safety check)
        const remainingItems = toolbarItems.filter(
          (item) => !orderedIds.includes(item.id)
        );
        remainingItems.forEach((item, index) => {
          reorderedItems.push({ ...item, order: reorderedItems.length + index });
        });

        set({ toolbarItems: reorderedItems });
      },

      toggleToolbarItemVisibility: (id: string) => {
        const { toolbarItems } = get();
        const updatedItems = toolbarItems.map((item) =>
          item.id === id ? { ...item, isVisible: !item.isVisible } : item
        );
        set({ toolbarItems: updatedItems });
      },

      resetToolbarToDefaults: () => {
        set({ toolbarItems: DEFAULT_TOOLBAR_ITEMS });
      },

      resetAllSettings: () => {
        set({
          autoSave: DEFAULT_SETTINGS.autoSave,
          showLinkPreviews: DEFAULT_SETTINGS.showLinkPreviews,
          theme: DEFAULT_SETTINGS.theme,
          toolbarItems: DEFAULT_SETTINGS.toolbarItems,
        });
      },

      getVisibleToolbarItems: () => {
        const { toolbarItems } = get();
        return toolbarItems
          .filter((item) => item.isVisible)
          .sort((a, b) => a.order - b.order);
      },
    }),
    {
      name: 'notes-app-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        autoSave: state.autoSave,
        showLinkPreviews: state.showLinkPreviews,
        theme: state.theme,
        toolbarItems: state.toolbarItems,
      }),
    }
  )
);

// Selector hooks for better performance
export const useAutoSave = () => useSettingsStore((state) => state.autoSave);
export const useShowLinkPreviews = () => useSettingsStore((state) => state.showLinkPreviews);
export const useTheme = () => useSettingsStore((state) => state.theme);
export const useToolbarItems = () => useSettingsStore((state) => state.toolbarItems);
export const useVisibleToolbarItems = () => {
  const toolbarItems = useSettingsStore((state) => state.toolbarItems);
  return toolbarItems
    .filter((item) => item.isVisible)
    .sort((a, b) => a.order - b.order);
};
