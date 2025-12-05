import React, { useEffect, useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, useNavigation, useLocalSearchParams } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useTheme } from '../../../hooks/useTheme';
import { useNotesStore } from '../../../stores/notesStore';
import { useFoldersStore } from '../../../stores/foldersStore';
import NoteList from '../../../components/NoteList';
import Breadcrumbs from '../../../components/Breadcrumbs';
import FAB from '../../../components/FAB';
import { Note, BreadcrumbItem } from '../../../types';

export default function FolderScreen() {
  const theme = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ path: string[] }>();

  // Reconstruct the folder path from the catch-all route
  const folderPath = useMemo(() => {
    if (!params.path) return '';
    if (Array.isArray(params.path)) {
      return params.path.map(segment => decodeURIComponent(segment)).join('/');
    }
    return decodeURIComponent(params.path);
  }, [params.path]);

  const {
    notes,
    isLoading,
    loadNotesInFolder,
    deleteNote,
    createNote,
  } = useNotesStore();

  const { getFolderByPath, getBreadcrumbs } = useFoldersStore();

  // Get folder info
  const folder = useMemo(() => getFolderByPath(folderPath), [folderPath, getFolderByPath]);

  // Build breadcrumb items
  const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
    return getBreadcrumbs(folderPath);
  }, [folderPath, getBreadcrumbs]);

  // Get folder name for header
  const folderName = useMemo(() => {
    if (!folderPath) return 'Folder';
    const parts = folderPath.split('/');
    return parts[parts.length - 1] || 'Folder';
  }, [folderPath]);

  useEffect(() => {
    loadNotesInFolder(folderPath);
  }, [folderPath, loadNotesInFolder]);

  // Set up header
  useEffect(() => {
    navigation.setOptions({
      title: folderName,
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
            // Could add search or folder options here
          }}
          style={styles.headerButton}
        >
          <Ionicons name="ellipsis-vertical" size={22} color={theme.colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, folderName, theme.colors.text]);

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
    await loadNotesInFolder(folderPath);
  }, [folderPath, loadNotesInFolder]);

  const handleCreateNote = useCallback(async () => {
    try {
      const newNote = await createNote('', '', folderPath);
      router.push(`/editor/${newNote.id}`);
    } catch (error) {
      console.error('Failed to create note:', error);
    }
  }, [createNote, folderPath, router]);

  const handleBreadcrumbNavigate = useCallback(
    (path: string) => {
      router.push(`/folder/${encodeURIComponent(path)}`);
    },
    [router]
  );

  const handleHomePress = useCallback(() => {
    router.push('/');
  }, [router]);

  const ListHeader = useMemo(() => {
    if (breadcrumbItems.length === 0) return undefined;

    return (
      <Breadcrumbs
        items={breadcrumbItems}
        onNavigate={handleBreadcrumbNavigate}
        onHomePress={handleHomePress}
        showHome={true}
      />
    );
  }, [breadcrumbItems, handleBreadcrumbNavigate, handleHomePress]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <NoteList
        notes={notes}
        onNotePress={handleNotePress}
        onNoteDelete={handleNoteDelete}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        emptyStateTitle="No notes in this folder"
        emptyStateSubtitle="Tap the + button to create a new note"
        emptyStateIcon="folder-outline"
        showFolderPath={false}
        ListHeaderComponent={ListHeader}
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
