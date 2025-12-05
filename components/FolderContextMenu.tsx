import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Pressable,
  TextInput,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { FOLDER_COLORS, FOLDER_CONTEXT_ACTIONS, FolderContextMenuAction } from '../types';
import { Folder } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface FolderContextMenuProps {
  visible: boolean;
  folder: Folder | null;
  onClose: () => void;
  onCreateSubfolder: (parentPath: string) => void;
  onRename: (folderId: string, newName: string) => void;
  onDelete: (folderId: string) => void;
  onChangeColor: (folderId: string, color: string) => void;
  position?: { x: number; y: number };
}

type MenuMode = 'actions' | 'rename' | 'color';

const FolderContextMenu: React.FC<FolderContextMenuProps> = ({
  visible,
  folder,
  onClose,
  onCreateSubfolder,
  onRename,
  onDelete,
  onChangeColor,
  position,
}) => {
  const theme = useTheme();
  const [menuMode, setMenuMode] = useState<MenuMode>('actions');
  const [newName, setNewName] = useState('');

  React.useEffect(() => {
    if (visible && folder) {
      setNewName(folder.name);
      setMenuMode('actions');
    }
  }, [visible, folder]);

  const handleAction = async (action: FolderContextMenuAction) => {
    if (!folder) return;

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available
    }

    switch (action.id) {
      case 'create-subfolder':
        onClose();
        onCreateSubfolder(folder.path);
        break;
      case 'rename':
        setMenuMode('rename');
        break;
      case 'change-color':
        setMenuMode('color');
        break;
      case 'delete':
        onClose();
        onDelete(folder.id);
        break;
    }
  };

  const handleRename = () => {
    if (!folder || !newName.trim()) return;
    onRename(folder.id, newName.trim());
    onClose();
  };

  const handleColorSelect = async (color: string) => {
    if (!folder) return;
    try {
      await Haptics.selectionAsync();
    } catch (e) {
      // Haptics not available
    }
    onChangeColor(folder.id, color);
    onClose();
  };

  const handleBackdropPress = () => {
    if (menuMode !== 'actions') {
      setMenuMode('actions');
    } else {
      onClose();
    }
  };

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: theme.colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuContainer: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.xl,
      width: Math.min(SCREEN_WIDTH - 48, 300),
      overflow: 'hidden',
      ...theme.shadows.lg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    headerTextContainer: {
      flex: 1,
    },
    headerTitle: {
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.text,
    },
    headerSubtitle: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
      marginTop: 2,
    },
    actionsContainer: {
      paddingVertical: theme.spacing.sm,
    },
    actionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
    },
    actionItemPressed: {
      backgroundColor: theme.colors.surfaceHighlight,
    },
    actionIcon: {
      width: 32,
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    actionText: {
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
      flex: 1,
    },
    actionTextDestructive: {
      color: theme.colors.error,
    },
    // Rename mode styles
    renameContainer: {
      padding: theme.spacing.lg,
    },
    renameLabel: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
    },
    renameInput: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    renameInputFocused: {
      borderColor: theme.colors.accent,
    },
    renameButtonsContainer: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: theme.spacing.lg,
      gap: theme.spacing.sm,
    },
    renameButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.md,
    },
    renameCancelButton: {
      backgroundColor: theme.colors.surface,
    },
    renameSaveButton: {
      backgroundColor: theme.colors.accent,
    },
    renameButtonText: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.medium,
      color: theme.colors.textSecondary,
    },
    renameSaveButtonText: {
      color: '#FFFFFF',
    },
    // Color picker styles
    colorContainer: {
      padding: theme.spacing.lg,
    },
    colorLabel: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    colorGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    colorOption: {
      width: 44,
      height: 44,
      borderRadius: theme.borderRadius.full,
      justifyContent: 'center',
      alignItems: 'center',
    },
    colorOptionSelected: {
      borderWidth: 3,
      borderColor: theme.colors.text,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      marginTop: theme.spacing.md,
    },
    backButtonText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      marginLeft: theme.spacing.xs,
    },
  });

  const renderActionsMenu = () => (
    <View style={styles.actionsContainer}>
      {FOLDER_CONTEXT_ACTIONS.map((action) => (
        <Pressable
          key={action.id}
          style={({ pressed }) => [
            styles.actionItem,
            pressed && styles.actionItemPressed,
          ]}
          onPress={() => handleAction(action)}
        >
          <View style={styles.actionIcon}>
            <Ionicons
              name={action.icon as any}
              size={22}
              color={action.destructive ? theme.colors.error : theme.colors.textSecondary}
            />
          </View>
          <Text
            style={[
              styles.actionText,
              action.destructive && styles.actionTextDestructive,
            ]}
          >
            {action.label}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.colors.textTertiary}
          />
        </Pressable>
      ))}
    </View>
  );

  const renderRenameMenu = () => (
    <View style={styles.renameContainer}>
      <Text style={styles.renameLabel}>Folder name</Text>
      <TextInput
        style={styles.renameInput}
        value={newName}
        onChangeText={setNewName}
        placeholder="Enter folder name"
        placeholderTextColor={theme.colors.textTertiary}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={handleRename}
      />
      <View style={styles.renameButtonsContainer}>
        <TouchableOpacity
          style={[styles.renameButton, styles.renameCancelButton]}
          onPress={() => setMenuMode('actions')}
        >
          <Text style={styles.renameButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.renameButton, styles.renameSaveButton]}
          onPress={handleRename}
          disabled={!newName.trim()}
        >
          <Text style={[styles.renameButtonText, styles.renameSaveButtonText]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderColorPicker = () => (
    <View style={styles.colorContainer}>
      <Text style={styles.colorLabel}>Choose a color</Text>
      <View style={styles.colorGrid}>
        {FOLDER_COLORS.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorOption,
              { backgroundColor: color },
              folder?.color === color && styles.colorOptionSelected,
            ]}
            onPress={() => handleColorSelect(color)}
          >
            {folder?.color === color && (
              <Ionicons name="checkmark" size={24} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setMenuMode('actions')}
      >
        <Ionicons
          name="arrow-back"
          size={18}
          color={theme.colors.textSecondary}
        />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );

  if (!folder) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.menuContainer}>
              {/* Header */}
              <View style={styles.header}>
                <View
                  style={[
                    styles.headerIcon,
                    { backgroundColor: folder.color || theme.colors.accent },
                  ]}
                >
                  <Ionicons name="folder" size={24} color="#FFFFFF" />
                </View>
                <View style={styles.headerTextContainer}>
                  <Text style={styles.headerTitle} numberOfLines={1}>
                    {folder.name}
                  </Text>
                  {folder.path !== folder.name && (
                    <Text style={styles.headerSubtitle} numberOfLines={1}>
                      {folder.path}
                    </Text>
                  )}
                </View>
              </View>

              {/* Content based on mode */}
              {menuMode === 'actions' && renderActionsMenu()}
              {menuMode === 'rename' && renderRenameMenu()}
              {menuMode === 'color' && renderColorPicker()}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default FolderContextMenu;
