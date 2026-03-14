/**
 * Premium Success Modal for Check-In Completion
 * Luxurious, motivating modal with gradient backgrounds and smooth animations
 */

import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { colors, spacing } from '../theme';
import { Button } from './Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SuccessModalProps {
  visible: boolean;
  title?: string;
  message: string;
  calories: number;
  adjustment: number;
  onViewPlan?: () => void;
  onClose: () => void;
}

export function SuccessModal({
  visible,
  title = "Outstanding Progress!",
  message,
  calories,
  adjustment,
  onViewPlan,
  onClose,
}: SuccessModalProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Reset animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      pulseAnim.setValue(1);

      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulse animation for icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [visible]);

  const getMotivationalMessage = () => {
    if (adjustment > 0) {
      return "Your body is speaking, and we're listening. Increasing your fuel to keep you strong and energized!";
    } else if (adjustment < 0) {
      return "You're crushing it! Fine-tuning your calories to keep the momentum going strong.";
    } else {
      return "Perfect balance! Your plan is dialed in exactly where it needs to be. Keep dominating!";
    }
  };

  const getAdjustmentBadge = () => {
    if (adjustment === 0) {
      return { icon: '✓', label: 'Perfectly Balanced', color: colors.primary };
    } else if (adjustment > 0) {
      return { icon: '↗', label: `+${adjustment} kcal`, color: colors.green };
    } else {
      return { icon: '↘', label: `${adjustment} kcal`, color: colors.orange };
    }
  };

  const badge = getAdjustmentBadge();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <BlurView intensity={20} style={styles.blurContainer}>
          <Animated.View
            style={[
              styles.modalContainer,
              {
                transform: [{ scale: scaleAnim }],
                opacity: fadeAnim,
              },
            ]}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <LinearGradient
                colors={['#0F172A', '#1E293B', '#334155']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientCard}
              >
                {/* Premium accent border */}
                <View style={styles.accentBorder} />

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {/* Success Icon with Pulse */}
                  <Animated.View
                    style={[
                      styles.iconContainer,
                      { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    <LinearGradient
                      colors={[colors.primary, colors.cyan]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.iconGradient}
                    >
                      <Text style={styles.iconText}>✓</Text>
                    </LinearGradient>
                  </Animated.View>

                  {/* Title */}
                  <Text style={styles.title}>{title}</Text>

                  {/* AI Analysis Badge */}
                  <View style={styles.aiBadge}>
                    <LinearGradient
                      colors={['rgba(34, 197, 94, 0.1)', 'rgba(6, 182, 212, 0.1)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.aiBadgeGradient}
                    >
                      <Text style={styles.aiBadgeText}>🤖 AI Analysis Complete</Text>
                    </LinearGradient>
                  </View>

                  {/* Motivational Message */}
                  <Text style={styles.motivationalText}>
                    {getMotivationalMessage()}
                  </Text>

                  {/* Analysis Details */}
                  <View style={styles.detailsContainer}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Insight</Text>
                      <Text style={styles.detailValue}>{message}</Text>
                    </View>
                  </View>

                  {/* Calorie Adjustment Display */}
                  <View style={styles.calorieContainer}>
                    <LinearGradient
                      colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.15)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.calorieCard}
                    >
                      <View style={styles.calorieHeader}>
                        <Text style={styles.calorieLabel}>New Daily Target</Text>
                        <View style={[styles.adjustmentBadge, { backgroundColor: badge.color }]}>
                          <Text style={styles.badgeIcon}>{badge.icon}</Text>
                          <Text style={styles.badgeText}>{badge.label}</Text>
                        </View>
                      </View>
                      <Text style={styles.calorieValue}>
                        {calories ? calories.toLocaleString() : 'N/A'}
                      </Text>
                      <Text style={styles.calorieUnit}>kcal per day</Text>
                    </LinearGradient>
                  </View>

                  {/* Empowering Quote */}
                  <View style={styles.quoteContainer}>
                    <Text style={styles.quoteText}>
                      "Your dedication is transforming data into results. Keep pushing forward!"
                    </Text>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.secondaryButton}
                      onPress={onClose}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.secondaryButtonText}>Continue</Text>
                    </TouchableOpacity>

                    {onViewPlan && (
                      <TouchableOpacity
                        style={styles.primaryButtonWrapper}
                        onPress={onViewPlan}
                        activeOpacity={0.9}
                      >
                        <LinearGradient
                          colors={[colors.primary, colors.cyan]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.primaryButton}
                        >
                          <Text style={styles.primaryButtonText}>View Updated Plan</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    )}
                  </View>
                </ScrollView>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </BlurView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  blurContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
  },
  gradientCard: {
    borderRadius: 24,
    padding: spacing.xl,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
    maxHeight: '95%',
  },
  scrollContent: {
    paddingBottom: spacing.md,
  },
  accentBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.primary,
  },
  iconContainer: {
    alignSelf: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  iconText: {
    fontSize: 40,
    color: colors.white,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.md,
    letterSpacing: 0.5,
  },
  aiBadge: {
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  aiBadgeGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  aiBadgeText: {
    fontSize: 13,
    color: colors.green,
    fontWeight: '600',
  },
  motivationalText: {
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: spacing.xl,
    fontWeight: '500',
  },
  detailsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailRow: {
    gap: spacing.xs,
  },
  detailLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailValue: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.95)',
    lineHeight: 22,
  },
  calorieContainer: {
    marginBottom: spacing.lg,
  },
  calorieCard: {
    borderRadius: 20,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  calorieHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  calorieLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  adjustmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeIcon: {
    fontSize: 14,
    color: colors.white,
    fontWeight: 'bold',
  },
  badgeText: {
    fontSize: 13,
    color: colors.white,
    fontWeight: 'bold',
  },
  calorieValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.xs,
    letterSpacing: -1,
  },
  calorieUnit: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
  },
  quoteContainer: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 8,
  },
  quoteText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
  },
  buttonContainer: {
    gap: spacing.md,
  },
  primaryButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryButton: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.white,
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  secondaryButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
});
