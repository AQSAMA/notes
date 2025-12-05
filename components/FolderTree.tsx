import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { FolderTreeNode } from '../types';

interface FolderTreeItemProps {
  folder: FolderTreeNode;
  level: number;
  selectedPath: string | null;
  onFolderPress: (folder: FolderTreeNode) => void;
  onFolderLongPress: (folder: FolderTreeNode) => void;
  onToggleExpand: (folderId: string) => void;
}

const FolderTreeItem: React.FC<FolderTreeItemProps> = ({
  folder,
  level,
  selectedPath,
  onFolderPress,
  onFolderLongPress,
  onToggleExpand,
}) => {
  const theme = useTheme();
  const rotateAnim = React.useRef(new Animated.Value(folder.isExpanded ? 1 : 0)).current;
  const hasChildren = folder.children && folder.children.length > 0;
  const isSelected = selectedPath === folder.path;

  React.useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: folder.isExpanded ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [folder.isExpanded, rotateAnim]);

  const handlePress = useCallback(() => {
    onFolderPress(folder);
  }, [folder, onFolderPress]);

  const handleLongPress = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Haptics not available
    }
    onFolderLongPress(folder);
  }, [folder, onFolderLongPress]);

  const handleToggleExpand = useCallback(
    (e: any) => {
      e.stopPropagation();
      if (hasChildren) {
        onToggleExpand(folder.id);
      }
    },
    [folder.id, hasChildren, onToggleExpand]
  );

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  const styles = StyleSheet.create({
    container: {
      marginVertical: 1,
    },
    itemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      paddingRight: theme.spacing.md,
      paddingLeft: theme.spacing.md + level * 20,
      backgroundColor: isSelected ? theme.colors.surfaceHighlight : 'transparent',
      borderRadius: theme.borderRadius.md,
      marginHorizontal: theme.spacing.xs,
    },
    expandButton: {
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.xs,
    },
    expandPlaceholder: {
      width: 24,
      marginRight: theme.spacing.xs,
    },
    folderIcon: {
      marginRight: theme.spacing.sm,
    },
    folderName: {
      flex: 1,
      fontSize: theme.fontSize.md,
      color: isSelected ? theme.colors.text : theme.colors.textSecondary,
      fontWeight: isSelected ? theme.fontWeight.medium : theme.fontWeight.regular,
    },
    childrenContainer: {
      overflow: 'hidden',
    },
    noteCount: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
      marginLeft: theme.spacing.sm,
    },
  });

  return (
    <View style={styles.container}>
      <Pressable
        onPress={handlePress}
        onLongPress={handleLongPress}
        delayLongPress={500}
        style={({ pressed }) => [
          styles.itemContainer,
          pressed && { backgroundColor: theme.colors.surfaceHighlight },
        ]}
      >
        {hasChildren ? (
          <TouchableOpacity
            onPress={handleToggleExpand}
            style={styles.expandButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Animated.View style={{ transform: [{ rotate: rotation }] }}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.colors.textTertiary}
              />
            </Animated.View>
          </TouchableOpacity>
        ) : (
          <View style={styles.expandPlaceholder} />
        )}

        <Ionicons
          name={folder.isExpanded && hasChildren ? 'folder-open' : 'folder'}
          size={20}
          color={folder.color || theme.colors.folderColors.default}
          style={styles.folderIcon}
        />

        <Text style={styles.folderName} numberOfLines={1}>
          {folder.name}
        </Text>
      </Pressable>

      {folder.isExpanded && hasChildren && (
        <View style={styles.childrenContainer}>
          {folder.children.map((child) => (
            <FolderTreeItem
              key={child.id}
              folder={child}
              level={level + 1}
              selectedPath={selectedPath}
              onFolderPress={onFolderPress}
              onFolderLongPress={onFolderLongPress}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </View>
      )}
    </View>
  );
};

interface FolderTreeProps {
  folders: FolderTreeNode[];
  selectedPath: string | null;
  onFolderPress: (folder: FolderTreeNode) => void;
  onFolderLongPress: (folder: FolderTreeNode) => void;
  onToggleExpand: (folderId: string) => void;
  showCreateButton?: boolean;
  onCreateFolder?: () => void;
}

const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  selectedPath,
  onFolderPress,
  onFolderLongPress,
  onToggleExpand,
  showCreateButton = true,
  onCreateFolder,
}) => {
  const theme = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
    headerText: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    addButton: {
      padding: theme.spacing.xs,
    },
    emptyState: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    emptyText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textTertiary,
      textAlign: 'center',
    },
    list: {
      paddingBottom: theme.spacing.md,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Folders</Text>
        {showCreateButton && onCreateFolder && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={onCreateFolder}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.list}>
        {folders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No folders yet</Text>
          </View>
        ) : (
          folders.map((folder) => (
            <FolderTreeItem
              key={folder.id}
              folder={folder}
              level={0}
              selectedPath={selectedPath}
              onFolderPress={onFolderPress}
              onFolderLongPress={onFolderLongPress}
              onToggleExpand={onToggleExpand}
            />
          ))
        )}
      </View>
    </View>
  );
};

export default FolderTree;
