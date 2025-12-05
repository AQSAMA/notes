import { useRef, useEffect, useCallback, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useNotesStore } from "../stores/notesStore";

interface AutoSaveOptions {
  noteId: string | null;
  title: string;
  content: string;
  delay?: number;
  enabled?: boolean;
}

interface AutoSaveReturn {
  save: () => Promise<void>;
  isSaving: boolean;
  lastSaved: Date | null;
}

export const useDebouncedAutoSave = ({
  noteId,
  title,
  content,
  delay = 1500,
  enabled = true,
}: AutoSaveOptions): AutoSaveReturn => {
  const autoSave = useSettingsStore((state) => state.autoSave);
  const updateNote = useNotesStore((state) => state.updateNote);

  const timeoutRef = useRef<any>(null);
  const isSavingRef = useRef(false);
  const lastSavedRef = useRef<Date | null>(null);
  const pendingSaveRef = useRef<{ title: string; content: string } | null>(
    null,
  );

  // Track if we should auto-save
  const shouldAutoSave = autoSave && enabled && noteId;

  // Manual save function
  const save = useCallback(async () => {
    if (!noteId) return;

    // Prevent concurrent saves
    if (isSavingRef.current) {
      // Queue the save for later
      pendingSaveRef.current = { title, content };
      return;
    }

    isSavingRef.current = true;

    try {
      await updateNote(noteId, title, content);
      lastSavedRef.current = new Date();

      // Check if there's a pending save
      if (pendingSaveRef.current) {
        const pending = pendingSaveRef.current;
        pendingSaveRef.current = null;

        // Only save if content has changed
        if (pending.title !== title || pending.content !== content) {
          await updateNote(noteId, pending.title, pending.content);
          lastSavedRef.current = new Date();
        }
      }
    } catch (error) {
      console.error("Auto-save failed:", error);
    } finally {
      isSavingRef.current = false;
    }
  }, [noteId, title, content, updateNote]);

  // Debounced auto-save effect
  useEffect(() => {
    if (!shouldAutoSave) return;

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set up new debounced save
    timeoutRef.current = setTimeout(() => {
      save();
    }, delay);

    // Cleanup on unmount or when dependencies change
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [shouldAutoSave, title, content, delay, save]);

  // Force save on unmount if there are unsaved changes
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        // Perform immediate save on unmount
        if (noteId) {
          updateNote(noteId, title, content).catch(console.error);
        }
      }
    };
  }, [noteId, title, content, updateNote]);

  return {
    save,
    isSaving: isSavingRef.current,
    lastSaved: lastSavedRef.current,
  };
};

// Hook for tracking save status with state updates
export const useAutoSaveStatus = (noteId: string | null) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const markSaving = useCallback(() => {
    setIsSaving(true);
    setError(null);
  }, []);

  const markSaved = useCallback(() => {
    setIsSaving(false);
    setLastSaved(new Date());
  }, []);

  const markError = useCallback((err: string) => {
    setIsSaving(false);
    setError(err);
  }, []);

  const reset = useCallback(() => {
    setIsSaving(false);
    setLastSaved(null);
    setError(null);
  }, []);

  // Reset when note changes
  useEffect(() => {
    reset();
  }, [noteId, reset]);

  return {
    isSaving,
    lastSaved,
    error,
    markSaving,
    markSaved,
    markError,
    reset,
  };
};

// Utility to format last saved time
export const formatLastSaved = (date: Date | null): string => {
  if (!date) return "";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 5) {
    return "Just saved";
  } else if (diffSec < 60) {
    return `Saved ${diffSec}s ago`;
  } else if (diffMin < 60) {
    return `Saved ${diffMin}m ago`;
  } else if (diffHour < 24) {
    return `Saved ${diffHour}h ago`;
  } else {
    return `Saved on ${date.toLocaleDateString()}`;
  }
};

export default useDebouncedAutoSave;
