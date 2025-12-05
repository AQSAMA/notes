import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../stores/settingsStore';
import { exportAndShareFolder } from '../../services/exportService';
import { ThemeMode } from '../../types';

export default function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const {
    autoSave,
    showLinkPreviews,
    theme: currentTheme,
    setAutoSave,
    setShowLinkPreviews,
    setTheme,
    resetAllSettings,
  } = useSettingsStore();

  // Set up header
  React.useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.headerButton}
        >
          <Ionicons name="menu" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, theme.colors.text]);

  const handleThemeChange = useCallback(() => {
    const themeOptions: ThemeMode[] = ['system', 'dark', 'light'];
    const currentIndex = themeOptions.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themeOptions.length;
    setTheme(themeOptions[nextIndex]);
  }, [currentTheme, setTheme]);

  const getThemeLabel = (themeValue: ThemeMode): string => {
    switch (themeValue) {
      case 'system':
        return 'System';
      case 'dark':
        return 'Dark';
      case 'light':
        return 'Light';
      default:
        return 'System';
    }
  };

  const handleExportAllNotes = useCallback(async () => {
    try {
      await exportAndShareFolder('', 'all-notes');
    } catch (error) {
      Alert.alert('Export Failed', 'Unable to export notes. Please try again.');
    }
  }, []);

  const handleCustomizeToolbar = useCallback(() => {
    router.push('/customize-toolbar');
  }, [router]);

  const handleResetSettings = useCallback(() => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to their defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAllSettings();
          },
        },
      ]
    );
  }, [resetAllSettings]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: insets.bottom + 24,
    },
    section: {
      marginTop: theme.spacing.xl,
      paddingHorizontal: theme.spacing.lg,
    },
    sectionTitle: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: theme.spacing.md,
      marginLeft: theme.spacing.xs,
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.xl,
      overflow: 'hidden',
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.lg,
      paddingHorizontal: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    settingRowLast: {
      borderBottomWidth: 0,
    },
    settingIcon: {
      width: 36,
      height: 36,
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.medium,
      color: theme.colors.text,
    },
    settingDescription: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    settingValue: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginRight: theme.spacing.xs,
    },
    chevron: {
      marginLeft: theme.spacing.xs,
    },
    destructiveText: {
      color: theme.colors.error,
    },
    headerButton: {
      padding: 8,
      marginHorizontal: 8,
    },
    versionContainer: {
      alignItems: 'center',
      marginTop: theme.spacing.xxxl,
      paddingBottom: theme.spacing.xl,
    },
    versionText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textTertiary,
    },
    appName: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={handleThemeChange}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.surfaceHighlight },
                ]}
              >
                <Ionicons
                  name={theme.isDark ? 'moon' : 'sunny'}
                  size={20}
                  color={theme.colors.text}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Theme</Text>
                <Text style={styles.settingDescription}>
                  Choose your preferred appearance
                </Text>
              </View>
              <Text style={styles.settingValue}>{getThemeLabel(currentTheme)}</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textTertiary}
                style={styles.chevron}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Editor Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Editor</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.folderColors.green + '20' },
                ]}
              >
                <Ionicons
                  name="save-outline"
                  size={20}
                  color={theme.colors.folderColors.green}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Auto save</Text>
                <Text style={styles.settingDescription}>
                  Automatically save changes as you type
                </Text>
              </View>
              <Switch
                value={autoSave}
                onValueChange={setAutoSave}
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.accent,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.settingRow}>
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.folderColors.blue + '20' },
                ]}
              >
                <Ionicons
                  name="link-outline"
                  size={20}
                  color={theme.colors.folderColors.blue}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Show link previews</Text>
                <Text style={styles.settingDescription}>
                  Display previews for URLs in notes
                </Text>
              </View>
              <Switch
                value={showLinkPreviews}
                onValueChange={setShowLinkPreviews}
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.accent,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={handleCustomizeToolbar}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.folderColors.purple + '20' },
                ]}
              >
                <Ionicons
                  name="construct-outline"
                  size={20}
                  color={theme.colors.folderColors.purple}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Customize toolbar</Text>
                <Text style={styles.settingDescription}>
                  Reorder or hide toolbar items
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textTertiary}
                style={styles.chevron}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={handleExportAllNotes}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.folderColors.orange + '20' },
                ]}
              >
                <Ionicons
                  name="download-outline"
                  size={20}
                  color={theme.colors.folderColors.orange}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Export all notes</Text>
                <Text style={styles.settingDescription}>
                  Download all notes as a ZIP file
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textTertiary}
                style={styles.chevron}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Danger Zone Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advanced</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={handleResetSettings}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.colors.error + '20' },
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={20}
                  color={theme.colors.error}
                />
              </View>
              <View style={styles.settingContent}>
                <Text style={[styles.settingTitle, styles.destructiveText]}>
                  Reset settings
                </Text>
                <Text style={styles.settingDescription}>
                  Restore all settings to defaults
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textTertiary}
                style={styles.chevron}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.appName}>Notes App</Text>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    padding: 8,
    marginHorizontal: 8,
  },
});
