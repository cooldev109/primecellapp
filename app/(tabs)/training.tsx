/**
 * PrimeCell Training Program Screen
 * Displays current training program from the backend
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
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as storage from '../../lib/storage/secureStorage';
import { Card, Typography } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  rest: string;
};

type Workout = {
  day: string;
  exercises: Exercise[];
};

type ProgramDetails = {
  name: string;
  level: string;
  description: string;
  daysPerWeek: number;
  programLength: number;
  workouts: Workout[];
  equipment: string[];
};

type TrainingProgram = {
  id: string;
  version: number;
  programId: string;
  weekNumber: number;
  adjustments: {
    volumeMultiplier: number;
    intensityMultiplier: number;
  };
  programDetails?: ProgramDetails;
  currentAdjustments?: {
    volume: string;
    intensity: string;
    isDeloadWeek: boolean;
  };
  createdAt: string;
};

export default function Training() {
  const { t } = useTranslation();
  const [program, setProgram] = useState<TrainingProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const fetchTrainingProgram = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      const response = await fetch(`${apiUrl}/plans/current/training`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError(t('training.noProgram'));
          setProgram(null);
          return;
        }
        throw new Error('Failed to fetch training program');
      }

      const data = await response.json();
      setProgram(data);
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
      console.error('Training program fetch error:', err);
      setError(err.message || 'Failed to load training program');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrainingProgram();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrainingProgram();
  };

  const getProgramName = (programId: string): string => {
    const programs: Record<string, string> = {
      'beginner_upper_lower': '4-Day Upper/Lower Split',
      'intermediate_ppl': '6-Day Push/Pull/Legs',
      'advanced_upper_lower': '5-Day Upper/Lower',
    };
    return programs[programId] || programId.replace(/_/g, ' ');
  };

  const getProgramDescription = (programId: string): string => {
    const descriptions: Record<string, string> = {
      'beginner_upper_lower': 'Perfect for building foundational strength. Train 4 days per week with a focus on compound movements.',
      'intermediate_ppl': 'High-frequency training for experienced lifters. 6 days per week with push, pull, and leg specialization.',
      'advanced_upper_lower': 'Advanced program with volume progression. 5 days per week with optional specialization work.',
    };
    return descriptions[programId] || t('training.programDescDefault');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('training.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !program) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <Typography variant="h2" style={styles.title}>
            {t('training.title')}
          </Typography>
          <Card padding="lg" style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorHint}>
              {t('training.noProgramCta')}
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
          colors={['#EA580C', '#F97316', '#FB923C', '#FDBA74', '#FED7AA']}
          locations={[0, 0.3, 0.6, 0.8, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroGlowEffect} />
          <Text style={styles.heroIcon}>🔥</Text>
          <Typography variant="h1" style={styles.heroTitle}>
            {t('training.title')}
          </Typography>
          <Text style={styles.heroSubtitle}>
            {t('training.elitePlan')}
          </Text>
          {program && (
            <View style={styles.heroBadgeRow}>
              <LinearGradient
                colors={['rgba(254, 243, 199, 0.3)', 'rgba(253, 224, 71, 0.2)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.heroBadge}
              >
                <Text style={styles.heroBadgeText}>📅 {t('training.week', { n: program.weekNumber })}</Text>
              </LinearGradient>
              <LinearGradient
                colors={['rgba(254, 243, 199, 0.3)', 'rgba(253, 224, 71, 0.2)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.heroBadge}
              >
                <Text style={styles.heroBadgeText}>✨ v{program.version}</Text>
              </LinearGradient>
            </View>
          )}
        </LinearGradient>

        {program && (
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >

            {/* Program Overview */}
            <Card padding="lg" style={styles.card}>
              <View style={styles.programHeader}>
                <Ionicons name="barbell" size={32} color={colors.primary} />
                <View style={styles.programHeaderText}>
                  <Typography variant="h3" style={styles.programName}>
                    {getProgramName(program.programId)}
                  </Typography>
                  <Text style={styles.programId}>{program.programId}</Text>
                </View>
              </View>
              <Text style={styles.programDescription}>
                {getProgramDescription(program.programId)}
              </Text>
            </Card>

            {/* Adjustments */}
            <LinearGradient
              colors={['#EA580C', '#F97316', '#FB923C', '#FDBA74', '#FED7AA']}
              locations={[0, 0.3, 0.6, 0.8, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1.2, y: 1.2 }}
              style={[styles.card, styles.adjustmentsCard]}
            >
              <View style={styles.luxuryShine} />
              <Text style={styles.adjustmentsCardTitle}>⚡ {t('training.currentAdjustments')}</Text>

              <View style={styles.adjustmentRow}>
                <View style={styles.adjustmentItem}>
                  <Ionicons name="fitness" size={32} color={colors.white} />
                  <Text style={styles.adjustmentLabel}>{t('training.volume')}</Text>
                  <Text style={styles.adjustmentValue}>
                    {(program.adjustments.volumeMultiplier * 100).toFixed(0)}%
                  </Text>
                </View>

                <View style={styles.adjustmentItem}>
                  <Ionicons name="trending-up" size={32} color={colors.white} />
                  <Text style={styles.adjustmentLabel}>{t('training.intensity')}</Text>
                  <Text style={styles.adjustmentValue}>
                    {(program.adjustments.intensityMultiplier * 100).toFixed(0)}%
                  </Text>
                </View>
              </View>

              <Text style={styles.adjustmentNote}>
                {t('training.adjustmentsNote')}
              </Text>
            </LinearGradient>

            {/* Workout Schedule */}
            {program.programDetails && program.programDetails.workouts && (
              <Card padding="lg" style={styles.card}>
                <Typography variant="h3" style={styles.cardTitle}>
                  {t('training.workoutSchedule')}
                </Typography>
                <Text style={[styles.bodyText, { marginBottom: spacing.md }]}>
                  {t('training.daysPerWeek', { days: program.programDetails.daysPerWeek, weeks: program.programDetails.programLength })}
                </Text>

                {program.programDetails.workouts.map((workout, idx) => (
                  <View key={idx} style={styles.workoutCard}>
                    <View style={styles.workoutHeader}>
                      <Text style={styles.workoutDay}>{workout.day}</Text>
                      <Text style={styles.workoutExerciseCount}>
                        {t('training.exercises', { n: workout.exercises.length })}
                      </Text>
                    </View>

                    {workout.exercises.map((exercise, exIdx) => (
                      <View key={exIdx} style={styles.exerciseRow}>
                        <View style={styles.exerciseNumberBadge}>
                          <Text style={styles.exerciseNumber}>{exIdx + 1}</Text>
                        </View>
                        <View style={styles.exerciseDetails}>
                          <Text style={styles.exerciseName}>{exercise.name}</Text>
                          <View style={styles.exerciseMeta}>
                            <Text style={styles.exerciseMetaText}>
                              {t('training.sets', { sets: exercise.sets, reps: exercise.reps })}
                            </Text>
                            <Text style={styles.exerciseRest}>{t('training.rest', { time: exercise.rest })}</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                ))}
              </Card>
            )}

            {/* Program Details */}
            <Card padding="lg" style={styles.card}>
              <Typography variant="h3" style={styles.cardTitle}>
                {t('training.whatToExpect')}
              </Typography>

              <View style={styles.detailItem}>
                <Ionicons name="calendar" size={20} color={colors.textSecondary} />
                <Text style={styles.detailText}>{t('training.tip1')}</Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons name="pulse" size={20} color={colors.textSecondary} />
                <Text style={styles.detailText}>{t('training.tip2')}</Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons name="stopwatch" size={20} color={colors.textSecondary} />
                <Text style={styles.detailText}>{t('training.tip3')}</Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons name="water" size={20} color={colors.textSecondary} />
                <Text style={styles.detailText}>{t('training.tip4')}</Text>
              </View>
            </Card>

            {/* Program Date */}
            <Text style={styles.dateText}>
              {t('training.programCreated', { date: new Date(program.createdAt).toLocaleDateString() })}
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
    backgroundColor: 'rgba(254, 215, 170, 0.15)',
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
  heroBadgeRow: {
    flexDirection: 'row',
    gap: spacing.md,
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
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  versionBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  versionText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  weekBadge: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  weekText: {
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
  adjustmentsCard: {
    padding: spacing['2xl'],
    borderRadius: 24,
    shadowColor: '#F97316',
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
  adjustmentsCardTitle: {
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
  programHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  programHeaderText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  programName: {
    marginBottom: spacing.xs,
  },
  programId: {
    fontSize: 12,
    color: colors.textTertiary,
    fontFamily: 'monospace',
  },
  programDescription: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  adjustmentRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  adjustmentItem: {
    flex: 1,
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
  adjustmentLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.95)',
    marginTop: spacing.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  adjustmentValue: {
    fontSize: 38,
    fontWeight: '900',
    color: colors.white,
    marginTop: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  adjustmentNote: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  detailText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
    marginLeft: spacing.sm,
  },
  dateText: {
    fontSize: 12,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  bodyText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  workoutCard: {
    backgroundColor: colors.white,
    padding: spacing.xl,
    borderRadius: 20,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#FED7AA',
    shadowColor: '#9A3412',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: '#C2410C',
  },
  workoutDay: {
    fontSize: 22,
    fontWeight: '900',
    color: '#9A3412',
    letterSpacing: -0.5,
  },
  workoutExerciseCount: {
    fontSize: 12,
    color: colors.textSecondary,
    backgroundColor: colors.gray200,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 8,
  },
  exerciseRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  exerciseNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: spacing.xs / 2,
  },
  exerciseNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  exerciseMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  exerciseMetaText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  exerciseRest: {
    fontSize: 13,
    color: colors.textTertiary,
  },
});
