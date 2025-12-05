import { useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../stores/settingsStore';
import { colors, lightColors, spacing, borderRadius, fontSize, fontWeight, shadows } from '../constants/theme';
import { ThemeMode } from '../types';

export interface Theme {
  colors: typeof colors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  fontSize: typeof fontSize;
  fontWeight: typeof fontWeight;
  shadows: typeof shadows;
  isDark: boolean;
}

export const useTheme = (): Theme => {
  const systemColorScheme = useColorScheme();
  const themeMode = useSettingsStore((state) => state.theme);

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  const themeColors = useMemo(() => {
    return isDark ? colors : lightColors;
  }, [isDark]);

  return {
    colors: themeColors,
    spacing,
    borderRadius,
    fontSize,
    fontWeight,
    shadows,
    isDark,
  };
};

export const useThemeColors = () => {
  const systemColorScheme = useColorScheme();
  const themeMode = useSettingsStore((state) => state.theme);

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  return isDark ? colors : lightColors;
};

export const useIsDarkMode = (): boolean => {
  const systemColorScheme = useColorScheme();
  const themeMode = useSettingsStore((state) => state.theme);

  return useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);
};

export const useToggleTheme = () => {
  const setTheme = useSettingsStore((state) => state.setTheme);
  const currentTheme = useSettingsStore((state) => state.theme);

  const toggleTheme = useCallback(() => {
    const themeOrder: ThemeMode[] = ['system', 'dark', 'light'];
    const currentIndex = themeOrder.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themeOrder.length;
    setTheme(themeOrder[nextIndex]);
  }, [currentTheme, setTheme]);

  const setSpecificTheme = useCallback((theme: ThemeMode) => {
    setTheme(theme);
  }, [setTheme]);

  return {
    toggleTheme,
    setTheme: setSpecificTheme,
    currentTheme,
  };
};

// Helper hook for getting themed styles
export const useThemedStyles = <T extends Record<string, any>>(
  styleCreator: (theme: Theme) => T
): T => {
  const theme = useTheme();
  return useMemo(() => styleCreator(theme), [theme, styleCreator]);
};
