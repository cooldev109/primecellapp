import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as storage from '../lib/storage/secureStorage';
import { colors } from '../lib/theme';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check if user has auth token
      const token = await storage.getItem('authToken');

      if (token) {
        // Check if onboarding is complete
        const onboardingComplete = await storage.getItem('onboardingComplete');

        if (onboardingComplete === 'true') {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/onboarding');
        }
      } else {
        router.replace('/(auth)/login');
      }
    } catch (error) {
      console.error('[Index] Error checking auth status:', error);
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
});
