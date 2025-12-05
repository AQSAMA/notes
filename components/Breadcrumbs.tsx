import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { BreadcrumbItem } from '../types';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onHomePress?: () => void;
  showHome?: boolean;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  onNavigate,
  onHomePress,
  showHome = true,
}) => {
  const theme = useTheme();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    scrollContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    breadcrumbItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    homeButton: {
      padding: theme.spacing.xs,
      marginRight: theme.spacing.xs,
    },
    separator: {
      marginHorizontal: theme.spacing.xs,
    },
    breadcrumbText: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.textSecondary,
      maxWidth: 120,
    },
    breadcrumbTextActive: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.text,
      fontWeight: theme.fontWeight.medium,
      maxWidth: 150,
    },
    touchable: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
    },
    touchablePressed: {
      backgroundColor: theme.colors.surfaceHighlight,
    },
  });

  const renderSeparator = () => (
    <Ionicons
      name="chevron-forward"
      size={14}
      color={theme.colors.textTertiary}
      style={styles.separator}
    />
  );

  const renderBreadcrumb = (item: BreadcrumbItem, index: number, isLast: boolean) => {
    return (
      <View key={item.path} style={styles.breadcrumbItem}>
        {index > 0 && renderSeparator()}
        <TouchableOpacity
          style={styles.touchable}
          onPress={() => !isLast && onNavigate(item.path)}
          disabled={isLast}
          activeOpacity={0.7}
        >
          <Text
            style={isLast ? styles.breadcrumbTextActive : styles.breadcrumbText}
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (items.length === 0 && !showHome) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {showHome && (
          <TouchableOpacity
            style={styles.homeButton}
            onPress={onHomePress}
            activeOpacity={0.7}
          >
            <Ionicons
              name="home"
              size={18}
              color={items.length === 0 ? theme.colors.text : theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
        {showHome && items.length > 0 && renderSeparator()}
        {items.map((item, index) =>
          renderBreadcrumb(item, index, index === items.length - 1)
        )}
      </ScrollView>
    </View>
  );
};

export default Breadcrumbs;
