/**
 * PrimeCell Progress Tracking Screen
 * View weight trends, progress photos, and body metrics history
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as storage from '../../lib/storage/secureStorage';
import { Card, Typography } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - spacing.lg * 2 - spacing.xl * 2;

type CheckInData = {
  id: string;
  weekNumber: number;
  weight: number;
  waist?: number;
  photoUrl?: string;
  createdAt: string;
};

export default function Progress() {
  const router = useRouter();
  const [checkins, setCheckins] = useState<CheckInData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'chart' | 'photos' | 'history'>('chart');

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchCheckins();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const fetchCheckins = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      const response = await fetch(`${apiUrl}/checkins/history`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCheckins(data.sort((a: CheckInData, b: CheckInData) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ));
      }
    } catch (error) {
      console.error('Failed to fetch check-ins:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCheckins();
  };

  const getStats = () => {
    if (checkins.length === 0) return { totalCheckins: 0, weightChange: 0, currentStreak: 0 };

    const totalCheckins = checkins.length;
    const firstWeight = checkins[0]?.weight || 0;
    const lastWeight = checkins[checkins.length - 1]?.weight || 0;
    const weightChange = lastWeight - firstWeight;

    // Calculate streak (simplified - just total check-ins for now)
    const currentStreak = totalCheckins;

    return { totalCheckins, weightChange, currentStreak };
  };

  const stats = getStats();

  const WeightChart = () => {
    if (checkins.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="trending-up-outline" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyStateText}>No weight data yet</Text>
          <Text style={styles.emptyStateHint}>
            Complete your first check-in to see your progress
          </Text>
        </View>
      );
    }

    // Show only the last 8 weeks of data
    const recentCheckins = checkins.slice(-8);

    const weights = recentCheckins.map(c => c.weight);
    const minWeight = Math.min(...weights);
    const maxWeight = Math.max(...weights);
    const range = maxWeight - minWeight || 10;
    const padding = range * 0.2;

    const chartHeight = 200;
    const chartWidth = CHART_WIDTH;
    const columnWidth = chartWidth / recentCheckins.length;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Weight Trend</Text>

        {/* Y-axis labels */}
        <View style={styles.chartYAxis}>
          <Text style={styles.yAxisLabel}>{(maxWeight + padding).toFixed(1)}kg</Text>
          <Text style={styles.yAxisLabel}>{((maxWeight + minWeight) / 2).toFixed(1)}kg</Text>
          <Text style={styles.yAxisLabel}>{(minWeight - padding).toFixed(1)}kg</Text>
        </View>

        {/* Chart area */}
        <View style={[styles.chart, { height: chartHeight }]}>
          {/* Grid lines */}
          <View style={[styles.gridLine, { top: 0 }]} />
          <View style={[styles.gridLine, { top: chartHeight / 2 }]} />
          <View style={[styles.gridLine, { top: chartHeight - 1 }]} />

          {/* Data columns */}
          {recentCheckins.map((checkin, index) => {
            const normalizedValue = (checkin.weight - (minWeight - padding)) / (range + 2 * padding);
            const barHeight = normalizedValue * chartHeight;
            const barTop = chartHeight - barHeight;

            return (
              <View
                key={checkin.id}
                style={{
                  position: 'absolute',
                  left: index * columnWidth + columnWidth / 2 - 20,
                  top: 0,
                  width: 40,
                  height: chartHeight,
                  alignItems: 'center',
                }}
              >
                {/* Weight value label */}
                <Text
                  style={[
                    styles.weightLabel,
                    {
                      position: 'absolute',
                      top: Math.max(barTop - 26, 0),
                    },
                  ]}
                >
                  {checkin.weight}kg
                </Text>

                {/* Bar */}
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    width: 24,
                    height: barHeight,
                    backgroundColor: colors.primary,
                    borderTopLeftRadius: 8,
                    borderTopRightRadius: 8,
                    opacity: 0.8,
                  }}
                />

                {/* Dot at top of bar */}
                <View
                  style={[
                    styles.chartPoint,
                    {
                      position: 'absolute',
                      top: barTop - 6,
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>

        {/* X-axis labels (weeks) */}
        <View style={styles.chartXAxis}>
          {recentCheckins.map((checkin, index) => (
            <Text
              key={checkin.id}
              style={[
                styles.xAxisLabel,
                {
                  width: columnWidth,
                  textAlign: 'center',
                },
              ]}
            >
              W{checkin.weekNumber}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  const PhotosGallery = () => {
    const photosWithImages = checkins.filter(c => c.photoUrl);

    if (photosWithImages.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="camera-outline" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyStateText}>No progress photos yet</Text>
          <Text style={styles.emptyStateHint}>
            Upload photos during your weekly check-ins
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.photosGrid}>
        {photosWithImages.map((checkin) => (
          <TouchableOpacity key={checkin.id} style={styles.photoCard}>
            <Image
              source={{ uri: checkin.photoUrl }}
              style={styles.photoImage}
              resizeMode="cover"
            />
            <View style={styles.photoOverlay}>
              <Text style={styles.photoWeek}>Week {checkin.weekNumber}</Text>
              <Text style={styles.photoWeight}>{checkin.weight}kg</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const HistoryTable = () => {
    if (checkins.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyStateText}>No check-in history yet</Text>
          <Text style={styles.emptyStateHint}>
            Complete your first weekly check-in to start tracking
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.historyTable}>
        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, { flex: 1 }]}>Week</Text>
          <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>Date</Text>
          <Text style={[styles.tableHeaderText, { flex: 1 }]}>Weight</Text>
          <Text style={[styles.tableHeaderText, { flex: 1 }]}>Waist</Text>
        </View>

        {/* Table Rows */}
        {checkins.slice().reverse().map((checkin, index) => (
          <View
            key={checkin.id}
            style={[
              styles.tableRow,
              index % 2 === 0 && styles.tableRowAlt,
            ]}
          >
            <Text style={[styles.tableCell, { flex: 1 }]}>W{checkin.weekNumber}</Text>
            <Text style={[styles.tableCell, { flex: 1.5 }]}>
              {new Date(checkin.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text style={[styles.tableCell, { flex: 1, fontWeight: '600' }]}>
              {checkin.weight}kg
            </Text>
            <Text style={[styles.tableCell, { flex: 1 }]}>
              {checkin.waist ? `${checkin.waist}cm` : '-'}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Progress</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <LinearGradient
              colors={[colors.primary, colors.cyan]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <Ionicons name="checkmark-circle" size={32} color={colors.white} />
              <Text style={styles.statValue}>{stats.totalCheckins}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </LinearGradient>

            <LinearGradient
              colors={['#F59E0B', '#EF4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <Ionicons name="flame" size={32} color={colors.white} />
              <Text style={styles.statValue}>{stats.currentStreak}</Text>
              <Text style={styles.statLabel}>Week Streak</Text>
            </LinearGradient>

            <LinearGradient
              colors={stats.weightChange < 0 ? ['#10B981', '#059669'] : ['#EF4444', '#DC2626']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <Ionicons
                name={stats.weightChange < 0 ? 'trending-down' : 'trending-up'}
                size={32}
                color={colors.white}
              />
              <Text style={styles.statValue}>
                {stats.weightChange >= 0 ? '+' : ''}
                {stats.weightChange.toFixed(1)}kg
              </Text>
              <Text style={styles.statLabel}>Change</Text>
            </LinearGradient>
          </View>

          {/* Tab Selector */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'chart' && styles.tabActive]}
              onPress={() => setSelectedTab('chart')}
            >
              <Ionicons
                name="trending-up"
                size={20}
                color={selectedTab === 'chart' ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabText,
                  selectedTab === 'chart' && styles.tabTextActive,
                ]}
              >
                Chart
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, selectedTab === 'photos' && styles.tabActive]}
              onPress={() => setSelectedTab('photos')}
            >
              <Ionicons
                name="images"
                size={20}
                color={selectedTab === 'photos' ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabText,
                  selectedTab === 'photos' && styles.tabTextActive,
                ]}
              >
                Photos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, selectedTab === 'history' && styles.tabActive]}
              onPress={() => setSelectedTab('history')}
            >
              <Ionicons
                name="list"
                size={20}
                color={selectedTab === 'history' ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabText,
                  selectedTab === 'history' && styles.tabTextActive,
                ]}
              >
                History
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          <Card padding="lg" style={styles.card}>
            {selectedTab === 'chart' && <WeightChart />}
            {selectedTab === 'photos' && <PhotosGallery />}
            {selectedTab === 'history' && <HistoryTable />}
          </Card>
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
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.white,
    marginTop: spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginTop: spacing.xs / 2,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.gray200,
    gap: spacing.xs,
  },
  tabActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
  },
  card: {
    marginHorizontal: spacing.lg,
  },
  chartContainer: {
    position: 'relative',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  chartYAxis: {
    position: 'absolute',
    left: 0,
    top: 40,
    height: 200,
    justifyContent: 'space-between',
    paddingRight: spacing.sm,
  },
  yAxisLabel: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '500',
  },
  chart: {
    marginLeft: 40,
    position: 'relative',
    backgroundColor: colors.gray50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.gray200,
  },
  chartLine: {
    height: 3,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  chartPoint: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  chartPointInner: {
    width: 6,
    height: 6,
  },
  weightLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  chartXAxis: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginLeft: 40,
    marginTop: spacing.sm,
  },
  xAxisLabel: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '600',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  photoCard: {
    width: (CHART_WIDTH - spacing.md) / 2,
    aspectRatio: 3 / 4,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.gray200,
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  photoWeek: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  photoWeight: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
    marginTop: spacing.xs / 2,
  },
  historyTable: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  tableRowAlt: {
    backgroundColor: colors.gray50,
  },
  tableCell: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  emptyStateHint: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
