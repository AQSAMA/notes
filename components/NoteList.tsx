import React, { useCallback, useState } from "react";
import { View, FlatList, StyleSheet, RefreshControl, Text } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Note } from "../types";
import NoteItem from "./NoteItem";
import EmptyState from "./EmptyState";

interface NoteListProps {
  notes: Note[];
  onNotePress: (note: Note) => void;
  onNoteDelete: (noteId: string) => void;
  onRefresh?: () => Promise<void>;
  isLoading?: boolean;
  emptyStateTitle?: string;
  emptyStateSubtitle?: string;
  emptyStateIcon?:
    | "document-text-outline"
    | "trash-outline"
    | "folder-outline"
    | "search-outline";
  showFolderPath?: boolean;
  ListHeaderComponent?: React.ReactElement;
}

const NoteList: React.FC<NoteListProps> = ({
  notes,
  onNotePress,
  onNoteDelete,
  onRefresh,
  isLoading = false,
  emptyStateTitle = "No notes",
  emptyStateSubtitle = "Tap the + button to create a new note",
  emptyStateIcon = "document-text-outline",
  showFolderPath = false,
  ListHeaderComponent,
}) => {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  const renderItem = useCallback(
    ({ item }: { item: Note }) => (
      <NoteItem
        note={item}
        onPress={() => onNotePress(item)}
        onDelete={() => onNoteDelete(item.id)}
        showFolder={showFolderPath}
      />
    ),
    [onNotePress, onNoteDelete, showFolderPath],
  );

  const keyExtractor = useCallback((item: Note) => item.id, []);

  const renderSeparator = useCallback(
    () => (
      <View
        style={[
          styles.separator,
          { backgroundColor: theme.colors.borderLight },
        ]}
      />
    ),
    [theme.colors.borderLight],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return null;
    }
    return (
      <EmptyState
        icon={emptyStateIcon}
        title={emptyStateTitle}
        subtitle={emptyStateSubtitle}
      />
    );
  }, [isLoading, emptyStateIcon, emptyStateTitle, emptyStateSubtitle]);

  return (
    <FlatList
      data={notes}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={[
        styles.listContent,
        notes.length === 0 && styles.emptyListContent,
      ]}
      style={[styles.list, { backgroundColor: theme.colors.background }]}
      ItemSeparatorComponent={renderSeparator}
      ListEmptyComponent={renderEmpty}
      ListHeaderComponent={ListHeaderComponent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.textSecondary}
            colors={[theme.colors.accent]}
            progressBackgroundColor={theme.colors.surface}
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
      bounces={true}
      overScrollMode="always"
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 100, // Space for FAB
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  separator: {
    height: 1,
    marginLeft: 16,
  },
});

export default NoteList;
