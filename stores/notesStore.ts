import { create } from 'zustand';
import { Note } from '../types';
import {
  createNote as createNoteFS,
  updateNote as updateNoteFS,
  deleteNote as deleteNoteFS,
  getNote as getNoteFS,
  getAllNotes as getAllNotesFS,
  getNotesInFolder as getNotesInFolderFS,
  getTrashedNotes as getTrashedNotesFS,
  restoreNote as restoreNoteFS,
  permanentlyDeleteNote as permanentlyDeleteNoteFS,
  emptyTrash as emptyTrashFS,
  moveNote as moveNoteFS,
  searchNotes as searchNotesFS,
} from '../services/fileSystem';

interface NotesState {
  notes: Note[];
  trashedNotes: Note[];
  currentNote: Note | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  searchResults: Note[];

  // Actions
  loadAllNotes: () => Promise<void>;
  loadNotesInFolder: (folderPath: string) => Promise<void>;
  loadTrashedNotes: () => Promise<void>;
  loadNote: (noteId: string) => Promise<void>;
  createNote: (title: string, content: string, folderPath?: string) => Promise<Note>;
  updateNote: (noteId: string, title: string, content: string) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  restoreNote: (noteId: string) => Promise<void>;
  permanentlyDeleteNote: (noteId: string) => Promise<void>;
  emptyTrash: () => Promise<void>;
  moveNote: (noteId: string, newFolderPath: string) => Promise<void>;
  searchNotes: (query: string) => Promise<void>;
  clearSearch: () => void;
  setCurrentNote: (note: Note | null) => void;
  clearError: () => void;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  trashedNotes: [],
  currentNote: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  searchResults: [],

  loadAllNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const notes = await getAllNotesFS();
      set({ notes, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load notes',
        isLoading: false,
      });
    }
  },

  loadNotesInFolder: async (folderPath: string) => {
    set({ isLoading: true, error: null });
    try {
      const notes = await getNotesInFolderFS(folderPath);
      set({ notes, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load notes',
        isLoading: false,
      });
    }
  },

  loadTrashedNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const trashedNotes = await getTrashedNotesFS();
      set({ trashedNotes, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load trashed notes',
        isLoading: false,
      });
    }
  },

  loadNote: async (noteId: string) => {
    set({ isLoading: true, error: null });
    try {
      const note = await getNoteFS(noteId);
      set({ currentNote: note, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load note',
        isLoading: false,
      });
    }
  },

  createNote: async (title: string, content: string, folderPath: string = '') => {
    set({ isLoading: true, error: null });
    try {
      const newNote = await createNoteFS(title, content, folderPath);
      set(state => ({
        notes: [newNote, ...state.notes],
        currentNote: newNote,
        isLoading: false,
      }));
      return newNote;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create note',
        isLoading: false,
      });
      throw error;
    }
  },

  updateNote: async (noteId: string, title: string, content: string) => {
    try {
      const updatedNote = await updateNoteFS(noteId, title, content);
      set(state => ({
        notes: state.notes.map(note =>
          note.id === noteId ? updatedNote : note
        ),
        currentNote:
          state.currentNote?.id === noteId ? updatedNote : state.currentNote,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update note',
      });
      throw error;
    }
  },

  deleteNote: async (noteId: string) => {
    set({ isLoading: true, error: null });
    try {
      await deleteNoteFS(noteId);
      const deletedNote = get().notes.find(note => note.id === noteId);
      set(state => ({
        notes: state.notes.filter(note => note.id !== noteId),
        trashedNotes: deletedNote
          ? [{ ...deletedNote, isDeleted: true, deletedAt: Date.now() }, ...state.trashedNotes]
          : state.trashedNotes,
        currentNote: state.currentNote?.id === noteId ? null : state.currentNote,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete note',
        isLoading: false,
      });
      throw error;
    }
  },

  restoreNote: async (noteId: string) => {
    set({ isLoading: true, error: null });
    try {
      const restoredNote = await restoreNoteFS(noteId);
      set(state => ({
        trashedNotes: state.trashedNotes.filter(note => note.id !== noteId),
        notes: [restoredNote, ...state.notes],
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to restore note',
        isLoading: false,
      });
      throw error;
    }
  },

  permanentlyDeleteNote: async (noteId: string) => {
    set({ isLoading: true, error: null });
    try {
      await permanentlyDeleteNoteFS(noteId);
      set(state => ({
        trashedNotes: state.trashedNotes.filter(note => note.id !== noteId),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to permanently delete note',
        isLoading: false,
      });
      throw error;
    }
  },

  emptyTrash: async () => {
    set({ isLoading: true, error: null });
    try {
      await emptyTrashFS();
      set({ trashedNotes: [], isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to empty trash',
        isLoading: false,
      });
      throw error;
    }
  },

  moveNote: async (noteId: string, newFolderPath: string) => {
    set({ isLoading: true, error: null });
    try {
      const movedNote = await moveNoteFS(noteId, newFolderPath);
      set(state => ({
        notes: state.notes.map(note =>
          note.id === noteId ? movedNote : note
        ),
        currentNote:
          state.currentNote?.id === noteId ? movedNote : state.currentNote,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to move note',
        isLoading: false,
      });
      throw error;
    }
  },

  searchNotes: async (query: string) => {
    set({ searchQuery: query, isLoading: true, error: null });
    try {
      if (query.trim() === '') {
        set({ searchResults: [], isLoading: false });
        return;
      }
      const results = await searchNotesFS(query);
      set({ searchResults: results, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to search notes',
        isLoading: false,
      });
    }
  },

  clearSearch: () => {
    set({ searchQuery: '', searchResults: [] });
  },

  setCurrentNote: (note: Note | null) => {
    set({ currentNote: note });
  },

  clearError: () => {
    set({ error: null });
  },
}));
