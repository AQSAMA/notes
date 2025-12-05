import React, { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { useVisibleToolbarItems } from '../stores/settingsStore';
import { ToolbarItem } from '../types';

interface EditorToolbarProps {
  textInputRef: React.RefObject<TextInput>;
  content: string;
  selection: { start: number; end: number };
  onContentChange: (newContent: string) => void;
  onSelectionChange: (selection: { start: number; end: number }) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({
  textInputRef,
  content,
  selection,
  onContentChange,
  onSelectionChange,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
}) => {
  const theme = useTheme();
  const visibleToolbarItems = useVisibleToolbarItems();

  const getSelectedText = useCallback(() => {
    if (selection.start === selection.end) return '';
    return content.substring(selection.start, selection.end);
  }, [content, selection]);

  const insertText = useCallback(
    (textToInsert: string, cursorOffset: number = 0) => {
      const before = content.substring(0, selection.start);
      const after = content.substring(selection.end);
      const newContent = before + textToInsert + after;
      onContentChange(newContent);

      // Set cursor position after insertion
      const newPosition = selection.start + textToInsert.length + cursorOffset;
      setTimeout(() => {
        onSelectionChange({ start: newPosition, end: newPosition });
      }, 10);
    },
    [content, selection, onContentChange, onSelectionChange]
  );

  const wrapSelection = useCallback(
    (prefix: string, suffix: string) => {
      const selectedText = getSelectedText();
      const before = content.substring(0, selection.start);
      const after = content.substring(selection.end);

      if (selectedText) {
        // Wrap selected text
        const newContent = before + prefix + selectedText + suffix + after;
        onContentChange(newContent);

        // Select the wrapped text
        const newStart = selection.start + prefix.length;
        const newEnd = newStart + selectedText.length;
        setTimeout(() => {
          onSelectionChange({ start: newStart, end: newEnd });
        }, 10);
      } else {
        // Insert prefix and suffix with cursor in between
        const newContent = before + prefix + suffix + after;
        onContentChange(newContent);

        const newPosition = selection.start + prefix.length;
        setTimeout(() => {
          onSelectionChange({ start: newPosition, end: newPosition });
        }, 10);
      }
    },
    [content, selection, getSelectedText, onContentChange, onSelectionChange]
  );

  const insertAtLineStart = useCallback(
    (prefix: string) => {
      // Find the start of the current line
      let lineStart = selection.start;
      while (lineStart > 0 && content[lineStart - 1] !== '\n') {
        lineStart--;
      }

      const before = content.substring(0, lineStart);
      const lineContent = content.substring(lineStart);

      // Check if prefix already exists
      if (lineContent.startsWith(prefix)) {
        // Remove the prefix
        const newContent = before + lineContent.substring(prefix.length);
        onContentChange(newContent);
        const newPosition = Math.max(selection.start - prefix.length, lineStart);
        setTimeout(() => {
          onSelectionChange({ start: newPosition, end: newPosition });
        }, 10);
      } else {
        // Add the prefix
        const newContent = before + prefix + lineContent;
        onContentChange(newContent);
        const newPosition = selection.start + prefix.length;
        setTimeout(() => {
          onSelectionChange({ start: newPosition, end: newPosition });
        }, 10);
      }
    },
    [content, selection, onContentChange, onSelectionChange]
  );

  const handleToolbarAction = useCallback(
    async (item: ToolbarItem) => {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        // Haptics not available
      }

      // Ensure keyboard stays visible
      textInputRef.current?.focus();

      switch (item.action) {
        case 'undo':
          onUndo?.();
          break;
        case 'redo':
          onRedo?.();
          break;
        case 'bold':
          wrapSelection('**', '**');
          break;
        case 'italic':
          wrapSelection('_', '_');
          break;
        case 'underline':
          wrapSelection('<u>', '</u>');
          break;
        case 'strikethrough':
          wrapSelection('~~', '~~');
          break;
        case 'heading':
          insertAtLineStart('# ');
          break;
        case 'bullet-list':
          insertAtLineStart('- ');
          break;
        case 'numbered-list':
          insertAtLineStart('1. ');
          break;
        case 'checkbox':
          insertAtLineStart('- [ ] ');
          break;
        case 'link':
          const selectedText = getSelectedText();
          if (selectedText) {
            wrapSelection('[', '](url)');
          } else {
            insertText('[link text](url)', -5);
          }
          break;
        case 'code':
          wrapSelection('`', '`');
          break;
        case 'quote':
          insertAtLineStart('> ');
          break;
        case 'divider':
          insertText('\n---\n', 0);
          break;
        case 'image':
          insertText('![alt text](image_url)', -12);
          break;
        default:
          break;
      }
    },
    [
      textInputRef,
      onUndo,
      onRedo,
      wrapSelection,
      insertAtLineStart,
      insertText,
      getSelectedText,
    ]
  );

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

  const isToolDisabled = (item: ToolbarItem): boolean => {
    if (item.action === 'undo') return !canUndo;
    if (item.action === 'redo') return !canRedo;
    return false;
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    scrollView: {
      flexGrow: 0,
    },
    scrollContent: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
    toolButton: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surfaceElevated,
    },
    toolButtonPressed: {
      backgroundColor: theme.colors.surfaceHighlight,
    },
    toolButtonDisabled: {
      opacity: 0.4,
    },
    separator: {
      width: 1,
      height: 28,
      backgroundColor: theme.colors.borderLight,
      marginHorizontal: theme.spacing.xs,
    },
    keyboardDismissButton: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: theme.borderRadius.md,
      marginLeft: theme.spacing.xs,
    },
  });

  const renderToolButton = (item: ToolbarItem, index: number) => {
    const disabled = isToolDisabled(item);

    // Add separator after redo (index 1 in default order)
    const showSeparator = item.action === 'redo';

    return (
      <React.Fragment key={item.id}>
        <TouchableOpacity
          style={[
            styles.toolButton,
            disabled && styles.toolButtonDisabled,
          ]}
          onPress={() => handleToolbarAction(item)}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Ionicons
            name={getIconName(item.action)}
            size={20}
            color={disabled ? theme.colors.textMuted : theme.colors.text}
          />
        </TouchableOpacity>
        {showSeparator && <View style={styles.separator} />}
      </React.Fragment>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
      >
        {visibleToolbarItems.map((item, index) => renderToolButton(item, index))}

        {/* Keyboard dismiss button */}
        <View style={styles.separator} />
        <TouchableOpacity
          style={styles.keyboardDismissButton}
          onPress={() => Keyboard.dismiss()}
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-down"
            size={22}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default EditorToolbar;
