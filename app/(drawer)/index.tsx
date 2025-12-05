import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useTheme } from '../../hooks/useTheme';
import { useNotesStore } from '../../stores/notesStore';
import NoteList from '../../components/NoteList';
import FAB from '../../components/FAB';
import { Note } from '../../types';

export default function AllNotesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const navigation = useNavigation();

  const {
    notes,
    isLoading,
    loadAllNotes,
    deleteNote,
    createNote,
  } = useNotesStore();

  useEffect(() => {
    loadAllNotes();
  }, [loadAllNotes]);

  // Set up header with menu button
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
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            // Could add search functionality here
          }}
          style={styles.headerButton}
        >
          <Ionicons name="search" size={22} color={theme.colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, theme.colors.text]);

  const handleNotePress = useCallback(
    (note: Note) => {
      router.push(`/editor/${note.id}`);
    },
    [router]
  );

  const handleNoteDelete = useCallback(
    async (noteId: string) => {
      try {
        await deleteNote(noteId);
      } catch (error) {
        console.error('Failed to delete note:', error);
      }
    },
    [deleteNote]
  );

  const handleRefresh = useCallback(async () => {
    await loadAllNotes();
  }, [loadAllNotes]);

  const handleCreateNote = useCallback(async () => {
    try {
      const newNote = await createNote('', '', '');
      router.push(`/editor/${newNote.id}`);
    } catch (error) {
      console.error('Failed to create note:', error);
    }
  }, [createNote, router]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <NoteList
        notes={notes}
        onNotePress={handleNotePress}
        onNoteDelete={handleNoteDelete}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        emptyStateTitle="No notes"
        emptyStateSubtitle="Tap the + button to create your first note"
        emptyStateIcon="document-text-outline"
        showFolderPath={true}
      />
      <FAB onPress={handleCreateNote} icon="add" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    padding: 8,
    marginHorizontal: 8,
  },
});
