/**
 * PrimeCell Register Screen
 * Rebuilt with approved design system
 */

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Input, Typography, HeroSection } from '../../lib/components';
import { colors, spacing, heroImages } from '../../lib/theme';
import * as storage from '../../lib/storage/secureStorage';

export default function Register() {
  const router = useRouter();
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const validateForm = (): boolean => {
    const newErrors = {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    };
    let isValid = true;

    if (!name) {
      newErrors.name = t('auth.register.nameRequired');
      isValid = false;
    }

    if (!email) {
      newErrors.email = t('auth.register.emailRequired');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t('auth.register.emailInvalid');
      isValid = false;
    }

    if (!password) {
      newErrors.password = t('auth.register.passwordRequired');
      isValid = false;
    } else if (password.length < 8) {
      newErrors.password = t('auth.register.passwordMin');
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = t('auth.register.confirmRequired');
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = t('auth.register.passwordsMismatch');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const apiUrl = `${process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api'}/auth/register`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || 'Registration failed';

        if (errorMessage.toLowerCase().includes('email') && errorMessage.toLowerCase().includes('already')) {
          setErrors({
            ...errors,
            email: t('auth.register.emailAlreadyUsed'),
          });
          return;
        }

        Alert.alert(t('common.error'), errorMessage);
        return;
      }

      const data = await response.json();

      await storage.setItem('authToken', data.token);

      router.replace('/onboarding');
    } catch (error: any) {
      Alert.alert(
        t('common.connectionError'),
        t('common.connectionErrorMsg')
      );
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <HeroSection variant="onboarding" height={220} backgroundImage={heroImages.onboarding}>
          <Typography variant="h1" style={styles.heroTitle}>
            {t('auth.register.title')}
          </Typography>
          <Typography variant="body" style={styles.heroSubtitle}>
            {t('auth.register.subtitle')}
          </Typography>
        </HeroSection>

        <View style={styles.formContainer}>
          <Typography variant="h2" style={styles.formTitle}>
            {t('auth.register.signUp')}
          </Typography>

          <Input
            label={t('auth.register.nameLabel')}
            placeholder={t('auth.register.namePlaceholder')}
            value={name}
            onChangeText={(text) => {
              setName(text);
              setErrors({ ...errors, name: '' });
            }}
            error={errors.name}
            autoCapitalize="words"
            editable={!loading}
          />

          <Input
            label={t('auth.register.emailLabel')}
            placeholder={t('auth.register.emailPlaceholder')}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setErrors({ ...errors, email: '' });
            }}
            error={errors.email}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />

          <Input
            label={t('auth.register.passwordLabel')}
            placeholder={t('auth.register.passwordPlaceholder')}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setErrors({ ...errors, password: '' });
            }}
            error={errors.password}
            secureTextEntry
            editable={!loading}
          />

          <Input
            label={t('auth.register.confirmPasswordLabel')}
            placeholder={t('auth.register.confirmPasswordPlaceholder')}
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setErrors({ ...errors, confirmPassword: '' });
            }}
            error={errors.confirmPassword}
            secureTextEntry
            editable={!loading}
          />

          <Button
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            fullWidth
            style={styles.registerButton}
          >
            {loading ? t('auth.register.creatingAccount') : t('auth.register.signUp')}
          </Button>

          <View style={styles.linkContainer}>
            <Text style={styles.linkText}>
              {t('auth.register.alreadyHaveAccount')}{' '}
              <Text
                style={styles.link}
                onPress={() => !loading && router.back()}
              >
                {t('auth.register.signIn')}
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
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

  registerButton: {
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
