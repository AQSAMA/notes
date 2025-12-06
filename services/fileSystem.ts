import * as FileSystem from "expo-file-system/legacy";
import { Note, Folder, FolderTreeNode } from "../types";
import { uuid } from "expo-modules-core";

// Base directory for notes storage
const NOTES_DIRECTORY = `${FileSystem.documentDirectory}notes/`;
const TRASH_DIRECTORY = `${FileSystem.documentDirectory}trash/`;
const METADATA_FILE = `${FileSystem.documentDirectory}metadata.json`;

interface Metadata {
  folders: Record<string, Omit<Folder, "path">>;
  notes: Record<string, Omit<Note, "content">>;
  trashedNotes: Record<string, Omit<Note, "content">>;
}

const defaultMetadata: Metadata = {
  folders: {},
  notes: {},
  trashedNotes: {},
};

// Initialize the file system structure
export const initializeFileSystem = async (): Promise<void> => {
  try {
    // Create notes directory if it doesn't exist
    const notesInfo = await FileSystem.getInfoAsync(NOTES_DIRECTORY);
    if (!notesInfo.exists) {
      await FileSystem.makeDirectoryAsync(NOTES_DIRECTORY, {
        intermediates: true,
      });
    }

    // Create trash directory if it doesn't exist
    const trashInfo = await FileSystem.getInfoAsync(TRASH_DIRECTORY);
    if (!trashInfo.exists) {
      await FileSystem.makeDirectoryAsync(TRASH_DIRECTORY, {
        intermediates: true,
      });
    }

    // Create metadata file if it doesn't exist
    const metadataInfo = await FileSystem.getInfoAsync(METADATA_FILE);
    if (!metadataInfo.exists) {
      await FileSystem.writeAsStringAsync(
        METADATA_FILE,
        JSON.stringify(defaultMetadata),
      );
    }
  } catch (error) {
    console.error("Error initializing file system:", error);
    throw error;
  }
};

// Read metadata
export const readMetadata = async (): Promise<Metadata> => {
  try {
    const metadataInfo = await FileSystem.getInfoAsync(METADATA_FILE);
    if (!metadataInfo.exists) {
      await FileSystem.writeAsStringAsync(
        METADATA_FILE,
        JSON.stringify(defaultMetadata),
      );
      return defaultMetadata;
    }
    const content = await FileSystem.readAsStringAsync(METADATA_FILE);
    return JSON.parse(content) as Metadata;
  } catch (error) {
    console.error("Error reading metadata:", error);
    return defaultMetadata;
  }
};

// Write metadata
export const writeMetadata = async (metadata: Metadata): Promise<void> => {
  try {
    await FileSystem.writeAsStringAsync(
      METADATA_FILE,
      JSON.stringify(metadata, null, 2),
    );
  } catch (error) {
    console.error("Error writing metadata:", error);
    throw error;
  }
};

// Get full path for a folder
const getFolderPath = (relativePath: string): string => {
  if (!relativePath || relativePath === "/") {
    return NOTES_DIRECTORY;
  }
  return `${NOTES_DIRECTORY}${relativePath}/`;
};

// Get full path for a note file
const getNotePath = (folderPath: string, noteId: string): string => {
  const basePath = getFolderPath(folderPath);
  return `${basePath}${noteId}.md`;
};

// Folder Operations

export const createFolder = async (
  name: string,
  parentPath: string | null,
  color: string = "#6B7280",
): Promise<Folder> => {
  try {
    const metadata = await readMetadata();
    const id = uuid.v4();
    const relativePath = parentPath ? `${parentPath}/${name}` : name;
    const fullPath = getFolderPath(relativePath);

    // Create the directory
    await FileSystem.makeDirectoryAsync(fullPath, { intermediates: true });

    // Get existing folders count for ordering
    const siblingFolders = Object.values(metadata.folders).filter(
      (f) => f.parentPath === parentPath,
    );

    const folder: Folder = {
      id,
      name,
      path: relativePath,
      parentPath,
      color,
      order: siblingFolders.length,
      isExpanded: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Save to metadata
    metadata.folders[id] = {
      id: folder.id,
      name: folder.name,
      parentPath: folder.parentPath,
      color: folder.color,
      order: folder.order,
      isExpanded: folder.isExpanded,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    };

    await writeMetadata(metadata);
    return folder;
  } catch (error) {
    console.error("Error creating folder:", error);
    throw error;
  }
};

export const renameFolder = async (
  folderId: string,
  newName: string,
): Promise<Folder> => {
  try {
    const metadata = await readMetadata();
    const folderMeta = metadata.folders[folderId];

    if (!folderMeta) {
      throw new Error("Folder not found");
    }

    const oldPath = folderMeta.parentPath
      ? `${folderMeta.parentPath}/${folderMeta.name}`
      : folderMeta.name;
    const newPath = folderMeta.parentPath
      ? `${folderMeta.parentPath}/${newName}`
      : newName;

    const oldFullPath = getFolderPath(oldPath);
    const newFullPath = getFolderPath(newPath);

    // Move the directory
    await FileSystem.moveAsync({
      from: oldFullPath,
      to: newFullPath,
    });

    // Update folder metadata
    folderMeta.name = newName;
    folderMeta.updatedAt = Date.now();

    // Update all child folders paths
    for (const [id, folder] of Object.entries(metadata.folders)) {
      if (folder.parentPath?.startsWith(oldPath)) {
        folder.parentPath = folder.parentPath.replace(oldPath, newPath);
      }
    }

    // Update all notes in this folder and subfolders
    for (const [id, note] of Object.entries(metadata.notes)) {
      if (
        note.folderPath === oldPath ||
        note.folderPath.startsWith(`${oldPath}/`)
      ) {
        note.folderPath = note.folderPath.replace(oldPath, newPath);
      }
    }

    await writeMetadata(metadata);

    return {
      ...folderMeta,
      path: newPath,
    };
  } catch (error) {
    console.error("Error renaming folder:", error);
    throw error;
  }
};

export const deleteFolder = async (folderId: string): Promise<void> => {
  try {
    const metadata = await readMetadata();
    const folderMeta = metadata.folders[folderId];

    if (!folderMeta) {
      throw new Error("Folder not found");
    }

    const folderPath = folderMeta.parentPath
      ? `${folderMeta.parentPath}/${folderMeta.name}`
      : folderMeta.name;
    const fullPath = getFolderPath(folderPath);

    // Move notes to trash instead of deleting
    const notesInFolder = Object.entries(metadata.notes).filter(
      ([_, note]) =>
        note.folderPath === folderPath ||
        note.folderPath.startsWith(`${folderPath}/`),
    );

    for (const [noteId, noteMeta] of notesInFolder) {
      const notePath = getNotePath(noteMeta.folderPath, noteId);
      const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;

      const noteInfo = await FileSystem.getInfoAsync(notePath);
      if (noteInfo.exists) {
        await FileSystem.moveAsync({
          from: notePath,
          to: trashPath,
        });
      }

      metadata.trashedNotes[noteId] = {
        ...noteMeta,
        isDeleted: true,
        deletedAt: Date.now(),
      };
      delete metadata.notes[noteId];
    }

    // Delete all child folders from metadata
    const childFolders = Object.entries(metadata.folders).filter(
      ([_, folder]) =>
        folder.parentPath === folderPath ||
        folder.parentPath?.startsWith(`${folderPath}/`),
    );

    for (const [childId, _] of childFolders) {
      delete metadata.folders[childId];
    }

    // Delete the folder from disk
    const folderInfo = await FileSystem.getInfoAsync(fullPath);
    if (folderInfo.exists) {
      await FileSystem.deleteAsync(fullPath, { idempotent: true });
    }

    // Delete folder from metadata
    delete metadata.folders[folderId];

    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error deleting folder:", error);
    throw error;
  }
};

export const updateFolderColor = async (
  folderId: string,
  color: string,
): Promise<Folder> => {
  try {
    const metadata = await readMetadata();
    const folderMeta = metadata.folders[folderId];

    if (!folderMeta) {
      throw new Error("Folder not found");
    }

    folderMeta.color = color;
    folderMeta.updatedAt = Date.now();

    await writeMetadata(metadata);

    const path = folderMeta.parentPath
      ? `${folderMeta.parentPath}/${folderMeta.name}`
      : folderMeta.name;

    return {
      ...folderMeta,
      path,
    };
  } catch (error) {
    console.error("Error updating folder color:", error);
    throw error;
  }
};

export const toggleFolderExpanded = async (folderId: string): Promise<void> => {
  try {
    const metadata = await readMetadata();
    const folderMeta = metadata.folders[folderId];

    if (!folderMeta) {
      throw new Error("Folder not found");
    }

    folderMeta.isExpanded = !folderMeta.isExpanded;
    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error toggling folder expanded:", error);
    throw error;
  }
};

export const moveFolder = async (
  folderId: string,
  newParentPath: string | null,
): Promise<Folder> => {
  try {
    const metadata = await readMetadata();
    const folderMeta = metadata.folders[folderId];

    if (!folderMeta) {
      throw new Error("Folder not found");
    }

    const oldPath = folderMeta.parentPath
      ? `${folderMeta.parentPath}/${folderMeta.name}`
      : folderMeta.name;
    const newPath = newParentPath
      ? `${newParentPath}/${folderMeta.name}`
      : folderMeta.name;

    if (oldPath === newPath) {
      return { ...folderMeta, path: oldPath };
    }

    // Check if trying to move folder into itself or its children
    if (newParentPath?.startsWith(oldPath)) {
      throw new Error("Cannot move folder into itself");
    }

    const oldFullPath = getFolderPath(oldPath);
    const newFullPath = getFolderPath(newPath);

    // Move the directory
    await FileSystem.moveAsync({
      from: oldFullPath,
      to: newFullPath,
    });

    // Update folder metadata
    folderMeta.parentPath = newParentPath;
    folderMeta.updatedAt = Date.now();

    // Update all child folders paths
    for (const [id, folder] of Object.entries(metadata.folders)) {
      if (folder.parentPath === oldPath) {
        folder.parentPath = newPath;
      } else if (folder.parentPath?.startsWith(`${oldPath}/`)) {
        folder.parentPath = folder.parentPath.replace(oldPath, newPath);
      }
    }

    // Update all notes paths
    for (const [id, note] of Object.entries(metadata.notes)) {
      if (note.folderPath === oldPath) {
        note.folderPath = newPath;
      } else if (note.folderPath.startsWith(`${oldPath}/`)) {
        note.folderPath = note.folderPath.replace(oldPath, newPath);
      }
    }

    await writeMetadata(metadata);

    return {
      ...folderMeta,
      path: newPath,
    };
  } catch (error) {
    console.error("Error moving folder:", error);
    throw error;
  }
};

export const reorderFolders = async (folderIds: string[]): Promise<void> => {
  try {
    const metadata = await readMetadata();

    folderIds.forEach((id, index) => {
      if (metadata.folders[id]) {
        metadata.folders[id].order = index;
      }
    });

    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error reordering folders:", error);
    throw error;
  }
};

export const getAllFolders = async (): Promise<Folder[]> => {
  try {
    const metadata = await readMetadata();

    return Object.entries(metadata.folders).map(([id, folderMeta]) => ({
      ...folderMeta,
      path: folderMeta.parentPath
        ? `${folderMeta.parentPath}/${folderMeta.name}`
        : folderMeta.name,
    }));
  } catch (error) {
    console.error("Error getting all folders:", error);
    return [];
  }
};

export const buildFolderTree = async (): Promise<FolderTreeNode[]> => {
  try {
    const folders = await getAllFolders();

    const buildTree = (parentPath: string | null): FolderTreeNode[] => {
      return folders
        .filter((folder) => folder.parentPath === parentPath)
        .sort((a, b) => a.order - b.order)
        .map((folder) => ({
          ...folder,
          children: buildTree(folder.path),
        }));
    };

    return buildTree(null);
  } catch (error) {
    console.error("Error building folder tree:", error);
    return [];
  }
};

// Note Operations

export const createNote = async (
  title: string,
  content: string,
  folderPath: string = "",
): Promise<Note> => {
  try {
    const metadata = await readMetadata();
    const id = uuid.v4();
    const now = Date.now();

    const note: Note = {
      id,
      title,
      content,
      folderPath,
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
    };

    // Ensure folder exists
    const fullFolderPath = getFolderPath(folderPath);
    const folderInfo = await FileSystem.getInfoAsync(fullFolderPath);
    if (!folderInfo.exists) {
      await FileSystem.makeDirectoryAsync(fullFolderPath, {
        intermediates: true,
      });
    }

    // Save note content to file
    const notePath = getNotePath(folderPath, id);
    const fileContent = `# ${title}\n\n${content}`;
    await FileSystem.writeAsStringAsync(notePath, fileContent);

    // Save note metadata
    metadata.notes[id] = {
      id,
      title,
      folderPath,
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
    };

    await writeMetadata(metadata);
    return note;
  } catch (error) {
    console.error("Error creating note:", error);
    throw error;
  }
};

export const updateNote = async (
  noteId: string,
  title: string,
  content: string,
): Promise<Note> => {
  try {
    const metadata = await readMetadata();
    const noteMeta = metadata.notes[noteId];

    if (!noteMeta) {
      throw new Error("Note not found");
    }

    const notePath = getNotePath(noteMeta.folderPath, noteId);
    const fileContent = `# ${title}\n\n${content}`;
    await FileSystem.writeAsStringAsync(notePath, fileContent);

    noteMeta.title = title;
    noteMeta.updatedAt = Date.now();

    await writeMetadata(metadata);

    return {
      ...noteMeta,
      content,
    };
  } catch (error) {
    console.error("Error updating note:", error);
    throw error;
  }
};

export const getNote = async (noteId: string): Promise<Note | null> => {
  try {
    const metadata = await readMetadata();
    const noteMeta = metadata.notes[noteId];

    if (!noteMeta) {
      // Check trash
      const trashedNote = metadata.trashedNotes[noteId];
      if (trashedNote) {
        const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;
        const trashInfo = await FileSystem.getInfoAsync(trashPath);
        if (trashInfo.exists) {
          const content = await FileSystem.readAsStringAsync(trashPath);
          const parsedContent = parseNoteContent(content);
          return {
            ...trashedNote,
            content: parsedContent.content,
            title: parsedContent.title || trashedNote.title,
          };
        }
      }
      return null;
    }

    const notePath = getNotePath(noteMeta.folderPath, noteId);
    const noteInfo = await FileSystem.getInfoAsync(notePath);

    if (!noteInfo.exists) {
      return null;
    }

    const fileContent = await FileSystem.readAsStringAsync(notePath);
    const parsedContent = parseNoteContent(fileContent);

    return {
      ...noteMeta,
      content: parsedContent.content,
      title: parsedContent.title || noteMeta.title,
    };
  } catch (error) {
    console.error("Error getting note:", error);
    return null;
  }
};

// Parse note content from markdown file
const parseNoteContent = (
  fileContent: string,
): { title: string; content: string } => {
  const lines = fileContent.split("\n");
  let title = "";
  let contentStartIndex = 0;

  // Check if first line is a heading
  if (lines.length > 0 && lines[0].startsWith("# ")) {
    title = lines[0].substring(2).trim();
    contentStartIndex = 1;

    // Skip empty line after title if present
    if (lines.length > 1 && lines[1].trim() === "") {
      contentStartIndex = 2;
    }
  }

  const content = lines.slice(contentStartIndex).join("\n").trim();

  return { title, content };
};

export const deleteNote = async (noteId: string): Promise<void> => {
  try {
    const metadata = await readMetadata();
    const noteMeta = metadata.notes[noteId];

    if (!noteMeta) {
      throw new Error("Note not found");
    }

    const notePath = getNotePath(noteMeta.folderPath, noteId);
    const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;

    // Move to trash
    const noteInfo = await FileSystem.getInfoAsync(notePath);
    if (noteInfo.exists) {
      await FileSystem.moveAsync({
        from: notePath,
        to: trashPath,
      });
    }

    // Update metadata
    metadata.trashedNotes[noteId] = {
      ...noteMeta,
      isDeleted: true,
      deletedAt: Date.now(),
    };
    delete metadata.notes[noteId];

    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error deleting note:", error);
    throw error;
  }
};

export const restoreNote = async (noteId: string): Promise<Note> => {
  try {
    const metadata = await readMetadata();
    const trashedNote = metadata.trashedNotes[noteId];

    if (!trashedNote) {
      throw new Error("Trashed note not found");
    }

    const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;
    const notePath = getNotePath(trashedNote.folderPath, noteId);

    // Ensure folder exists
    const fullFolderPath = getFolderPath(trashedNote.folderPath);
    const folderInfo = await FileSystem.getInfoAsync(fullFolderPath);
    if (!folderInfo.exists) {
      await FileSystem.makeDirectoryAsync(fullFolderPath, {
        intermediates: true,
      });
    }

    // Move from trash back to notes
    const trashInfo = await FileSystem.getInfoAsync(trashPath);
    if (trashInfo.exists) {
      await FileSystem.moveAsync({
        from: trashPath,
        to: notePath,
      });
    }

    // Get content
    const fileContent = await FileSystem.readAsStringAsync(notePath);
    const parsedContent = parseNoteContent(fileContent);

    // Update metadata
    const restoredNote: Omit<Note, "content"> = {
      ...trashedNote,
      isDeleted: false,
      deletedAt: undefined,
      updatedAt: Date.now(),
    };

    metadata.notes[noteId] = restoredNote;
    delete metadata.trashedNotes[noteId];

    await writeMetadata(metadata);

    return {
      ...restoredNote,
      content: parsedContent.content,
    };
  } catch (error) {
    console.error("Error restoring note:", error);
    throw error;
  }
};

export const permanentlyDeleteNote = async (noteId: string): Promise<void> => {
  try {
    const metadata = await readMetadata();
    const trashedNote = metadata.trashedNotes[noteId];

    if (!trashedNote) {
      throw new Error("Trashed note not found");
    }

    const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;

    // Delete from disk
    const trashInfo = await FileSystem.getInfoAsync(trashPath);
    if (trashInfo.exists) {
      await FileSystem.deleteAsync(trashPath, { idempotent: true });
    }

    // Remove from metadata
    delete metadata.trashedNotes[noteId];

    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error permanently deleting note:", error);
    throw error;
  }
};

export const emptyTrash = async (): Promise<void> => {
  try {
    const metadata = await readMetadata();

    // Delete all files in trash
    for (const noteId of Object.keys(metadata.trashedNotes)) {
      const trashPath = `${TRASH_DIRECTORY}${noteId}.md`;
      const trashInfo = await FileSystem.getInfoAsync(trashPath);
      if (trashInfo.exists) {
        await FileSystem.deleteAsync(trashPath, { idempotent: true });
      }
    }

    // Clear trash metadata
    metadata.trashedNotes = {};

    await writeMetadata(metadata);
  } catch (error) {
    console.error("Error emptying trash:", error);
    throw error;
  }
};

export const moveNote = async (
  noteId: string,
  newFolderPath: string,
): Promise<Note> => {
  try {
    const metadata = await readMetadata();
    const noteMeta = metadata.notes[noteId];

    if (!noteMeta) {
      throw new Error("Note not found");
    }

    const oldNotePath = getNotePath(noteMeta.folderPath, noteId);
    const newNotePath = getNotePath(newFolderPath, noteId);

    // Ensure new folder exists
    const fullNewFolderPath = getFolderPath(newFolderPath);
    const folderInfo = await FileSystem.getInfoAsync(fullNewFolderPath);
    if (!folderInfo.exists) {
      await FileSystem.makeDirectoryAsync(fullNewFolderPath, {
        intermediates: true,
      });
    }

    // Move the file
    await FileSystem.moveAsync({
      from: oldNotePath,
      to: newNotePath,
    });

    // Update metadata
    noteMeta.folderPath = newFolderPath;
    noteMeta.updatedAt = Date.now();

    await writeMetadata(metadata);

    // Get content
    const fileContent = await FileSystem.readAsStringAsync(newNotePath);
    const parsedContent = parseNoteContent(fileContent);

    return {
      ...noteMeta,
      content: parsedContent.content,
    };
  } catch (error) {
    console.error("Error moving note:", error);
    throw error;
  }
};

export const getNotesInFolder = async (
  folderPath: string = "",
): Promise<Note[]> => {
  try {
    const metadata = await readMetadata();

    const noteIds = Object.entries(metadata.notes)
      .filter(([_, note]) => note.folderPath === folderPath)
      .map(([id]) => id);

    const notes: Note[] = [];

    for (const noteId of noteIds) {
      const note = await getNote(noteId);
      if (note) {
        notes.push(note);
      }
    }

    return notes.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (error) {
    console.error("Error getting notes in folder:", error);
    return [];
  }
};

export const getAllNotes = async (): Promise<Note[]> => {
  try {
    const metadata = await readMetadata();
    const noteIds = Object.keys(metadata.notes);

    const notes: Note[] = [];

    for (const noteId of noteIds) {
      const note = await getNote(noteId);
      if (note) {
        notes.push(note);
      }
    }

    return notes.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (error) {
    console.error("Error getting all notes:", error);
    return [];
  }
};

export const getTrashedNotes = async (): Promise<Note[]> => {
  try {
    const metadata = await readMetadata();
    const trashedNoteIds = Object.keys(metadata.trashedNotes);

    const notes: Note[] = [];

    for (const noteId of trashedNoteIds) {
      const note = await getNote(noteId);
      if (note) {
        notes.push(note);
      }
    }

    return notes.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
  } catch (error) {
    console.error("Error getting trashed notes:", error);
    return [];
  }
};

export const searchNotes = async (query: string): Promise<Note[]> => {
  try {
    const allNotes = await getAllNotes();
    const lowerQuery = query.toLowerCase();

    return allNotes.filter(
      (note) =>
        note.title.toLowerCase().includes(lowerQuery) ||
        note.content.toLowerCase().includes(lowerQuery),
    );
  } catch (error) {
    console.error("Error searching notes:", error);
    return [];
  }
};

// Get notes directory path for export
export const getNotesDirectory = (): string => NOTES_DIRECTORY;
export const getTrashDirectory = (): string => TRASH_DIRECTORY;
