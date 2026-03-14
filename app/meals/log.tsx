/**
 * PrimeCell Meal Logging Screen
 * Track daily meals, calories, and macros
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Animated,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as storage from '../../lib/storage/secureStorage';
import { Button, Card, Typography } from '../../lib/components';
import { colors, spacing } from '../../lib/theme';

type MealLog = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
};

type NutritionTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export default function MealLog() {
  const router = useRouter();
  const [targets, setTargets] = useState<NutritionTargets>({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 67,
  });
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const fetchData = async () => {
    try {
      const token = await storage.getItem('authToken');
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

      // Fetch nutrition targets
      const planResponse = await fetch(`${apiUrl}/plans/current/nutrition`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (planResponse.ok) {
        const plan = await planResponse.json();
        setTargets({
          calories: plan.guidelines.calories,
          protein: plan.guidelines.protein,
          carbs: plan.guidelines.carbs,
          fat: plan.guidelines.fat,
        });
      }

      // Fetch today's meal logs
      const mealsResponse = await fetch(`${apiUrl}/meals/today`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (mealsResponse.ok) {
        const mealsData = await mealsResponse.json();
        setMeals(mealsData.data.map((meal: any) => ({
          ...meal,
          time: new Date(meal.loggedAt).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        })));
      }
    } catch (error) {
      console.error('Failed to fetch meal data:', error);
    } finally {
      setLoading(false);
    }
  };

  const consumed = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const remaining = {
    calories: targets.calories - consumed.calories,
    protein: targets.protein - consumed.protein,
    carbs: targets.carbs - consumed.carbs,
    fat: targets.fat - consumed.fat,
  };

  const getProgress = (consumed: number, target: number) => {
    return Math.min((consumed / target) * 100, 100);
  };

  const getProgressColor = (consumed: number, target: number) => {
    const percentage = (consumed / target) * 100;
    if (percentage < 80) return colors.success;
    if (percentage < 100) return colors.orange;
    return colors.error;
  };

  const ProgressBar = ({ label, consumed, target, unit }: any) => {
    const progress = getProgress(consumed, target);
    const progressColor = getProgressColor(consumed, target);

    return (
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarHeader}>
          <Text style={styles.progressBarLabel}>{label}</Text>
          <Text style={styles.progressBarValue}>
            {consumed}{unit} / {target}{unit}
          </Text>
        </View>
        <View style={styles.progressBarTrack}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: `${progress}%`,
                backgroundColor: progressColor,
              },
            ]}
          />
        </View>
      </View>
    );
  };

  const MealCard = ({ meal }: { meal: MealLog }) => {
    const categoryIcons: Record<string, string> = {
      breakfast: 'sunny',
      lunch: 'restaurant',
      dinner: 'moon',
      snack: 'fast-food',
    };

    return (
      <TouchableOpacity style={styles.mealCard}>
        <View style={styles.mealCardHeader}>
          <View style={styles.mealCardTitleRow}>
            <Ionicons
              name={categoryIcons[meal.category] as any}
              size={20}
              color={colors.primary}
            />
            <Text style={styles.mealCardName}>{meal.name}</Text>
          </View>
          <Text style={styles.mealCardTime}>{meal.time}</Text>
        </View>
        <View style={styles.mealCardMacros}>
          <View style={styles.mealMacroItem}>
            <Text style={styles.mealMacroValue}>{meal.calories}</Text>
            <Text style={styles.mealMacroLabel}>cal</Text>
          </View>
          <View style={styles.mealMacroItem}>
            <Text style={styles.mealMacroValue}>{meal.protein}g</Text>
            <Text style={styles.mealMacroLabel}>protein</Text>
          </View>
          <View style={styles.mealMacroItem}>
            <Text style={styles.mealMacroValue}>{meal.carbs}g</Text>
            <Text style={styles.mealMacroLabel}>carbs</Text>
          </View>
          <View style={styles.mealMacroItem}>
            <Text style={styles.mealMacroValue}>{meal.fat}g</Text>
            <Text style={styles.mealMacroLabel}>fat</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Meal Log</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Date Selector */}
        <View style={styles.dateSelector}>
          <TouchableOpacity style={styles.dateArrow}>
            <Ionicons name="chevron-back" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.dateText}>Today</Text>
          <TouchableOpacity style={styles.dateArrow}>
            <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Calories Summary Card */}
          <LinearGradient
            colors={['#0891B2', '#06B6D4', '#22D3EE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Target</Text>
                <Text style={styles.summaryValue}>{targets.calories}</Text>
                <Text style={styles.summaryUnit}>kcal</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Consumed</Text>
                <Text style={styles.summaryValue}>{consumed.calories}</Text>
                <Text style={styles.summaryUnit}>kcal</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Remaining</Text>
                <Text style={styles.summaryValue}>{remaining.calories}</Text>
                <Text style={styles.summaryUnit}>kcal</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Macros Progress */}
          <Card padding="lg" style={styles.card}>
            <Typography variant="h3" style={styles.cardTitle}>
              Macros Progress
            </Typography>
            <ProgressBar
              label="Protein"
              consumed={consumed.protein}
              target={targets.protein}
              unit="g"
            />
            <ProgressBar
              label="Carbs"
              consumed={consumed.carbs}
              target={targets.carbs}
              unit="g"
            />
            <ProgressBar
              label="Fat"
              consumed={consumed.fat}
              target={targets.fat}
              unit="g"
            />
          </Card>

          {/* Today's Meals */}
          <Card padding="lg" style={styles.card}>
            <View style={styles.mealsHeader}>
              <Typography variant="h3">Today's Meals</Typography>
              <Text style={styles.mealsCount}>{meals.length} logged</Text>
            </View>

            {meals.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="restaurant-outline" size={48} color={colors.textTertiary} />
                <Text style={styles.emptyStateText}>No meals logged yet</Text>
                <Text style={styles.emptyStateHint}>
                  Tap the + button below to log your first meal
                </Text>
              </View>
            ) : (
              <View style={styles.mealsList}>
                {meals.map((meal) => (
                  <MealCard key={meal.id} meal={meal} />
                ))}
              </View>
            )}
          </Card>
        </Animated.View>
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <LinearGradient
          colors={[colors.primary, colors.cyan]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={32} color={colors.white} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Meal Modal */}
      <AddMealModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={async (meal) => {
          try {
            const token = await storage.getItem('authToken');
            const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3010/api';

            const response = await fetch(`${apiUrl}/meals/log`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify(meal),
            });

            if (response.ok) {
              // Refresh meals list
              fetchData();
              setShowAddModal(false);
            } else {
              Alert.alert('Error', 'Failed to log meal');
            }
          } catch (error) {
            console.error('Failed to log meal:', error);
            Alert.alert('Error', 'Failed to log meal');
          }
        }}
      />
    </SafeAreaView>
  );
}

function AddMealModal({ visible, onClose, onAdd }: any) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const handleAdd = () => {
    if (!name || !calories) {
      Alert.alert('Error', 'Please enter meal name and calories');
      return;
    }

    const now = new Date();
    onAdd({
      name,
      category,
      calories: parseInt(calories),
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fat: parseInt(fat) || 0,
      time: `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
    });

    // Reset form
    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Meal</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalForm}>
            <Text style={styles.inputLabel}>Meal Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Chicken & Rice"
              placeholderTextColor={colors.textTertiary}
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryButtons}>
              {['breakfast', 'lunch', 'dinner', 'snack'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setCategory(cat as any)}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      category === cat && styles.categoryButtonTextActive,
                    ]}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Calories (required)</Text>
            <TextInput
              style={styles.input}
              value={calories}
              onChangeText={setCalories}
              placeholder="500"
              keyboardType="numeric"
              placeholderTextColor={colors.textTertiary}
            />

            <View style={styles.macrosRow}>
              <View style={styles.macroInput}>
                <Text style={styles.inputLabel}>Protein (g)</Text>
                <TextInput
                  style={styles.input}
                  value={protein}
                  onChangeText={setProtein}
                  placeholder="30"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
              <View style={styles.macroInput}>
                <Text style={styles.inputLabel}>Carbs (g)</Text>
                <TextInput
                  style={styles.input}
                  value={carbs}
                  onChangeText={setCarbs}
                  placeholder="50"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
              <View style={styles.macroInput}>
                <Text style={styles.inputLabel}>Fat (g)</Text>
                <TextInput
                  style={styles.input}
                  value={fat}
                  onChangeText={setFat}
                  placeholder="15"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
              <LinearGradient
                colors={[colors.primary, colors.cyan]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.addButtonGradient}
              >
                <Text style={styles.addButtonText}>Add Meal</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  scrollContent: {
    paddingBottom: 100,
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
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  dateArrow: {
    padding: spacing.sm,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginHorizontal: spacing.xl,
  },
  summaryCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: 20,
    padding: spacing.xl,
    shadowColor: '#06B6D4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.white,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  summaryUnit: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginTop: spacing.xs / 2,
  },
  summaryDivider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    marginBottom: spacing.lg,
  },
  progressBarContainer: {
    marginBottom: spacing.lg,
  },
  progressBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  progressBarLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  progressBarValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: colors.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  mealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mealsCount: {
    fontSize: 14,
    color: colors.textSecondary,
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
  mealsList: {
    gap: spacing.md,
  },
  mealCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mealCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mealCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mealCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  mealCardTime: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  mealCardMacros: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
  mealMacroItem: {
    flex: 1,
    alignItems: 'center',
  },
  mealMacroValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  mealMacroLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    borderRadius: 30,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalForm: {
    padding: spacing.xl,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.gray50,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  categoryButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray200,
    alignItems: 'center',
  },
  categoryButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryButtonTextActive: {
    color: colors.primary,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  macroInput: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray300,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  addButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  addButtonGradient: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
