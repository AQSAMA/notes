import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text, FlatList } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useNotesStore } from '../../stores/notesStore';
import NoteItem from '../../components/NoteItem';
import EmptyState from '../../components/EmptyState';
import { Note } from '../../types';
import { RefreshControl } from 'react-native-gesture-handler';

export default function TrashScreen() {
  const theme = useTheme();
  const router = useRouter();
  const navigation = useNavigation();

  const {
    trashedNotes,
    isLoading,
    loadTrashedNotes,
    restoreNote,
    permanentlyDeleteNote,
    emptyTrash,
  } = useNotesStore();

  const handleEmptyTrash = useCallback(() => {
    Alert.alert(
      'Empty Trash',
      'Are you sure you want to permanently delete all items in trash? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Empty Trash',
          style: 'destructive',
          onPress: async () => {
            try {
              await emptyTrash();
            } catch (error) {
              Alert.alert('Error', 'Failed to empty trash');
            }
          },
        },
      ]
    );
  }, [emptyTrash]);

  useEffect(() => {
    loadTrashedNotes();
  }, [loadTrashedNotes]);

  // Set up header
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.headerButton}
        >
          <Ionicons name="menu" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      ),
      headerRight: () =>
        trashedNotes.length > 0 ? (
          <TouchableOpacity
            onPress={handleEmptyTrash}
            style={styles.headerButton}
          >
            <Ionicons name="trash" size={22} color={theme.colors.error} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, theme.colors.text, theme.colors.error, trashedNotes.length, handleEmptyTrash]);

  const handleNotePress = useCallback(
    (note: Note) => {
      Alert.alert(
        note.title || 'Untitled',
        'What would you like to do with this note?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            onPress: async () => {
              try {
                await restoreNote(note.id);
              } catch (error) {
                Alert.alert('Error', 'Failed to restore note');
              }
            },
          },
          {
            text: 'Delete Forever',
            style: 'destructive',
            onPress: () => handlePermanentDelete(note.id),
          },
        ]
      );
    },
    [restoreNote]
  );

  const handleRestore = useCallback(
    async (noteId: string) => {
      try {
        await restoreNote(noteId);
      } catch (error) {
        Alert.alert('Error', 'Failed to restore note');
      }
    },
    [restoreNote]
  );

  const handlePermanentDelete = useCallback(
    (noteId: string) => {
      Alert.alert(
        'Delete Forever',
        'This note will be permanently deleted. This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await permanentlyDeleteNote(noteId);
              } catch (error) {
                Alert.alert('Error', 'Failed to delete note');
              }
            },
          },
        ]
      );
    },
    [permanentlyDeleteNote]
  );

  const handleRefresh = useCallback(async () => {
    await loadTrashedNotes();
  }, [loadTrashedNotes]);

  const renderItem = useCallback(
    ({ item }: { item: Note }) => (
      <NoteItem
        note={item}
        onPress={handleNotePress}
        onDelete={handlePermanentDelete}
        onRestore={handleRestore}
        isTrashItem={true}
        showFolder={true}
      />
    ),
    [handleNotePress, handlePermanentDelete, handleRestore]
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) return null;
    return (
      <EmptyState
        icon="trash-outline"
        title="Trash is empty"
        subtitle="Deleted notes will appear here"
      />
    );
  }, [isLoading]);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await handleRefresh();
    setRefreshing(false);
  }, [handleRefresh]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    headerButton: {
      padding: 8,
      marginHorizontal: 8,
    },
    listContent: {
      flexGrow: 1,
      paddingBottom: 24,
    },
    emptyListContent: {
      flex: 1,
      justifyContent: 'center',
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
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={trashedNotes}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          trashedNotes.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmpty}
        ListHeaderComponent={
          trashedNotes.length > 0 ? (
            <View style={styles.infoContainer}>
              <Ionicons
                name="information-circle-outline"
                size={22}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.infoText}>
                Swipe left on a note to restore or permanently delete it. Notes in
                trash can be restored at any time.
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.textSecondary}
            colors={[theme.colors.accent]}
            progressBackgroundColor={theme.colors.surface}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    padding: 8,
    marginHorizontal: 8,
  },
});
