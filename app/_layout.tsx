import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme, View, ActivityIndicator, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFoldersStore } from '../stores/foldersStore';
import { useSettingsStore } from '../stores/settingsStore';
import { initializeFileSystem } from '../services/fileSystem';

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const systemColorScheme = useColorScheme();
  const theme = useSettingsStore((state) => state.theme);
  const loadFolders = useFoldersStore((state) => state.loadFolders);
  const [isReady, setIsReady] = React.useState(false);

  // Determine if we should use dark mode
  const isDark = theme === 'system'
    ? systemColorScheme === 'dark'
    : theme === 'dark';

  useEffect(() => {
    async function prepare() {
      try {
        // Initialize file system
        await initializeFileSystem();
        // Load folders
        await loadFolders();
      } catch (e) {
        console.warn('Error during initialization:', e);
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, [loadFolders]);

  if (!isReady) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]}>
        <ActivityIndicator size="large" color={isDark ? '#FFFFFF' : '#000000'} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: isDark ? '#000000' : '#FFFFFF',
            },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
          <Stack.Screen
            name="editor/[id]"
            options={{
              headerShown: false,
              presentation: 'card',
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen
            name="manage-folders"
            options={{
              headerShown: false,
              presentation: 'card',
            }}
          />
          <Stack.Screen
            name="customize-toolbar"
            options={{
              headerShown: false,
              presentation: 'modal',
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
