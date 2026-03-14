/**
 * PrimeCell Card Component
 * Supports standard, elevated, glass, and gradient variants
 * Based on approved design system
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, shadows, colorShadows, gradients, gradientConfig } from '../theme';

export type CardVariant = 'standard' | 'elevated' | 'glass' | 'nutrition' | 'training' | 'ai';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: keyof typeof spacing;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'standard',
  padding = 'md',
  style,
}) => {
  const paddingValue = spacing[padding];

  // Gradient cards
  if (variant === 'nutrition' || variant === 'training' || variant === 'ai') {
    const gradientColors =
      variant === 'nutrition'
        ? gradients.nutrition
        : variant === 'training'
        ? gradients.training
        : gradients.ai;

    const gradientShadow =
      variant === 'nutrition'
        ? colorShadows.cyan
        : variant === 'training'
        ? colorShadows.orange
        : colorShadows.purple;

    return (
      <LinearGradient
        colors={gradientColors}
        {...gradientConfig.diagonal}
        style={[
          styles.card,
          { padding: paddingValue },
          gradientShadow,
          style,
        ].filter(Boolean)}
      >
        {children}
      </LinearGradient>
    );
  }

  // Glass morphism card
  if (variant === 'glass') {
    return (
      <View
        style={[
          styles.card,
          styles.glassCard,
          shadows.elevation3,
          { padding: paddingValue },
          style,
        ].filter(Boolean)}
      >
        {children}
      </View>
    );
  }

  // Standard and elevated cards
  const cardStyles = [
    styles.card,
    variant === 'standard' ? styles.standardCard : styles.elevatedCard,
    variant === 'standard' ? shadows.elevation2 : shadows.elevation3,
    { padding: paddingValue },
    style,
  ].filter(Boolean);

  return <View style={cardStyles}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
  },

  standardCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
  },

  elevatedCard: {
    backgroundColor: colors.white,
  },

  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});
