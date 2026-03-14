/**
 * PrimeCell Profile Screen
 * User profile with real data from backend
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import i18n, { LANGUAGES } from '../../lib/i18n';
import { logout } from '@/lib/auth/logout';
import * as storage from '../../lib/storage/secureStorage';
import { colors, spacing } from '../../lib/theme';

const GOAL_LABELS: Record<string, string> = {
  lose_fat: 'Fat Loss',
  lose_weight: 'Weight Loss',
  gain_muscle: 'Muscle Gain',
  muscle_gain: 'Muscle Gain',
  maintain: 'Maintenance',
  maintenance: 'Maintenance',
  recomposition: 'Body Recomposition',
  performance: 'Athletic Performance',
};

const SEX_LABELS: Record<string, string> = {
  M: 'Male',
  F: 'Female',
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly Active',
  lightly_active: 'Lightly Active',
  moderate: 'Moderately Active',
  moderately_active: 'Moderately Active',
  active: 'Active',
  very_active: 'Very Active',
  extremely_active: 'Extremely Active',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const EQUIPMENT_LABELS: Record<string, string> = {
  gym: 'Full Gym',
  home: 'Home Equipment',
  minimal: 'Minimal Equipment',
  bodyweight: 'Bodyweight Only',
};

const PLAN_MODE_LABELS: Record<string, string> = {
  deficit: 'Calorie Deficit',
  surplus: 'Calorie Surplus',
  maintenance: 'Maintenance',
};

// Defined outside component to prevent re-creation on every render
function MenuItem({
  icon,
  text,
  onPress,
  danger = false,
}: {
  icon: string;
  text: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItemContent}>
        <View style={[styles.iconContainer, danger && styles.iconContainerDanger]}>
          <Ionicons name={icon as any} size={20} color={danger ? colors.error : colors.white} />
        </View>
        <Text style={[styles.menuItemText, danger && styles.menuItemTextDanger]}>{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
    </TouchableOpacity>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function Profile() {
  const router = useRouter();
  const { t } = useTranslation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [onboardingProfile, setOnboardingProfile] = useState<any>(null);
  const [nutritionPlan, setNutritionPlan] = useState<any>(null);
  const [checkinCount, setCheckinCount] = useState(0);
  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';
      const headers = { Authorization: `Bearer ${token}` };

      const [userRes, profileRes, checkinsRes, planRes] = await Promise.all([
        fetch(`${apiUrl}/auth/me`, { headers }),
        fetch(`${apiUrl}/onboarding/profile`, { headers }),
        fetch(`${apiUrl}/checkins/history?limit=100`, { headers }),
        fetch(`${apiUrl}/plans/current/nutrition`, { headers }),
      ]);

      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
      }

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setOnboardingProfile(profileData);
      }

      if (checkinsRes.ok) {
        const checkinsData = await checkinsRes.json();
        const checkins = checkinsData.data || checkinsData || [];
        setCheckinCount(checkins.length);
        if (checkins.length > 0) {
          setLatestWeight(checkins[0].weight);
        }
      }

      if (planRes.ok) {
        const planData = await planRes.json();
        setNutritionPlan(planData);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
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
    }
  };

  const handleChangeLanguage = async (code: string) => {
    await i18n.changeLanguage(code);
    setCurrentLang(code);
    await storage.setItem('language', code);
  };

  const handleLogout = async () => {
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.logout'),
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            router.replace('/(auth)/login');
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert(t('common.error'), t('profile.logoutFailed'));
          }
        },
      },
    ]);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getBMI = () => {
    if (!onboardingProfile) return null;
    const { height, weight } = onboardingProfile;
    if (!height || !weight) return null;
    const heightM = height / 100;
    return (weight / (heightM * heightM)).toFixed(1);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const bmi = getBMI();
  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const initials = getInitials(displayName);
  const goal = onboardingProfile?.primaryGoal;
  const goalLabel = goal ? (GOAL_LABELS[goal] || goal) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Header with real user info */}
        <LinearGradient
          colors={['#0F172A', '#1E293B', '#334155']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroGlowEffect} />

          {/* Avatar with initials */}
          <LinearGradient
            colors={[colors.primary, colors.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </LinearGradient>

          <Text style={styles.heroName}>{displayName}</Text>
          <Text style={styles.heroEmail}>{displayEmail}</Text>

          {goalLabel && (
            <View style={styles.goalBadge}>
              <Ionicons name="trophy" size={14} color={colors.primary} />
              <Text style={styles.goalBadgeText}>{goalLabel}</Text>
            </View>
          )}

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatCard value={checkinCount.toString()} label={t('profile.checkins')} />
            <View style={styles.statDivider} />
            <StatCard
              value={
                latestWeight
                  ? `${latestWeight}kg`
                  : onboardingProfile?.weight
                  ? `${onboardingProfile.weight}kg`
                  : '--'
              }
              label={t('profile.weight')}
            />
            <View style={styles.statDivider} />
            <StatCard value={bmi || '--'} label={t('profile.bmi')} />
          </View>
        </LinearGradient>

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Body Metrics Card */}
          {onboardingProfile && (
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>{t('profile.bodyMetrics')}</Text>
              <View style={styles.dataCard}>
                <View style={styles.metricsGrid}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricIcon}>📏</Text>
                    <Text style={styles.metricValue}>
                      {onboardingProfile.height ? `${onboardingProfile.height} cm` : '--'}
                    </Text>
                    <Text style={styles.metricLabel}>{t('profile.height')}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricIcon}>⚖️</Text>
                    <Text style={styles.metricValue}>
                      {onboardingProfile.weight ? `${onboardingProfile.weight} kg` : '--'}
                    </Text>
                    <Text style={styles.metricLabel}>{t('profile.startWeight')}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricIcon}>🎂</Text>
                    <Text style={styles.metricValue}>
                      {onboardingProfile.age ? `${onboardingProfile.age} yrs` : '--'}
                    </Text>
                    <Text style={styles.metricLabel}>{t('profile.age')}</Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricIcon}>👤</Text>
                    <Text style={styles.metricValue}>
                      {onboardingProfile.sex
                        ? SEX_LABELS[onboardingProfile.sex] || onboardingProfile.sex
                        : '--'}
                    </Text>
                    <Text style={styles.metricLabel}>{t('profile.sex')}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Current Nutrition Plan */}
          {nutritionPlan && (
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>{t('profile.nutritionPlan')}</Text>
              <View style={styles.dataCard}>
                {nutritionPlan.mode && (
                  <View style={styles.planModeBadge}>
                    <Text style={styles.planModeText}>
                      {PLAN_MODE_LABELS[nutritionPlan.mode] || nutritionPlan.mode}
                    </Text>
                  </View>
                )}
                <View style={styles.macroRow}>
                  <View style={styles.macroItem}>
                    <Text style={[styles.macroValue, { color: colors.primary }]}>
                      {nutritionPlan.caloriesTarget ?? nutritionPlan.guidelines?.calories ?? '--'}
                    </Text>
                    <Text style={styles.macroLabel}>{t('profile.calories')}</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={[styles.macroValue, { color: colors.cyan }]}>
                      {nutritionPlan.proteinGrams ?? nutritionPlan.guidelines?.protein ?? '--'}g
                    </Text>
                    <Text style={styles.macroLabel}>{t('profile.protein')}</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={[styles.macroValue, { color: colors.orange }]}>
                      {nutritionPlan.carbsGrams ?? nutritionPlan.guidelines?.carbs ?? '--'}g
                    </Text>
                    <Text style={styles.macroLabel}>{t('profile.carbs')}</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={[styles.macroValue, { color: colors.yellow }]}>
                      {nutritionPlan.fatGrams ?? nutritionPlan.guidelines?.fat ?? '--'}g
                    </Text>
                    <Text style={styles.macroLabel}>{t('profile.fat')}</Text>
                  </View>
                </View>
                <View style={styles.planDetailRow}>
                  <Ionicons name="restaurant-outline" size={16} color={colors.textSecondary} />
                  <Text style={styles.planDetailText}>
                    {nutritionPlan.mealsPerDay ?? '--'} {t('profile.mealsPerDaySuffix')}
                  </Text>
                </View>
                {nutritionPlan.version && (
                  <View style={styles.planDetailRow}>
                    <Ionicons name="git-branch-outline" size={16} color={colors.textSecondary} />
                    <Text style={styles.planDetailText}>{t('profile.planVersion', { v: nutritionPlan.version })}</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Training & Lifestyle */}
          {onboardingProfile?.training && (
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>{t('profile.trainingProfile')}</Text>
              <View style={styles.dataCard}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIconWrap}>
                    <Ionicons name="barbell-outline" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoTextWrap}>
                    <Text style={styles.infoLabel}>{t('profile.experienceLevel')}</Text>
                    <Text style={styles.infoValue}>
                      {EXPERIENCE_LABELS[onboardingProfile.training.experienceLevel] ||
                        onboardingProfile.training.experienceLevel ||
                        '--'}
                    </Text>
                  </View>
                </View>
                <View style={styles.rowDivider} />
                <View style={styles.infoRow}>
                  <View style={styles.infoIconWrap}>
                    <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoTextWrap}>
                    <Text style={styles.infoLabel}>{t('profile.trainingDays')}</Text>
                    <Text style={styles.infoValue}>
                      {onboardingProfile.training.daysPerWeek
                        ? `${onboardingProfile.training.daysPerWeek} ${t('profile.daysPerWeekSuffix')}`
                        : '--'}
                    </Text>
                  </View>
                </View>
                <View style={styles.rowDivider} />
                <View style={styles.infoRow}>
                  <View style={styles.infoIconWrap}>
                    <Ionicons name="fitness-outline" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoTextWrap}>
                    <Text style={styles.infoLabel}>{t('profile.equipment')}</Text>
                    <Text style={styles.infoValue}>
                      {EQUIPMENT_LABELS[onboardingProfile.training.equipment] ||
                        onboardingProfile.training.equipment ||
                        '--'}
                    </Text>
                  </View>
                </View>
                {onboardingProfile.lifestyle?.activityLevel && (
                  <>
                    <View style={styles.rowDivider} />
                    <View style={styles.infoRow}>
                      <View style={styles.infoIconWrap}>
                        <Ionicons name="walk-outline" size={18} color={colors.primary} />
                      </View>
                      <View style={styles.infoTextWrap}>
                        <Text style={styles.infoLabel}>{t('profile.activityLevel')}</Text>
                        <Text style={styles.infoValue}>
                          {ACTIVITY_LABELS[onboardingProfile.lifestyle.activityLevel] ||
                            onboardingProfile.lifestyle.activityLevel}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </View>
            </View>
          )}

          {/* Dietary Preferences */}
          {onboardingProfile?.foodPreferences && (
            <View style={styles.cardSection}>
              <Text style={styles.sectionTitle}>{t('profile.dietaryPrefs')}</Text>
              <View style={styles.dataCard}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIconWrap}>
                    <Ionicons name="restaurant-outline" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoTextWrap}>
                    <Text style={styles.infoLabel}>{t('profile.mealsPerDay')}</Text>
                    <Text style={styles.infoValue}>
                      {onboardingProfile.foodPreferences.mealsPerDay
                        ? `${onboardingProfile.foodPreferences.mealsPerDay} ${t('profile.mealsSuffix')}`
                        : '--'}
                    </Text>
                  </View>
                </View>
                {onboardingProfile.foodPreferences.dietaryRestrictions?.length > 0 && (
                  <>
                    <View style={styles.rowDivider} />
                    <View style={styles.infoRow}>
                      <View style={styles.infoIconWrap}>
                        <Ionicons name="leaf-outline" size={18} color={colors.primary} />
                      </View>
                      <View style={styles.infoTextWrap}>
                        <Text style={styles.infoLabel}>{t('profile.dietaryRestrictions')}</Text>
                        <Text style={styles.infoValue}>
                          {onboardingProfile.foodPreferences.dietaryRestrictions.join(', ')}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </View>
            </View>
          )}

          {/* Language Selector */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>{t('profile.language')}</Text>
            <View style={styles.dataCard}>
              <View style={styles.langRow}>
                {Object.entries(LANGUAGES).map(([code, label]) => (
                  <TouchableOpacity
                    key={code}
                    onPress={() => handleChangeLanguage(code)}
                    style={[styles.langButton, currentLang === code && styles.langButtonActive]}
                  >
                    <Text style={[styles.langButtonText, currentLang === code && styles.langButtonTextActive]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Progress Navigation */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.progress')}</Text>
            <View style={styles.menuGroup}>
              <MenuItem
                icon="stats-chart-outline"
                text={t('profile.bodyMetricsHistory')}
                onPress={() => router.push('/progress')}
              />
              <MenuItem
                icon="nutrition-outline"
                text={t('profile.nutritionPlanMenu')}
                onPress={() => router.push('/(tabs)/nutrition')}
              />
            </View>
          </View>

          {/* Support Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.support')}</Text>
            <View style={styles.menuGroup}>
              <MenuItem
                icon="help-circle-outline"
                text={t('profile.helpSupport')}
                onPress={() => Alert.alert(t('profile.support'), t('profile.supportMsg'))}
              />
              <MenuItem
                icon="information-circle-outline"
                text={t('profile.about')}
                onPress={() => Alert.alert('PrimeCell', t('profile.aboutMsg'))}
              />
            </View>
          </View>

          {/* Logout Button */}
          <View style={styles.section}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LinearGradient
                colors={['#DC2626', '#EF4444']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.logoutGradient}
              >
                <Ionicons name="log-out-outline" size={20} color={colors.white} />
                <Text style={styles.logoutButtonText}>{t('profile.logout')}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <Text style={styles.version}>{t('profile.version')}</Text>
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
  scrollContent: {
    paddingBottom: spacing.xl,
  },

  // Hero
  heroSection: {
    padding: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['2xl'],
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlowEffect: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: colors.white,
  },
  heroName: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.white,
    marginBottom: spacing.xs,
    letterSpacing: -0.3,
  },
  heroEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: spacing.md,
  },
  goalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.4)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    marginBottom: spacing.xl,
  },
  goalBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.55)',
    fontWeight: '500',
  },

  // Shared card section
  cardSection: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  dataCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  // Nutrition plan
  planModeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryBg,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  planModeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  macroItem: {
    flex: 1,
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
  macroLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  planDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  planDetailText: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  // Info rows (training, diet)
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.gray100,
    marginVertical: 2,
  },

  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metricItem: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // Menu
  section: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textTertiary,
    marginBottom: spacing.md,
    letterSpacing: 1,
  },
  menuGroup: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconContainerDanger: {
    backgroundColor: colors.error,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  menuItemTextDanger: {
    color: colors.error,
  },

  // Logout
  logoutButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  logoutButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: spacing.xl,
  },

  // Language selector
  langRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  langButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.gray200,
    alignItems: 'center',
  },
  langButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  langButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  langButtonTextActive: {
    color: colors.primaryDark,
  },
});
