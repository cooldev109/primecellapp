/**
 * PrimeCell Supplement Protocol Screen
 * Displays user's personalized supplement recommendations
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Button, Typography, Card } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';
import * as storage from '../../lib/storage/secureStorage';

interface Supplement {
  id: string;
  productName: string;
  category: string;
  description: string;
  recommendedDosage: string;
  timingGuidelines: string;
  primaryGoals: string[];
  supportGoals: string[];
  benefits: string[];
  priority: string;
  productUrl?: string;
  isActive: boolean;
}

interface SupplementRecommendation {
  id: string;
  userId: string;
  supplement: Supplement;
  nutritionPlanVersion: number;
  trainingPlanVersion: number;
  priority: string;
  reason: string;
  dosageInstructions: string;
  timingInstructions: string;
  isActive: boolean;
  createdAt: Date;
}

interface UserProtocol {
  primary: SupplementRecommendation[];
  support: SupplementRecommendation[];
  optional: SupplementRecommendation[];
  summary: string;
}

export default function SupplementProtocol() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [protocol, setProtocol] = useState<UserProtocol | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    fetchProtocol();
  }, []);

  const fetchProtocol = async () => {
    try {
      setLoading(true);
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      const response = await fetch(`${apiUrl}/supplements/protocol/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch supplement protocol');
      }

      const data = await response.json();
      // Ensure all arrays exist (backend may return undefined for optional)
      setProtocol({
        ...data,
        primary: data.primary || [],
        support: data.support || [],
        optional: data.optional || [],
      });

      // Trigger animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err: any) {
      setError(err.message || 'Failed to load protocol');
    } finally {
      setLoading(false);
    }
  };

  const renderSupplementCard = (
    recommendation: SupplementRecommendation,
    isPrimary: boolean = false
  ) => {
    const { supplement, reason, dosageInstructions, timingInstructions } = recommendation;

    return (
      <View
        key={supplement.id}
        style={[
          styles.supplementCard,
          isPrimary && styles.primaryCard,
        ]}
      >
        {isPrimary && (
          <View style={styles.primaryBadge}>
            <Text style={styles.primaryBadgeText}>{t('supplement.primaryBadge')}</Text>
          </View>
        )}

        <Typography variant="h3" style={styles.supplementName}>
          {supplement.productName}
        </Typography>

        <Text style={styles.supplementDescription}>{supplement.description}</Text>

        <View style={styles.reasoningCard}>
          <Text style={styles.reasoningLabel}>{t('supplement.whyLabel')}</Text>
          <Text style={styles.reasoningText}>{reason}</Text>
        </View>

        <View style={styles.dosageSection}>
          <View style={styles.dosageRow}>
            <Text style={styles.dosageLabel}>{t('supplement.dosageLabel')}</Text>
            <Text style={styles.dosageValue}>{dosageInstructions}</Text>
          </View>
          <View style={styles.dosageRow}>
            <Text style={styles.dosageLabel}>{t('supplement.timingLabel')}</Text>
            <Text style={styles.dosageValue}>{timingInstructions}</Text>
          </View>
        </View>

        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsLabel}>{t('supplement.benefitsLabel')}</Text>
          {(supplement.benefits || []).map((benefit, index) => (
            <Text key={index} style={styles.benefitItem}>
              • {benefit}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>{t('supplement.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !protocol) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || t('supplement.noProtocol')}</Text>
          <Button onPress={fetchProtocol} style={styles.retryButton}>
            {t('common.retry')}
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView>
        {/* Luxury Gradient Hero Header */}
        <LinearGradient
          colors={['#6366F1', '#818CF8', '#A78BFA', '#C4B5FD', '#DDD6FE']}
          locations={[0, 0.3, 0.6, 0.85, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.heroGlowEffect} />
          <Text style={styles.heroIcon}>💊</Text>
          <Typography variant="h1" style={styles.headerTitle}>
            {t('supplement.title')}
          </Typography>
          <Text style={styles.headerSubtitle}>
            {t('supplement.subtitle')}
          </Text>
        </LinearGradient>

        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* AI Summary Card */}
          <LinearGradient
            colors={[colors.accent, colors.accentViolet]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <Text style={styles.summaryIcon}>🤖</Text>
            <Text style={styles.summaryTitle}>{t('supplement.aiRecommendation')}</Text>
            <Text style={styles.summaryText}>{protocol.summary}</Text>
          </LinearGradient>

          {/* Primary Supplements */}
          {protocol.primary.length > 0 && (
            <View style={styles.section}>
              <Typography variant="h2" style={styles.sectionTitle}>
                {t('supplement.primaryTitle')}
              </Typography>
              <Text style={styles.sectionSubtitle}>
                {t('supplement.primarySubtitle')}
              </Text>
              {protocol.primary.map((rec) => renderSupplementCard(rec, true))}
            </View>
          )}

          {/* Support Supplements */}
          {protocol.support.length > 0 && (
            <View style={styles.section}>
              <Typography variant="h2" style={styles.sectionTitle}>
                {t('supplement.supportTitle')}
              </Typography>
              <Text style={styles.sectionSubtitle}>
                {t('supplement.supportSubtitle')}
              </Text>
              {protocol.support.map((rec) => renderSupplementCard(rec, false))}
            </View>
          )}

          {/* Optional Supplements */}
          {protocol.optional.length > 0 && (
            <View style={styles.section}>
              <Typography variant="h2" style={styles.sectionTitle}>
                {t('supplement.optionalTitle')}
              </Typography>
              <Text style={styles.sectionSubtitle}>
                {t('supplement.optionalSubtitle')}
              </Text>
              {protocol.optional.map((rec) => renderSupplementCard(rec, false))}
            </View>
          )}

          {/* Disclaimer */}
          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerText}>
              {t('supplement.disclaimer')}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    minWidth: 120,
  },
  header: {
    padding: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['3xl'],
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlowEffect: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(221, 214, 254, 0.15)',
    opacity: 0.6,
  },
  heroIcon: {
    fontSize: 56,
    marginBottom: spacing.md,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '900',
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  content: {
    padding: spacing.lg,
    marginTop: -spacing['2xl'],
  },
  summaryCard: {
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.xl,
  },
  summaryIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.sm,
  },
  summaryText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.95)',
    lineHeight: 22,
  },
  section: {
    marginBottom: spacing['2xl'],
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  supplementCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  primaryCard: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  primaryBadge: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  primaryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  supplementName: {
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },
  supplementDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  reasoningCard: {
    backgroundColor: colors.primaryBg,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  reasoningLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  reasoningText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  dosageSection: {
    marginBottom: spacing.md,
  },
  dosageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  dosageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dosageValue: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  benefitsSection: {
    marginBottom: spacing.lg,
  },
  benefitsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  benefitItem: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
    lineHeight: 20,
  },
  disclaimer: {
    backgroundColor: colors.gray100,
    padding: spacing.md,
    borderRadius: 12,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  disclaimerText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
