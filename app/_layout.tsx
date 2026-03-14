import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import '../lib/i18n'; // initialise i18next
import i18n from '../lib/i18n';
import { useTranslation } from 'react-i18next';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function AppLayout() {
  const { t } = useTranslation();

  useEffect(() => {
    // Load saved language preference on startup
    SecureStore.getItemAsync('language').then((saved) => {
      if (saved === 'en' || saved === 'pt') {
        i18n.changeLanguage(saved);
      } else {
        // Detect device locale and default to Portuguese if applicable
        try {
          const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
          if (locale.startsWith('pt')) {
            i18n.changeLanguage('pt');
          }
        } catch {
          // fallback to English
        }
      }
    });
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: t('common.back'),
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="onboarding/index"
        options={{
          headerShown: true,
          title: t('onboarding.headerTitle'),
          headerBackVisible: true,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="auto" />
      <AppLayout />
    </QueryClientProvider>
  );
}
