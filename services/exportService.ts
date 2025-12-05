import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import JSZip from "jszip";

const NOTES_DIR = `${FileSystem.documentDirectory}notes/`;

/**
 * Export a folder and all its contents as a ZIP file
 * @param folderPath - Relative path from the notes directory (e.g., 'Folder1/Subfolder')
 * @param zipFileName - Optional custom name for the ZIP file
 * @returns Promise<string> - Path to the created ZIP file
 */
export const exportFolderAsZip = async (
  folderPath: string = "",
  zipFileName?: string,
): Promise<string> => {
  try {
    const zip = new JSZip();
    const sourcePath = folderPath ? `${NOTES_DIR}${folderPath}` : NOTES_DIR;

    // Recursively add all files and folders to the ZIP
    await addFolderToZip(zip, sourcePath, "");

    // Generate the ZIP file content
    const zipContent = await zip.generateAsync({
      type: "base64",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
    });

    // Determine the ZIP file name
    const fileName =
      zipFileName || (folderPath ? folderPath.split("/").pop() : "all-notes");
    const sanitizedFileName = sanitizeFileName(fileName || "notes");
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);
    const zipPath = `${FileSystem.cacheDirectory}${sanitizedFileName}_${timestamp}.zip`;

    // Write the ZIP file to the cache directory
    await FileSystem.writeAsStringAsync(zipPath, zipContent, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return zipPath;
  } catch (error) {
    console.error("Error creating ZIP file:", error);
    throw new Error(`Failed to create ZIP file: ${error}`);
  }
};

/**
 * Recursively add folder contents to a ZIP archive
 */
const addFolderToZip = async (
  zip: JSZip,
  folderPath: string,
  relativePath: string,
): Promise<void> => {
  try {
    const folderInfo = await FileSystem.getInfoAsync(folderPath);

    if (!folderInfo.exists) {
      console.warn(`Folder does not exist: ${folderPath}`);
      return;
    }

    const contents = await FileSystem.readDirectoryAsync(folderPath);

    for (const item of contents) {
      const itemPath = `${folderPath}/${item}`;
      const itemRelativePath = relativePath ? `${relativePath}/${item}` : item;
      const itemInfo = await FileSystem.getInfoAsync(itemPath);

      if (itemInfo.isDirectory) {
        // Create folder in ZIP and recurse
        zip.folder(itemRelativePath);
        await addFolderToZip(zip, itemPath, itemRelativePath);
      } else {
        // Add file to ZIP
        const fileContent = await FileSystem.readAsStringAsync(itemPath, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        zip.file(itemRelativePath, fileContent);
      }
    }
  } catch (error) {
    console.error(`Error adding folder to ZIP: ${folderPath}`, error);
    throw error;
  }
};

/**
 * Export and share a folder as a ZIP file
 */
export const exportAndShareFolder = async (
  folderPath: string = "",
  zipFileName?: string,
): Promise<void> => {
  try {
    // Check if sharing is available
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error("Sharing is not available on this device");
    }

    // Create the ZIP file
    const zipPath = await exportFolderAsZip(folderPath, zipFileName);

    // Share the ZIP file
    await Sharing.shareAsync(zipPath, {
      mimeType: "application/zip",
      dialogTitle: "Export Notes",
      UTI: "public.zip-archive",
    });

    // Clean up the temporary ZIP file after sharing
    setTimeout(async () => {
      try {
        await FileSystem.deleteAsync(zipPath, { idempotent: true });
      } catch (cleanupError) {
        console.warn("Failed to clean up temporary ZIP file:", cleanupError);
      }
    }, 5000);
  } catch (error) {
    console.error("Error exporting and sharing folder:", error);
    throw error;
  }
};

/**
 * Export specific notes as a ZIP file
 */
export const exportNotesAsZip = async (
  notePaths: string[],
  zipFileName: string = "selected-notes",
): Promise<string> => {
  try {
    const zip = new JSZip();

    for (const notePath of notePaths) {
      const fullPath = `${NOTES_DIR}${notePath}`;
      const fileInfo = await FileSystem.getInfoAsync(fullPath);

      if (fileInfo.exists && !fileInfo.isDirectory) {
        const content = await FileSystem.readAsStringAsync(fullPath, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        zip.file(notePath, content);
      }
    }

    const zipContent = await zip.generateAsync({
      type: "base64",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
    });

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);
    const sanitizedFileName = sanitizeFileName(zipFileName);
    const zipPath = `${FileSystem.cacheDirectory}${sanitizedFileName}_${timestamp}.zip`;

    await FileSystem.writeAsStringAsync(zipPath, zipContent, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return zipPath;
  } catch (error) {
    console.error("Error creating ZIP file from notes:", error);
    throw new Error(`Failed to create ZIP file: ${error}`);
  }
};

/**
 * Export and share specific notes
 */
export const exportAndShareNotes = async (
  notePaths: string[],
  zipFileName: string = "selected-notes",
): Promise<void> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error("Sharing is not available on this device");
    }

    const zipPath = await exportNotesAsZip(notePaths, zipFileName);

    await Sharing.shareAsync(zipPath, {
      mimeType: "application/zip",
      dialogTitle: "Export Notes",
      UTI: "public.zip-archive",
    });

    // Clean up
    setTimeout(async () => {
      try {
        await FileSystem.deleteAsync(zipPath, { idempotent: true });
      } catch (cleanupError) {
        console.warn("Failed to clean up temporary ZIP file:", cleanupError);
      }
    }, 5000);
  } catch (error) {
    console.error("Error exporting and sharing notes:", error);
    throw error;
  }
};

/**
 * Get the total size of a folder
 */
export const getFolderSize = async (
  folderPath: string = "",
): Promise<number> => {
  const sourcePath = folderPath ? `${NOTES_DIR}${folderPath}` : NOTES_DIR;
  return calculateFolderSize(sourcePath);
};

const calculateFolderSize = async (folderPath: string): Promise<number> => {
  let totalSize = 0;

  try {
    const folderInfo = await FileSystem.getInfoAsync(folderPath);
    if (!folderInfo.exists) return 0;

    const contents = await FileSystem.readDirectoryAsync(folderPath);

    for (const item of contents) {
      const itemPath = `${folderPath}/${item}`;
      const itemInfo = await FileSystem.getInfoAsync(itemPath);

      if (itemInfo.exists && itemInfo.isDirectory) {
        totalSize += await calculateFolderSize(itemPath);
      } else if (itemInfo.exists && "size" in itemInfo && itemInfo.size) {
        totalSize += itemInfo.size;
      }
    }
  } catch (error) {
    console.error(`Error calculating folder size: ${folderPath}`, error);
  }

  return totalSize;
};

/**
 * Format bytes to human-readable string
 */
export const formatBytes = (bytes: number, decimals: number = 2): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

/**
 * Sanitize a string for use as a file name
 */
const sanitizeFileName = (name: string): string => {
  return name
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, "_")
    .replace(/-+/g, "-")
    .replace(/_+/g, "_")
    .trim()
    .slice(0, 100);
};

/**
 * Check if export is possible (sufficient storage, etc.)
 */
export const canExport = async (): Promise<{
  canExport: boolean;
  reason?: string;
}> => {
  try {
    const freeSpace = await FileSystem.getFreeDiskStorageAsync();
    const minRequired = 50 * 1024 * 1024; // 50 MB minimum

    if (freeSpace < minRequired) {
      return {
        canExport: false,
        reason: "Insufficient storage space. Please free up at least 50 MB.",
      };
    }

    return { canExport: true };
  } catch (error) {
    console.error("Error checking export capability:", error);
    return {
      canExport: false,
      reason: "Unable to determine storage availability.",
    };
  }
};
