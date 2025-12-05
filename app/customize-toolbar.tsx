import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DraggableFlatList, {
  ScaleDecorator,
  RenderItemParams,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { useSettingsStore } from '../stores/settingsStore';
import { ToolbarItem } from '../types';

export default function CustomizeToolbarScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    toolbarItems,
    reorderToolbarItems,
    toggleToolbarItemVisibility,
    resetToolbarToDefaults,
  } = useSettingsStore();

  const [items, setItems] = useState<ToolbarItem[]>(
    [...toolbarItems].sort((a, b) => a.order - b.order)
  );

  const handleDragEnd = useCallback(
    ({ data }: { data: ToolbarItem[] }) => {
      setItems(data);
      const orderedIds = data.map((item) => item.id);
      reorderToolbarItems(orderedIds);
    },
    [reorderToolbarItems]
  );

  const handleToggleVisibility = useCallback(
    async (itemId: string) => {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        // Haptics not available
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, isVisible: !item.isVisible } : item
        )
      );
      toggleToolbarItemVisibility(itemId);
    },
    [toggleToolbarItemVisibility]
  );

  const handleReset = useCallback(() => {
    resetToolbarToDefaults();
    setItems([...useSettingsStore.getState().toolbarItems].sort((a, b) => a.order - b.order));
  }, [resetToolbarToDefaults]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const getIconName = (action: string): keyof typeof Ionicons.glyphMap => {
    const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
      undo: 'arrow-undo',
      redo: 'arrow-redo',
      bold: 'text',
      italic: 'text-outline',
      underline: 'remove-outline',
      strikethrough: 'remove',
      heading: 'text',
      'bullet-list': 'list',
      'numbered-list': 'list-outline',
      checkbox: 'checkbox-outline',
      link: 'link',
      code: 'code-slash',
      quote: 'chatbox-ellipses-outline',
      divider: 'remove-outline',
      image: 'image-outline',
    };
    return iconMap[action] || 'help-outline';
  };

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<ToolbarItem>) => {
      return (
        <ScaleDecorator>
          <TouchableOpacity
            onLongPress={drag}
            disabled={isActive}
            delayLongPress={150}
            style={[
              styles.itemContainer,
              {
                backgroundColor: isActive
                  ? theme.colors.surfaceHighlight
                  : theme.colors.card,
                borderColor: isActive
                  ? theme.colors.accent
                  : theme.colors.borderLight,
              },
            ]}
            activeOpacity={0.7}
          >
            <View style={styles.itemLeft}>
              <View style={styles.dragHandle}>
                <Ionicons
                  name="reorder-three"
                  size={24}
                  color={theme.colors.textTertiary}
                />
              </View>
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: item.isVisible
                      ? theme.colors.accent + '20'
                      : theme.colors.surfaceHighlight,
                  },
                ]}
              >
                <Ionicons
                  name={getIconName(item.action)}
                  size={20}
                  color={
                    item.isVisible ? theme.colors.accent : theme.colors.textTertiary
                  }
                />
              </View>
              <Text
                style={[
                  styles.itemName,
                  {
                    color: item.isVisible
                      ? theme.colors.text
                      : theme.colors.textTertiary,
                  },
                ]}
              >
                {item.name}
              </Text>
            </View>
            <Switch
              value={item.isVisible}
              onValueChange={() => handleToggleVisibility(item.id)}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.accent,
              }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </ScaleDecorator>
      );
    },
    [theme, handleToggleVisibility]
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.md,
      paddingTop: insets.top + theme.spacing.sm,
      paddingBottom: theme.spacing.md,
      backgroundColor: theme.colors.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    backButton: {
      padding: theme.spacing.sm,
      marginRight: theme.spacing.sm,
    },
    headerTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.text,
    },
    resetButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    resetButtonText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.accent,
      fontWeight: theme.fontWeight.medium,
    },
    infoContainer: {
      backgroundColor: theme.colors.surfaceElevated,
      marginHorizontal: theme.spacing.md,
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      flexDirection: 'row',
      alignItems: 'center',
    },
    infoText: {
      flex: 1,
      marginLeft: theme.spacing.md,
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    listContainer: {
      flex: 1,
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
    },
    listContent: {
      paddingBottom: insets.bottom + theme.spacing.xl,
    },
    itemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
    },
    itemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    dragHandle: {
      marginRight: theme.spacing.sm,
      opacity: 0.6,
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    itemName: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.medium,
    },
    previewSection: {
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
      paddingBottom: insets.bottom + theme.spacing.md,
    },
    previewTitle: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: theme.spacing.md,
    },
    previewToolbar: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.spacing.xs,
    },
    previewButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surfaceElevated,
    },
  });

  const visibleItems = items.filter((item) => item.isVisible);

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customize Toolbar</Text>
        </View>
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.infoContainer}>
        <Ionicons
          name="information-circle-outline"
          size={22}
          color={theme.colors.textSecondary}
        />
        <Text style={styles.infoText}>
          Long press and drag to reorder. Toggle the switch to show or hide
          tools in the editor toolbar.
        </Text>
      </View>

      {/* Draggable List */}
      <View style={styles.listContainer}>
        <DraggableFlatList
          data={items}
          onDragEnd={handleDragEnd}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onDragBegin={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
              () => {}
            );
          }}
        />
      </View>

      {/* Preview */}
      <View style={styles.previewSection}>
        <Text style={styles.previewTitle}>Preview</Text>
        <View style={styles.previewToolbar}>
          {visibleItems.map((item) => (
            <View key={item.id} style={styles.previewButton}>
              <Ionicons
                name={getIconName(item.action)}
                size={18}
                color={theme.colors.text}
              />
            </View>
          ))}
        </View>
      </View>
    </GestureHandlerRootView>
  );
}
