import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DraggableFlatList, {
  ScaleDecorator,
  RenderItemParams,
} from 'react-native-draggable-flatlist';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { useFoldersStore } from '../stores/foldersStore';
import { Folder } from '../types';
import { exportAndShareFolder } from '../services/exportService';

export default function ManageFoldersScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    folders,
    reorderFolders,
    deleteFolder,
    moveFolder,
  } = useFoldersStore();

  // Get root-level folders sorted by order
  const rootFolders = folders
    .filter((f) => f.parentPath === null)
    .sort((a, b) => a.order - b.order);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleDragEnd = useCallback(
    async ({ data }: { data: Folder[] }) => {
      const orderedIds = data.map((folder) => folder.id);
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        // Haptics not available
      }
      await reorderFolders(orderedIds);
    },
    [reorderFolders]
  );

  const handleDeleteFolder = useCallback(
    (folder: Folder) => {
      Alert.alert(
        'Delete Folder',
        `Are you sure you want to delete "${folder.name}"? Notes inside will be moved to trash.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteFolder(folder.id);
              } catch (error) {
                Alert.alert('Error', 'Failed to delete folder');
              }
            },
          },
        ]
      );
    },
    [deleteFolder]
  );

  const handleExportFolder = useCallback(async (folder: Folder) => {
    try {
      await exportAndShareFolder(folder.path, folder.name);
    } catch (error) {
      Alert.alert('Export Failed', 'Unable to export folder. Please try again.');
    }
  }, []);

  const handleFolderOptions = useCallback(
    (folder: Folder) => {
      Alert.alert(folder.name, 'Choose an action', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export as ZIP',
          onPress: () => handleExportFolder(folder),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteFolder(folder),
        },
      ]);
    },
    [handleExportFolder, handleDeleteFolder]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<Folder>) => {
      const childCount = folders.filter((f) => f.parentPath === item.path).length;

      return (
        <ScaleDecorator>
          <TouchableOpacity
            onLongPress={drag}
            delayLongPress={150}
            disabled={isActive}
            style={[
              styles.folderItem,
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
            onPress={() => handleFolderOptions(item)}
          >
            <View style={styles.dragHandle}>
              <Ionicons
                name="menu"
                size={20}
                color={theme.colors.textTertiary}
              />
            </View>

            <View
              style={[
                styles.folderIcon,
                { backgroundColor: item.color || theme.colors.folderColors.default },
              ]}
            >
              <Ionicons name="folder" size={18} color="#FFFFFF" />
            </View>

            <View style={styles.folderInfo}>
              <Text
                style={[styles.folderName, { color: theme.colors.text }]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              {item.path !== item.name && (
                <Text
                  style={[styles.folderPath, { color: theme.colors.textTertiary }]}
                  numberOfLines={1}
                >
                  {item.path}
                </Text>
              )}
            </View>

            {childCount > 0 && (
              <View
                style={[
                  styles.childBadge,
                  { backgroundColor: theme.colors.surfaceHighlight },
                ]}
              >
                <Text style={[styles.childCount, { color: theme.colors.textSecondary }]}>
                  {childCount}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => handleFolderOptions(item)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name="ellipsis-vertical"
                size={18}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </ScaleDecorator>
      );
    },
    [theme, folders, handleFolderOptions]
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
    headerRight: {
      width: 40,
    },
    content: {
      flex: 1,
    },
    listContent: {
      padding: theme.spacing.md,
      paddingBottom: insets.bottom + theme.spacing.xl,
    },
    folderItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
    },
    dragHandle: {
      padding: theme.spacing.xs,
      marginRight: theme.spacing.sm,
    },
    folderIcon: {
      width: 36,
      height: 36,
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    folderInfo: {
      flex: 1,
    },
    folderName: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.medium,
    },
    folderPath: {
      fontSize: theme.fontSize.xs,
      marginTop: 2,
    },
    childBadge: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.full,
      marginRight: theme.spacing.sm,
    },
    childCount: {
      fontSize: theme.fontSize.xs,
      fontWeight: theme.fontWeight.medium,
    },
    moreButton: {
      padding: theme.spacing.xs,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.colors.surfaceElevated,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
    },
    emptyTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: theme.fontWeight.medium,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
    },
    emptySubtitle: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      lineHeight: 20,
    },
    infoCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.lg,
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
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Folders</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {rootFolders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="folder-open-outline"
                size={40}
                color={theme.colors.textTertiary}
              />
            </View>
            <Text style={styles.emptyTitle}>No folders yet</Text>
            <Text style={styles.emptySubtitle}>
              Create folders from the sidebar to organize your notes
            </Text>
          </View>
        ) : (
          <DraggableFlatList
            data={rootFolders}
            onDragEnd={handleDragEnd}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.infoCard}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color={theme.colors.textSecondary}
                />
                <Text style={styles.infoText}>
                  Long press and drag to reorder folders. Tap a folder for more options.
                </Text>
              </View>
            }
            activationDistance={10}
          />
        )}
      </View>
    </View>
  );
}
