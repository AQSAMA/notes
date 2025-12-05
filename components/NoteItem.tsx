import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  GestureHandlerRootView,
  Swipeable,
  RectButton,
} from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { useTheme } from "../hooks/useTheme";
import { Note } from "../types";

const SCREEN_WIDTH = Dimensions.get("window").width;

interface NoteItemProps {
  note: Note;
  onPress: (note: Note) => void;
  onDelete: (noteId: string) => void;
  onRestore?: (noteId: string) => void;
  showFolder?: boolean;
  showFolderPath?: boolean;
  isTrashItem?: boolean;
}

const NoteItem: React.FC<NoteItemProps> = ({
  note,
  onPress,
  onDelete,
  onRestore,
  showFolder = false,
  showFolderPath = false,
  isTrashItem = false,
}) => {
  const theme = useTheme();
  const swipeableRef = React.useRef<Swipeable>(null);

  const getPreview = (content: string, maxLength: number = 100): string => {
    const cleaned = content
      .replace(/^#+ /gm, "")
      .replace(/\*\*/g, "")
      .replace(/__/g, "")
      .replace(/\*/g, "")
      .replace(/_/g, "")
      .replace(/`/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "")
      .replace(/^[-*+] /gm, "")
      .replace(/^\d+\. /gm, "")
      .replace(/^> /gm, "")
      .replace(/\n+/g, " ")
      .trim();

    if (cleaned.length <= maxLength) {
      return cleaned;
    }
    return cleaned.substring(0, maxLength).trim() + "...";
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: "short" });
    } else {
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    }
  };

  const handlePress = useCallback(() => {
    onPress(note);
  }, [note, onPress]);

  const handleDelete = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Haptics not available
    }
    swipeableRef.current?.close();
    onDelete(note.id);
  }, [note.id, onDelete]);

  const handleRestore = useCallback(async () => {
    if (!onRestore) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available
    }
    swipeableRef.current?.close();
    onRestore(note.id);
  }, [note.id, onRestore]);

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const translateX = dragX.interpolate({
      inputRange: isTrashItem ? [-160, 0] : [-80, 0],
      outputRange: [0, isTrashItem ? 160 : 80],
      extrapolate: "clamp",
    });

    return (
      <Animated.View
        style={[styles.rightActionsContainer, { transform: [{ translateX }] }]}
      >
        {isTrashItem && onRestore && (
          <RectButton
            style={[
              styles.rightAction,
              { backgroundColor: theme.colors.success },
            ]}
            onPress={handleRestore}
          >
            <Ionicons name="arrow-undo" size={24} color="#FFFFFF" />
            <Text style={styles.actionText}>Restore</Text>
          </RectButton>
        )}
        <RectButton
          style={[
            styles.rightAction,
            { backgroundColor: theme.colors.swipeDelete },
          ]}
          onPress={handleDelete}
        >
          <Ionicons name="trash" size={24} color="#FFFFFF" />
          <Text style={styles.actionText}>
            {isTrashItem ? "Delete" : "Trash"}
          </Text>
        </RectButton>
      </Animated.View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.card,
      marginHorizontal: theme.spacing.md,
      marginVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.lg,
      overflow: "hidden",
    },
    touchable: {
      padding: theme.spacing.lg,
    },
    content: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: theme.spacing.xs,
    },
    title: {
      flex: 1,
      fontSize: theme.fontSize.md,
      fontWeight: theme.fontWeight.semibold,
      color: theme.colors.text,
      marginRight: theme.spacing.sm,
    },
    date: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
    },
    preview: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    folderContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    folderText: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.textTertiary,
      marginLeft: theme.spacing.xs,
    },
    rightActionsContainer: {
      flexDirection: "row",
      alignItems: "stretch",
    },
    rightAction: {
      width: 80,
      justifyContent: "center",
      alignItems: "center",
    },
    actionText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "600",
      marginTop: 4,
    },
    deletedBadge: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: theme.spacing.sm,
    },
    deletedText: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.error,
      marginLeft: theme.spacing.xs,
    },
  });

  return (
    <Swipeable
      ref={swipeableRef}
      friction={2}
      overshootRight={false}
      rightThreshold={40}
      renderRightActions={renderRightActions}
      containerStyle={styles.container}
    >
      <TouchableOpacity
        style={styles.touchable}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {note.title || "Untitled"}
            </Text>
            <Text style={styles.date}>
              {formatDate(
                isTrashItem && note.deletedAt ? note.deletedAt : note.updatedAt,
              )}
            </Text>
          </View>

          {note.content && (
            <Text style={styles.preview} numberOfLines={2}>
              {getPreview(note.content)}
            </Text>
          )}

          {(showFolder || showFolderPath) && note.folderPath && (
            <View style={styles.folderContainer}>
              <Ionicons
                name="folder-outline"
                size={14}
                color={theme.colors.textTertiary}
              />
              <Text style={styles.folderText} numberOfLines={1}>
                {note.folderPath}
              </Text>
            </View>
          )}

          {isTrashItem && note.deletedAt && (
            <View style={styles.deletedBadge}>
              <Ionicons
                name="time-outline"
                size={14}
                color={theme.colors.error}
              />
              <Text style={styles.deletedText}>
                Deleted {formatDate(note.deletedAt)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
};

export default NoteItem;
