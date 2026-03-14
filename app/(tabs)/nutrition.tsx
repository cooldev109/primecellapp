/**
 * PrimeCell Nutrition Plan Screen
 * Displays current nutrition plan from the backend
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import * as storage from '../../lib/storage/secureStorage';
import { Card, Typography } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

type MealExample = {
  id: string;
  name: string;
  category: string;
  description: string;
  ingredients: Array<{ item: string; quantity: string }>;
  approxCalories: number;
  approxProtein: number;
  approxCarbs: number;
  approxFat: number;
  prepTime: number;
  difficulty: string;
  tags: string[];
};

type NutritionPlan = {
  id: string;
  version: number;
  mealsPerDay: number;
  mealTemplates: string[];
  mealExamples?: MealExample[];
  guidelines: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    supplements: string[];
    philosophy: string;
  };
  createdAt: string;
};

export default function Nutrition() {
  const { t } = useTranslation();
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const fetchNutritionPlan = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      const response = await fetch(`${apiUrl}/plans/current/nutrition`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError(t('nutrition.noPlan'));
          setPlan(null);
          return;
        }
        throw new Error('Failed to fetch nutrition plan');
      }

      const data = await response.json();
      setPlan(data);
      setError('');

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
      console.error('Nutrition plan fetch error:', err);
      setError(err.message || 'Failed to load nutrition plan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNutritionPlan();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNutritionPlan();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('nutrition.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !plan) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <Typography variant="h2" style={styles.title}>
            {t('nutrition.title')}
          </Typography>
          <Card padding="lg" style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorHint}>
              {t('nutrition.noPlanCta')}
            </Text>
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Luxury Gradient Hero Header */}
        <LinearGradient
          colors={['#0891B2', '#06B6D4', '#22D3EE', '#67E8F9', '#A5F3FC']}
          locations={[0, 0.25, 0.5, 0.75, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroGlowEffect} />
          <Text style={styles.heroIcon}>🌿</Text>
          <Typography variant="h1" style={styles.heroTitle}>
            {t('nutrition.title')}
          </Typography>
          <Text style={styles.heroSubtitle}>
            {t('nutrition.personalizedGuide')}
          </Text>
          {plan && (
            <LinearGradient
              colors={['rgba(236, 253, 245, 0.3)', 'rgba(209, 250, 229, 0.2)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.heroBadge}
            >
              <Text style={styles.heroBadgeText}>✨ {t('nutrition.version', { v: plan.version })}</Text>
            </LinearGradient>
          )}
        </LinearGradient>

        {plan && (
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* Daily Macros */}
            <LinearGradient
              colors={['#0891B2', '#06B6D4', '#22D3EE', '#67E8F9', '#A5F3FC']}
              locations={[0, 0.25, 0.5, 0.75, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1.2, y: 1.2 }}
              style={[styles.card, styles.macrosCard]}
            >
              <View style={styles.luxuryShine} />
              <Text style={styles.macrosCardTitle}>💎 {t('nutrition.dailyMacros')}</Text>

              <View style={styles.macrosGrid}>
                <View style={styles.macroCard}>
                  <Text style={styles.macroValue}>{plan.guidelines.calories}</Text>
                  <Text style={styles.macroLabel}>{t('nutrition.calories')}</Text>
                </View>
                <View style={styles.macroCard}>
                  <Text style={styles.macroValue}>{plan.guidelines.protein}g</Text>
                  <Text style={styles.macroLabel}>{t('nutrition.protein')}</Text>
                </View>
                <View style={styles.macroCard}>
                  <Text style={styles.macroValue}>{plan.guidelines.fat}g</Text>
                  <Text style={styles.macroLabel}>{t('nutrition.fat')}</Text>
                </View>
                <View style={styles.macroCard}>
                  <Text style={styles.macroValue}>{plan.guidelines.carbs}g</Text>
                  <Text style={styles.macroLabel}>{t('nutrition.carbs')}</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Meal Structure */}
            <Card padding="lg" style={styles.card}>
              <Typography variant="h3" style={styles.cardTitle}>
                {t('nutrition.mealStructure')}
              </Typography>
              <Text style={styles.bodyText}>
                {t('nutrition.mealsPerDay', { n: plan.mealsPerDay })}
              </Text>
              <View style={styles.mealsList}>
                {plan.mealTemplates.map((meal, index) => (
                  <View key={index} style={styles.mealItem}>
                    <View style={styles.mealDot} />
                    <Text style={styles.mealText}>{meal.charAt(0).toUpperCase() + meal.slice(1)}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.snackNote}>{t('nutrition.snacksOptional')}</Text>
            </Card>

            {/* Meal Examples */}
            {plan.mealExamples && plan.mealExamples.length > 0 && (
              <Card padding="lg" style={styles.card}>
                <Typography variant="h3" style={styles.cardTitle}>
                  {t('nutrition.mealIdeas')}
                </Typography>
                <Text style={[styles.bodyText, { marginBottom: spacing.md }]}>
                  {t('nutrition.mealIdeasSub')}
                </Text>
                {plan.mealExamples.map((meal) => (
                  <View key={meal.id} style={styles.mealExampleCard}>
                    <View style={styles.mealExampleHeader}>
                      <View>
                        <Text style={styles.mealExampleName}>{meal.name}</Text>
                        <Text style={styles.mealExampleCategory}>
                          {meal.category.charAt(0).toUpperCase() + meal.category.slice(1)}
                        </Text>
                      </View>
                      <View style={styles.mealExampleMeta}>
                        <Text style={styles.mealExampleTime}>⏱️ {meal.prepTime} min</Text>
                        <Text style={styles.mealExampleDifficulty}>
                          {meal.difficulty === 'easy' ? '🟢' : meal.difficulty === 'moderate' ? '🟡' : '🔴'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.mealExampleDescription}>{meal.description}</Text>

                    <View style={styles.mealExampleMacros}>
                      <View style={styles.miniMacro}>
                        <Text style={styles.miniMacroValue}>{meal.approxCalories}</Text>
                        <Text style={styles.miniMacroLabel}>{t('nutrition.calories')}</Text>
                      </View>
                      <View style={styles.miniMacro}>
                        <Text style={styles.miniMacroValue}>{meal.approxProtein}g</Text>
                        <Text style={styles.miniMacroLabel}>{t('nutrition.protein')}</Text>
                      </View>
                      <View style={styles.miniMacro}>
                        <Text style={styles.miniMacroValue}>{meal.approxCarbs}g</Text>
                        <Text style={styles.miniMacroLabel}>{t('nutrition.carbs')}</Text>
                      </View>
                      <View style={styles.miniMacro}>
                        <Text style={styles.miniMacroValue}>{meal.approxFat}g</Text>
                        <Text style={styles.miniMacroLabel}>{t('nutrition.fat')}</Text>
                      </View>
                    </View>

                    <View style={styles.ingredientsSection}>
                      <Text style={styles.ingredientsTitle}>{t('nutrition.ingredients')}</Text>
                      {meal.ingredients.map((ingredient, idx) => (
                        <Text key={idx} style={styles.ingredientText}>
                          • {ingredient.item} - {ingredient.quantity}
                        </Text>
                      ))}
                    </View>
                  </View>
                ))}
              </Card>
            )}

            {/* Supplements */}
            {plan.guidelines.supplements && plan.guidelines.supplements.length > 0 && (
              <Card padding="lg" style={styles.card}>
                <Typography variant="h3" style={styles.cardTitle}>
                  {t('nutrition.supplements')}
                </Typography>
                <View style={styles.supplementsList}>
                  {plan.guidelines.supplements.map((supplement, index) => (
                    <View key={index} style={styles.supplementItem}>
                      <Text style={styles.supplementText}>{supplement}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            {/* Philosophy */}
            <Card padding="lg" style={styles.card}>
              <Typography variant="h3" style={styles.cardTitle}>
                {t('nutrition.philosophy')}
              </Typography>
              <Text style={styles.bodyText}>
                {plan.guidelines.philosophy}
              </Text>
            </Card>

            {/* Plan Date */}
            <Text style={styles.dateText}>
              {t('nutrition.planCreated', { date: new Date(plan.createdAt).toLocaleDateString() })}
            </Text>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  heroSection: {
    padding: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['3xl'],
    alignItems: 'center',
    marginBottom: -spacing['2xl'],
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
    backgroundColor: 'rgba(165, 243, 252, 0.15)',
    opacity: 0.6,
  },
  heroIcon: {
    fontSize: 56,
    marginBottom: spacing.md,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '900',
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    marginBottom: spacing.lg,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  heroBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  heroBadgeText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    marginBottom: spacing.md,
  },
  versionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    marginBottom: spacing.lg,
  },
  versionText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    marginBottom: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  cardTitle: {
    marginBottom: spacing.md,
  },
  macrosCard: {
    padding: spacing['2xl'],
    borderRadius: 24,
    shadowColor: '#06B6D4',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  luxuryShine: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    opacity: 0.8,
  },
  macrosCardTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.white,
    marginBottom: spacing.xl,
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  errorCard: {
    backgroundColor: colors.errorLight,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  errorHint: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  macrosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  macroCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: spacing.xl,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  macroValue: {
    fontSize: 38,
    fontWeight: '900',
    color: colors.white,
    marginBottom: spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  macroLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bodyText: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  mealsList: {
    marginTop: spacing.md,
  },
  mealItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  mealDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginRight: spacing.sm,
  },
  mealText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  snackNote: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.md,
    fontStyle: 'italic',
  },
  supplementsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  supplementItem: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  supplementText: {
    fontSize: 14,
    color: colors.white,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  mealExampleCard: {
    backgroundColor: colors.white,
    padding: spacing.xl,
    borderRadius: 20,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    shadowColor: '#047857',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  mealExampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  mealExampleName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  mealExampleCategory: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.xs / 2,
  },
  mealExampleMeta: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  mealExampleTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  mealExampleDifficulty: {
    fontSize: 16,
  },
  mealExampleDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  mealExampleMacros: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.gray200,
  },
  miniMacro: {
    flex: 1,
    alignItems: 'center',
  },
  miniMacroValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  miniMacroLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  ingredientsSection: {
    marginTop: spacing.sm,
  },
  ingredientsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  ingredientText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
    lineHeight: 18,
  },
});
