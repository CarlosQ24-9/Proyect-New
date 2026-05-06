import type { PropsWithChildren } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthSessionProvider } from '@features/auth';

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    background: '#F5F7FA',
    error: '#DC2626',
    onPrimary: '#FFFFFF',
    primary: '#1A3A5C',
    primaryContainer: '#D8E7F5',
    secondary: '#2E6DA4',
    surface: '#FFFFFF',
    surfaceVariant: '#E8EEF5',
  },
  roundness: 4,
};

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <AuthSessionProvider>{children}</AuthSessionProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
