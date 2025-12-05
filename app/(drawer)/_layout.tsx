import React, { useEffect } from "react";
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { DrawerContentComponentProps } from "@react-navigation/drawer";
import { useTheme } from "../../hooks/useTheme";
import { useFoldersStore } from "../../stores/foldersStore";
import DrawerContent from "../../components/DrawerContent";

export default function DrawerLayout() {
  const theme = useTheme();
  const loadFolders = useFoldersStore((state) => state.loadFolders);

  useEffect(() => {
    loadFolders();
  }, [loadFolders]);

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <Drawer
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: "600",
            fontSize: 18,
          },
          headerShadowVisible: false,
          drawerStyle: {
            backgroundColor: theme.colors.background,
            width: 300,
          },
          drawerActiveBackgroundColor: theme.colors.surfaceHighlight,
          drawerActiveTintColor: theme.colors.text,
          drawerInactiveTintColor: theme.colors.textSecondary,
          swipeEdgeWidth: 50,
          swipeEnabled: true,
        }}
        drawerContent={(props: DrawerContentComponentProps) => (
          <DrawerContent onClose={() => props.navigation.closeDrawer()} />
        )}
      >
        <Drawer.Screen
          name="index"
          options={{
            title: "All Notes",
            headerShown: true,
          }}
        />
        <Drawer.Screen
          name="folder/[...path]"
          options={{
            title: "Folder",
            headerShown: true,
          }}
        />
        <Drawer.Screen
          name="trash"
          options={{
            title: "Trash",
            headerShown: true,
          }}
        />
        <Drawer.Screen
          name="settings"
          options={{
            title: "Settings",
            headerShown: true,
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}
