/**
 * PrimeCell Dashboard Screen
 * Displays current plan overview and quick stats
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
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as storage from '../../lib/storage/secureStorage';
import { Button, Card, Typography, ErrorBoundary } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

type NutritionPlan = {
  guidelines: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
};

type CheckinData = {
  weight: number;
  createdAt: string;
};

type UserProfile = {
  username?: string;
  email?: string;
};

export default function Dashboard() {
  const router = useRouter();
  const { t } = useTranslation();
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [checkins, setCheckins] = useState<CheckinData[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning');
    if (hour < 17) return t('dashboard.goodAfternoon');
    return t('dashboard.goodEvening');
  };

  const getCurrentWeek = (): number => {
    // Simple week calculation - you can make this more sophisticated
    if (checkins.length === 0) return 1;
    return checkins.length;
  };

  const fetchDashboardData = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      // Fetch user profile
      const profileResponse = await fetch(`${apiUrl}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setUserProfile(profileData);
      }

      // Fetch nutrition plan
      const planResponse = await fetch(`${apiUrl}/plans/current/nutrition`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (planResponse.ok) {
        const planData = await planResponse.json();
        setPlan(planData);
      }

      // Fetch check-in history
      const checkinsResponse = await fetch(`${apiUrl}/checkins/history?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (checkinsResponse.ok) {
        const checkinsData = await checkinsResponse.json();
        setCheckins(checkinsData);
      }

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
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleLogout = async () => {
    try {
      await storage.deleteItem('authToken');
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const username = userProfile?.username || userProfile?.email?.split('@')[0] || 'User';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ErrorBoundary componentName="Dashboard">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* Header Section with Gradient */}
          <LinearGradient
            colors={['#059669', '#10B981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <Text style={styles.username}>{username}</Text>
              </View>
              <View style={styles.headerIcons}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => router.push('/(tabs)/profile')}
                >
                  <Ionicons name="stats-chart" size={24} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => router.push('/(tabs)/profile')}
                >
                  <Ionicons name="settings-outline" size={24} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Metrics Row */}
            <View style={styles.metricsRow}>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>{t('dashboard.week', { n: getCurrentWeek() })}</Text>
                <Text style={styles.metricLabel}>{t('dashboard.currentWeek')}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>
                  {plan?.guidelines?.calories || '-'}
                </Text>
                <Text style={styles.metricLabel}>{t('dashboard.dailyCals')}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>
                  {plan?.guidelines?.protein ? `${plan.guidelines.protein}g` : '-'}
                </Text>
                <Text style={styles.metricLabel}>{t('dashboard.protein')}</Text>
              </View>
            </View>
          </LinearGradient>

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* Quick Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('dashboard.quickActions')}</Text>

              <View style={styles.quickActionsGrid}>
                {/* Row 1 */}
                <View style={styles.quickActionsRow}>
                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={() => router.push('/(tabs)/checkin')}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: '#EF4444' }]}>
                      <Ionicons name="checkmark-circle" size={28} color="white" />
                    </View>
                    <Text style={styles.quickActionTitle}>{t('dashboard.checkIn')}</Text>
                    <Text style={styles.quickActionSubtitle}>{t('dashboard.checkInSub')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={() => router.push('/(tabs)/training')}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: '#8B5CF6' }]}>
                      <Ionicons name="barbell" size={28} color="white" />
                    </View>
                    <Text style={styles.quickActionTitle}>{t('dashboard.training')}</Text>
                    <Text style={styles.quickActionSubtitle}>{t('dashboard.trainingSub')}</Text>
                  </TouchableOpacity>
                </View>

                {/* Row 2 */}
                <View style={styles.quickActionsRow}>
                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={() => router.push('/progress' as any)}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: '#8B5CF6' }]}>
                      <Ionicons name="stats-chart" size={28} color="white" />
                    </View>
                    <Text style={styles.quickActionTitle}>{t('dashboard.progress')}</Text>
                    <Text style={styles.quickActionSubtitle}>{t('dashboard.progressSub')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={() => router.push('/(tabs)/profile')}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: '#6B7280' }]}>
                      <Ionicons name="settings" size={28} color="white" />
                    </View>
                    <Text style={styles.quickActionTitle}>{t('dashboard.settings')}</Text>
                    <Text style={styles.quickActionSubtitle}>{t('dashboard.settingsSub')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Weekly Check-In Card */}
            <View style={styles.section}>
              <View style={styles.checkInCard}>
                <View style={styles.checkInIconContainer}>
                  <Ionicons name="time-outline" size={28} color="#F97316" />
                </View>
                <View style={styles.checkInContent}>
                  <Text style={styles.checkInTitle}>{t('dashboard.weeklyCheckIn')}</Text>
                  <Text style={styles.checkInDescription}>
                    {t('dashboard.weeklyCheckInDesc')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.startButton}
                  onPress={() => router.push('/(tabs)/checkin')}
                >
                  <Text style={styles.startButtonText}>{t('dashboard.start')}</Text>
                  <Ionicons name="arrow-forward" size={16} color="#10B981" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Motivational Quote Card */}
            <View style={styles.section}>
              <LinearGradient
                colors={['#A855F7', '#EC4899']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.motivationCard}
              >
                <Ionicons name="flash" size={32} color="white" style={styles.motivationIcon} />
                <Text style={styles.motivationQuote}>{t('dashboard.motivationQuote')}</Text>
                <Text style={styles.motivationSubtext}>
                  {t('dashboard.motivationSubtext')}
                </Text>
              </LinearGradient>
            </View>

            {/* Logout Button */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                <Text style={styles.logoutText}>{t('dashboard.logout')}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </ErrorBoundary>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  header: {
    padding: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    marginBottom: 4,
  },
  username: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: spacing.md,
  },
  quickActionsGrid: {
    gap: 16,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  quickActionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  quickActionSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
  },
  checkInCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  checkInIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  checkInContent: {
    flex: 1,
  },
  checkInTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  checkInDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  startButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  motivationCard: {
    borderRadius: 16,
    padding: spacing['2xl'],
    alignItems: 'center',
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  motivationIcon: {
    marginBottom: spacing.md,
  },
  motivationQuote: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  motivationSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing.md,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
});
