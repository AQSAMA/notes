import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import {
  View,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Text,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";
import { useNotesStore } from "../../stores/notesStore";
import { useSettingsStore } from "../../stores/settingsStore";
import EditorToolbar from "../../components/EditorToolbar";

interface UndoState {
  content: string;
  title: string;
  selection: { start: number; end: number };
}

export default function EditorScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();
  const noteId = params.id;

  const { currentNote, loadNote, updateNote, isLoading } = useNotesStore();
  const autoSave = useSettingsStore((state) => state.autoSave);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Undo/Redo state
  const [undoStack, setUndoStack] = useState<UndoState[]>([]);
  const [redoStack, setRedoStack] = useState<UndoState[]>([]);
  const lastSavedStateRef = useRef<UndoState | null>(null);

  const textInputRef = useRef<TextInput>(null);
  const titleInputRef = useRef<TextInput>(null);
  const autoSaveTimeoutRef = useRef<any>(null);

  // Load note on mount
  useEffect(() => {
    if (noteId) {
      loadNote(noteId);
    }
  }, [noteId, loadNote]);

  // Populate fields when note is loaded
  useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title);
      setContent(currentNote.content);
      lastSavedStateRef.current = {
        content: currentNote.content,
        title: currentNote.title,
        selection: { start: 0, end: 0 },
      };
      setHasChanges(false);
    }
  }, [currentNote]);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSave || !hasChanges || !noteId) return;

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set up new auto-save timeout
    autoSaveTimeoutRef.current = setTimeout(async () => {
      await handleSave(false);
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [title, content, autoSave, hasChanges, noteId]);

  // Save on unmount if there are changes
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  const handleSave = useCallback(
    async (showFeedback: boolean = true) => {
      if (!noteId) return;

      setIsSaving(true);
      try {
        await updateNote(noteId, title || "Untitled", content);
        setHasChanges(false);
        setLastSaved(new Date());
        lastSavedStateRef.current = { content, title, selection };

        if (showFeedback) {
          // Could show a toast here
        }
      } catch (error) {
        if (showFeedback) {
          Alert.alert("Error", "Failed to save note");
        }
      } finally {
        setIsSaving(false);
      }
    },
    [noteId, title, content, selection, updateNote],
  );

  const handleBack = useCallback(async () => {
    // Save before going back if there are changes
    if (hasChanges && noteId) {
      await handleSave(false);
    }
    router.back();
  }, [hasChanges, noteId, handleSave, router]);

  const handleTitleChange = useCallback((text: string) => {
    // Save current state for undo
    pushUndo();
    setTitle(text);
    setHasChanges(true);
  }, []);

  const handleContentChange = useCallback((text: string) => {
    setContent(text);
    setHasChanges(true);
  }, []);

  const handleSelectionChange = useCallback(
    (event: { nativeEvent: { selection: { start: number; end: number } } }) => {
      setSelection(event.nativeEvent.selection);
    },
    [],
  );

  // Push current state to undo stack
  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-49), // Keep last 50 states
      { content, title, selection },
    ]);
    setRedoStack([]); // Clear redo stack on new change
  }, [content, title, selection]);

  // Undo action
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;

    const prevState = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, { content, title, selection }]);
    setUndoStack((prev) => prev.slice(0, -1));

    setTitle(prevState.title);
    setContent(prevState.content);
    setSelection(prevState.selection);
    setHasChanges(true);
  }, [undoStack, content, title, selection]);

  // Redo action
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;

    const nextState = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, { content, title, selection }]);
    setRedoStack((prev) => prev.slice(0, -1));

    setTitle(nextState.title);
    setContent(nextState.content);
    setSelection(nextState.selection);
    setHasChanges(true);
  }, [redoStack, content, title, selection]);

  // Format last saved time
  const formatLastSaved = useMemo(() => {
    if (!lastSaved) return "";
    const now = new Date();
    const diff = now.getTime() - lastSaved.getTime();
    const seconds = Math.floor(diff / 1000);

    if (seconds < 5) return "Just saved";
    if (seconds < 60) return `Saved ${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Saved ${minutes}m ago`;
    return `Saved at ${lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }, [lastSaved]);

  const handleContentChangeWithUndo = useCallback(
    (text: string) => {
      // Only push to undo stack periodically (not on every keystroke)
      const significantChange =
        Math.abs(text.length - content.length) > 10 ||
        text.split("\n").length !== content.split("\n").length;

      if (significantChange) {
        pushUndo();
      }

      handleContentChange(text);
    },
    [content, pushUndo, handleContentChange],
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.md,
      paddingTop: insets.top + theme.spacing.sm,
      paddingBottom: theme.spacing.sm,
      backgroundColor: theme.colors.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    headerRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    backButton: {
      padding: theme.spacing.sm,
      marginRight: theme.spacing.sm,
    },
    headerTitle: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textTertiary,
    },
    saveButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.accent,
    },
    saveButtonDisabled: {
      backgroundColor: theme.colors.surfaceHighlight,
    },
    saveButtonText: {
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.medium,
      color: "#FFFFFF",
    },
    saveButtonTextDisabled: {
      color: theme.colors.textTertiary,
    },
    moreButton: {
      padding: theme.spacing.sm,
    },
    editorContainer: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: theme.spacing.lg,
      paddingBottom: 100,
    },
    titleInput: {
      fontSize: theme.fontSize.xxl,
      fontWeight: theme.fontWeight.bold,
      color: theme.colors.text,
      marginBottom: theme.spacing.lg,
      padding: 0,
    },
    contentInput: {
      flex: 1,
      fontSize: theme.fontSize.md,
      color: theme.colors.text,
      lineHeight: 24,
      textAlignVertical: "top",
      padding: 0,
      minHeight: 300,
    },
    statusBar: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    statusText: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
    },
    wordCount: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
    },
    keyboardAvoid: {
      flex: 1,
    },
  });

  // Calculate word count
  const wordCount = useMemo(() => {
    if (!content) return 0;
    return content
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
  }, [content]);

  const charCount = content.length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isSaving ? "Saving..." : formatLastSaved}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[
              styles.saveButton,
              (!hasChanges || isSaving) && styles.saveButtonDisabled,
            ]}
            onPress={() => handleSave(true)}
            disabled={!hasChanges || isSaving}
          >
            <Text
              style={[
                styles.saveButtonText,
                (!hasChanges || isSaving) && styles.saveButtonTextDisabled,
              ]}
            >
              Save
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => {
              // Could show more options menu
            }}
          >
            <Ionicons
              name="ellipsis-vertical"
              size={22}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Editor */}
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <View style={styles.editorContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Title Input */}
            <TextInput
              ref={titleInputRef}
              style={styles.titleInput}
              value={title}
              onChangeText={handleTitleChange}
              placeholder="Title"
              placeholderTextColor={theme.colors.textTertiary}
              multiline={false}
              returnKeyType="next"
              blurOnSubmit={true}
              onSubmitEditing={() => textInputRef.current?.focus()}
            />

            {/* Content Input */}
            <TextInput
              ref={textInputRef}
              style={styles.contentInput}
              value={content}
              onChangeText={handleContentChangeWithUndo}
              onSelectionChange={handleSelectionChange}
              placeholder="Start writing..."
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              scrollEnabled={false}
              textAlignVertical="top"
              autoCapitalize="sentences"
              autoCorrect
              autoFocus={!currentNote?.content}
            />
          </ScrollView>

          {/* Status Bar */}
          <View style={styles.statusBar}>
            <Text style={styles.statusText}>
              {currentNote?.folderPath || "All Notes"}
            </Text>
            <Text style={styles.wordCount}>
              {wordCount} words · {charCount} chars
            </Text>
          </View>

          {/* Toolbar */}
          <EditorToolbar
            textInputRef={textInputRef as React.RefObject<TextInput>}
            content={content}
            selection={selection}
            onContentChange={handleContentChangeWithUndo}
            onSelectionChange={(sel) => setSelection(sel)}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
