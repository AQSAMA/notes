# Notes App

A professional, offline-first note-taking application built with React Native and Expo. Features a deep OLED dark mode, hierarchical folder organization, and a minimalist markdown editor.

## Features

### 📱 Navigation & Organization
- **Sidebar Drawer** with hamburger menu containing "All notes", "Trash", and dynamic folders section
- **Infinite Folder Nesting** with collapsible arrows to expand/hide subfolders
- **Breadcrumb Navigation** showing current path (e.g., Folder 1 > Folder 3)
- **Drag-and-Drop Folder Management** for reordering and nesting folders

### 📝 Editor
- **Minimalist, Distraction-Free Interface**
- **Customizable Toolbar** with drag-and-drop to reorder or hide tools
- **Markdown Support** with formatting tools (Bold, Italic, Lists, Code, etc.)
- **Auto-Save** functionality
- **Undo/Redo** support
- **Word and Character Count**

### 🎨 UI/UX
- **Deep OLED Dark Mode** with high-contrast white text
- **Light Mode** and **System Theme** options
- **Rounded UI Elements** (bottom sheets, modals)
- **Floating Action Button (FAB)** for instant note creation
- **Swipe-to-Delete** notes in list view
- **Long-Press Context Menus** on folders
- **Empty States** with centered, minimal text
- **Haptic Feedback** on interactions

### 💾 Storage & Export
- **Local File System Storage** using Markdown files
- **Folder Structure Mirrors Storage** - UI folders reflect actual directory structure
- **Export as ZIP** - Export specific folders or all notes

### ⚙️ Settings
- **Auto Save** toggle
- **Show Link Previews** toggle
- **Theme Selection** (System/Dark/Light)
- **Toolbar Customization**

## Installation

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Setup

1. **Clone and navigate to the project:**
   ```bash
   cd notes
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on a device or emulator:**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

## Project Structure

```
notes/
├── app/                      # Expo Router app directory
│   ├── (drawer)/            # Drawer layout group
│   │   ├── _layout.tsx      # Drawer configuration
│   │   ├── index.tsx        # All Notes view
│   │   ├── folder/          # Folder views
│   │   │   └── [...path].tsx # Dynamic folder route
│   │   ├── trash.tsx        # Trash view
│   │   └── settings.tsx     # Settings screen
│   ├── editor/
│   │   └── [id].tsx         # Note editor
│   ├── manage-folders.tsx   # Folder management
│   ├── customize-toolbar.tsx # Toolbar customization
│   └── _layout.tsx          # Root layout
├── components/              # Reusable components
│   ├── Breadcrumbs.tsx      # Breadcrumb navigation
│   ├── DrawerContent.tsx    # Sidebar drawer
│   ├── EditorToolbar.tsx    # Editor formatting toolbar
│   ├── EmptyState.tsx       # Empty state display
│   ├── FAB.tsx              # Floating action button
│   ├── FolderContextMenu.tsx # Folder options menu
│   ├── FolderTree.tsx       # Collapsible folder hierarchy
│   ├── NoteItem.tsx         # Note list item with swipe
│   └── NoteList.tsx         # Note list view
├── constants/               # App constants
│   ├── theme.ts             # Theme colors and styles
│   └── toolbar.ts           # Toolbar configuration
├── hooks/                   # Custom React hooks
│   ├── useAutoSave.ts       # Auto-save functionality
│   └── useTheme.ts          # Theme management
├── services/                # Business logic services
│   ├── exportService.ts     # ZIP export functionality
│   └── fileSystem.ts        # File system operations
├── stores/                  # Zustand state stores
│   ├── foldersStore.ts      # Folder state management
│   ├── notesStore.ts        # Notes state management
│   └── settingsStore.ts     # Settings state management
├── types/                   # TypeScript types
│   └── index.ts             # Type definitions
└── utils/                   # Utility functions
```

## Key Technologies

- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform and tools
- **Expo Router** - File-based routing
- **Zustand** - State management
- **React Native Gesture Handler** - Gesture handling
- **React Native Reanimated** - Animations
- **React Native Draggable FlatList** - Drag-and-drop lists
- **Expo File System** - Local file storage
- **JSZip** - ZIP file creation for export

## Data Storage

Notes are stored as Markdown files in the device's document directory:
- Each note is saved as `{note-id}.md`
- Folders map to actual directories
- Metadata (colors, order, etc.) stored in `metadata.json`
- Trash items stored in separate `trash/` directory

## Customization

### Themes
Edit `constants/theme.ts` to customize colors:
- `colors` - Dark theme colors
- `lightColors` - Light theme colors
- `spacing` - Layout spacing values
- `borderRadius` - Corner radius values
- `fontSize` - Typography sizes

### Toolbar Items
Default toolbar items can be configured in `constants/toolbar.ts`. Users can also customize via Settings > Customize Toolbar.

## Scripts

```bash
# Start development server
npm start

# Start with cleared cache
npm start -- --clear

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run linting
npm run lint
```

## Building for Production

### iOS
```bash
expo build:ios
# or with EAS Build
eas build --platform ios
```

### Android
```bash
expo build:android
# or with EAS Build
eas build --platform android
```

## License

MIT License