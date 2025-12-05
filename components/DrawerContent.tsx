import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  TouchableWithoutFeedback,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { useFoldersStore } from '../stores/foldersStore';
import FolderTree from './FolderTree';
import FolderContextMenu from './FolderContextMenu';
import { Folder, FolderTreeNode } from '../types';

interface DrawerContentProps {
  onClose?: () => void;
}

const DrawerContent: React.FC<DrawerContentProps> = ({ onClose }) => {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const {
    folderTree,
    loadFolders,
    createFolder,
    renameFolder,
    deleteFolder,
    updateFolderColor,
    toggleFolderExpanded,
  } = useFoldersStore();

  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [createFolderModalVisible, setCreateFolderModalVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [parentFolderPath, setParentFolderPath] = useState<string | null>(null);

  // Determine current selected path from URL
  const currentPath = React.useMemo(() => {
    if (pathname.includes('/folder/')) {
      const pathParts = pathname.split('/folder/')[1];
      return pathParts ? decodeURIComponent(pathParts) : null;
    }
    return null;
  }, [pathname]);

  const isAllNotesSelected = pathname === '/' || pathname === '/index';
  const isTrashSelected = pathname === '/trash';

  const handleNavigateToAllNotes = useCallback(() => {
    router.push('/');
    onClose?.();
  }, [router, onClose]);

  const handleNavigateToTrash = useCallback(() => {
    router.push('/trash');
    onClose?.();
  }, [router, onClose]);

  const handleNavigateToSettings = useCallback(() => {
    router.push('/settings');
    onClose?.();
  }, [router, onClose]);

  const handleNavigateToManageFolders = useCallback(() => {
    router.push('/manage-folders');
    onClose?.();
  }, [router, onClose]);

  const handleFolderPress = useCallback(
    (folder: FolderTreeNode) => {
      router.push(`/folder/${encodeURIComponent(folder.path)}`);
      onClose?.();
    },
    [router, onClose]
  );

  const handleFolderLongPress = useCallback((folder: FolderTreeNode) => {
    setSelectedFolder(folder);
    setContextMenuVisible(true);
  }, []);

  const handleToggleExpand = useCallback(
    (folderId: string) => {
      toggleFolderExpanded(folderId);
    },
    [toggleFolderExpanded]
  );

  const handleCreateFolderPress = useCallback(() => {
    setParentFolderPath(null);
    setNewFolderName('');
    setCreateFolderModalVisible(true);
  }, []);

  const handleCreateSubfolder = useCallback((parentPath: string) => {
    setParentFolderPath(parentPath);
    setNewFolderName('');
    setCreateFolderModalVisible(true);
  }, []);

  const handleCreateFolderConfirm = useCallback(async () => {
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName.trim(), parentFolderPath);
      setCreateFolderModalVisible(false);
      setNewFolderName('');
      setParentFolderPath(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to create folder');
    }
  }, [newFolderName, parentFolderPath, createFolder]);

  const handleRenameFolder = useCallback(
    async (folderId: string, newName: string) => {
      try {
        await renameFolder(folderId, newName);
      } catch (error) {
        Alert.alert('Error', 'Failed to rename folder');
      }
    },
    [renameFolder]
  );

  const handleDeleteFolder = useCallback(
    (folderId: string) => {
      Alert.alert(
        'Delete Folder',
        'Are you sure you want to delete this folder? Notes inside will be moved to trash.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteFolder(folderId);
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

  const handleChangeColor = useCallback(
    async (folderId: string, color: string) => {
      try {
        await updateFolderColor(folderId, color);
      } catch (error) {
        Alert.alert('Error', 'Failed to update folder color');
      }
    },
    [updateFolderColor]
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: insets.top,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    appName: {
      fontSize: theme.fontSize.xxl,
      fontWeight: theme.fontWeight.bold,
      color: theme.colors.text,
    },
    scrollContent: {
      flex: 1,
    },
    navSection: {
      paddingVertical: theme.spacing.sm,
    },
    navItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      marginHorizontal: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
    },
    navItemSelected: {
      backgroundColor: theme.colors.surfaceHighlight,
    },
    navItemIcon: {
      width: 32,
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    navItemText: {
      fontSize: theme.fontSize.md,
      color: theme.colors.textSecondary,
      flex: 1,
    },
    navItemTextSelected: {
      color: theme.colors.text,
      fontWeight: theme.fontWeight.medium,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.borderLight,
      marginVertical: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
    },
    foldersSection: {
      flex: 1,
    },
    footer: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
      paddingVertical: theme.spacing.md,
      paddingBottom: insets.bottom + theme.spacing.md,
    },
    footerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
    },
    footerItemText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginLeft: theme.spacing.md,
    },
    // Create folder modal styles
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.xl,
      padding: theme.spacing.xl,
      width: '85%',
      maxWidth: 340,
      ...theme.shadows.lg,
    },
    modalTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.text,
      marginBottom: theme.spacing.lg,
    },
    modalInput: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.lg,
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
    },
    modalButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.md,
    },
    modalCancelButton: {
      backgroundColor: theme.colors.surface,
    },
    modalCreateButton: {
      backgroundColor: theme.colors.accent,
    },
    modalButtonText: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.medium,
      color: theme.colors.textSecondary,
    },
    modalCreateButtonText: {
      color: '#FFFFFF',
    },
    parentPathText: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.md,
    },
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.appName}>Notes</Text>
      </View>

      {/* Main Navigation */}
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.navSection}>
          {/* All Notes */}
          <TouchableOpacity
            style={[styles.navItem, isAllNotesSelected && styles.navItemSelected]}
            onPress={handleNavigateToAllNotes}
            activeOpacity={0.7}
          >
            <View style={styles.navItemIcon}>
              <Ionicons
                name="document-text"
                size={22}
                color={isAllNotesSelected ? theme.colors.text : theme.colors.textSecondary}
              />
            </View>
            <Text
              style={[
                styles.navItemText,
                isAllNotesSelected && styles.navItemTextSelected,
              ]}
            >
              All notes
            </Text>
          </TouchableOpacity>

          {/* Trash */}
          <TouchableOpacity
            style={[styles.navItem, isTrashSelected && styles.navItemSelected]}
            onPress={handleNavigateToTrash}
            activeOpacity={0.7}
          >
            <View style={styles.navItemIcon}>
              <Ionicons
                name="trash"
                size={22}
                color={isTrashSelected ? theme.colors.text : theme.colors.trash}
              />
            </View>
            <Text
              style={[
                styles.navItemText,
                isTrashSelected && styles.navItemTextSelected,
              ]}
            >
              Trash
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* Folders Section */}
        <View style={styles.foldersSection}>
          <FolderTree
            folders={folderTree}
            selectedPath={currentPath}
            onFolderPress={handleFolderPress}
            onFolderLongPress={handleFolderLongPress}
            onToggleExpand={handleToggleExpand}
            showCreateButton={true}
            onCreateFolder={handleCreateFolderPress}
          />
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerItem}
          onPress={handleNavigateToManageFolders}
          activeOpacity={0.7}
        >
          <Ionicons
            name="folder-open-outline"
            size={20}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.footerItemText}>Manage folders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerItem}
          onPress={handleNavigateToSettings}
          activeOpacity={0.7}
        >
          <Ionicons
            name="settings-outline"
            size={20}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.footerItemText}>Settings</Text>
        </TouchableOpacity>
      </View>

      {/* Folder Context Menu */}
      <FolderContextMenu
        visible={contextMenuVisible}
        folder={selectedFolder}
        onClose={() => {
          setContextMenuVisible(false);
          setSelectedFolder(null);
        }}
        onCreateSubfolder={handleCreateSubfolder}
        onRename={handleRenameFolder}
        onDelete={handleDeleteFolder}
        onChangeColor={handleChangeColor}
      />

      {/* Create Folder Modal */}
      <Modal
        visible={createFolderModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateFolderModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setCreateFolderModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>
                  {parentFolderPath ? 'Create Subfolder' : 'Create Folder'}
                </Text>

                {parentFolderPath && (
                  <Text style={styles.parentPathText}>
                    Inside: {parentFolderPath}
                  </Text>
                )}

                <TextInput
                  style={styles.modalInput}
                  value={newFolderName}
                  onChangeText={setNewFolderName}
                  placeholder="Folder name"
                  placeholderTextColor={theme.colors.textTertiary}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleCreateFolderConfirm}
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalCancelButton]}
                    onPress={() => setCreateFolderModalVisible(false)}
                  >
                    <Text style={styles.modalButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalCreateButton]}
                    onPress={handleCreateFolderConfirm}
                    disabled={!newFolderName.trim()}
                  >
                    <Text style={[styles.modalButtonText, styles.modalCreateButtonText]}>
                      Create
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

export default DrawerContent;
