/**
 * PrimeCell Login Screen
 * Rebuilt with approved design system
 */

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Input, Typography, HeroSection, ErrorBoundary } from '../../lib/components';
import { colors, spacing, heroImages } from '../../lib/theme';
import * as storage from '../../lib/storage/secureStorage';

export default function Login() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = (): boolean => {
    let isValid = true;

    if (!email) {
      setEmailError(t('auth.login.emailRequired'));
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(t('auth.login.emailInvalid'));
      isValid = false;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError(t('auth.login.passwordRequired'));
      isValid = false;
    } else {
      setPasswordError('');
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const baseUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';
      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || 'Login failed';

        if (errorMessage.toLowerCase().includes('invalid') ||
            errorMessage.toLowerCase().includes('credential') ||
            errorMessage.toLowerCase().includes('incorrect')) {
          setPasswordError(t('auth.login.invalidCredentials'));
          return;
        }

        setPasswordError(errorMessage);
        return;
      }

      const data = await response.json();

      await storage.setItem('authToken', data.token);

      if (data.user.onboardingComplete) {
        await storage.setItem('onboardingComplete', 'true');

        const baseUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';
        const planResponse = await fetch(`${baseUrl}/plans/current/nutrition`, {
          headers: {
            'Authorization': `Bearer ${data.token}`,
          },
        });

        if (planResponse.ok) {
          router.replace('/(tabs)/dashboard');
        } else {
          console.log('Plan missing, redirecting to onboarding');
          router.replace('/onboarding');
        }
      } else {
        router.replace('/onboarding');
      }
    } catch (error: any) {
      Alert.alert(
        t('common.connectionError'),
        t('common.connectionErrorMsg')
      );
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ErrorBoundary componentName="Login">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <HeroSection variant="auth" height={250} backgroundImage={heroImages.auth}>
            <Typography variant="h1" style={styles.heroTitle}>
              {t('auth.login.title')}
            </Typography>
            <Typography variant="body" style={styles.heroSubtitle}>
              {t('auth.login.subtitle')}
            </Typography>
          </HeroSection>

          <View style={styles.formContainer}>
            <Typography variant="h2" style={styles.formTitle}>
              {t('auth.login.signIn')}
            </Typography>

            <Input
              label={t('auth.login.emailLabel')}
              placeholder={t('auth.login.emailPlaceholder')}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setEmailError('');
              }}
              error={emailError}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!loading}
            />

            <Input
              label={t('auth.login.passwordLabel')}
              placeholder={t('auth.login.passwordPlaceholder')}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setPasswordError('');
              }}
              error={passwordError}
              secureTextEntry
              editable={!loading}
            />

            <Button
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              fullWidth
              style={styles.loginButton}
            >
              {loading ? t('auth.login.signingIn') : t('auth.login.signIn')}
            </Button>

            <View style={styles.linkContainer}>
              <Text style={styles.linkText}>
                {t('auth.login.noAccount')}{' '}
                <Text
                  style={styles.link}
                  onPress={() => !loading && router.push('/(auth)/register')}
                >
                  {t('auth.login.signUp')}
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </ErrorBoundary>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  scrollContent: {
    flexGrow: 1,
  },

  heroTitle: {
    color: colors.white,
    marginBottom: spacing.sm,
  },

  heroSubtitle: {
    color: colors.white,
    opacity: 0.9,
  },

  formContainer: {
    flex: 1,
    padding: spacing.lg,
  },

  formTitle: {
    marginBottom: spacing.xl,
  },

  loginButton: {
    marginTop: spacing.md,
  },

  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },

  linkText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  link: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});
