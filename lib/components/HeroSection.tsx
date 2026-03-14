/**
 * PrimeCell Hero Section Component
 * Background images with gradient overlays
 * Based on approved design system
 */

import React from 'react';
import { View, ImageBackground, StyleSheet, ViewStyle, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients, gradientConfig, spacing } from '../theme';

export type HeroVariant = 'dashboard' | 'onboarding' | 'auth' | 'nutrition' | 'training' | 'ai';

interface HeroSectionProps {
  children: React.ReactNode;
  variant?: HeroVariant;
  backgroundImage?: ImageSourcePropType;
  height?: number;
  style?: ViewStyle;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  children,
  variant = 'dashboard',
  backgroundImage,
  height = 200,
  style,
}) => {
  // Select gradient based on variant
  const overlayGradient =
    variant === 'dashboard'
      ? gradients.dashboardHero
      : variant === 'onboarding'
      ? gradients.onboardingHero
      : variant === 'auth'
      ? gradients.authHero
      : variant === 'nutrition'
      ? gradients.nutritionOverlay
      : variant === 'training'
      ? gradients.trainingOverlay
      : gradients.aiOverlay;

  // If no background image, just show gradient
  if (!backgroundImage) {
    return (
      <LinearGradient
        colors={overlayGradient}
        {...gradientConfig.diagonal}
        style={[styles.hero, { height }, style].filter(Boolean)}
      >
        <View style={styles.content}>{children}</View>
      </LinearGradient>
    );
  }

  // With background image
  return (
    <ImageBackground
      source={backgroundImage}
      style={[styles.hero, { height }, style].filter(Boolean)}
      resizeMode="cover"
    >
      <LinearGradient
        colors={overlayGradient}
        {...gradientConfig.diagonal}
        style={styles.overlay}
      >
        <View style={styles.content}>{children}</View>
      </LinearGradient>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    overflow: 'hidden',
  },

  overlay: {
    flex: 1,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
});
