/**
 * PrimeCell Shadow & Elevation System
 * Based on approved design system (doc/PrimeCell_Design_System.md)
 *
 * Provides consistent shadow styles across Android (elevation) and iOS (shadowColor, shadowOpacity, etc.)
 */

import { ViewStyle } from 'react-native';
import { colors } from './colors';

/**
 * Elevation Levels (1-4)
 * Each level combines iOS shadows with Android elevation
 */
export const shadows: Record<string, ViewStyle> = {
  // Elevation 1 - Subtle cards, inputs at rest
  elevation1: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  // Elevation 2 - Standard cards, buttons
  elevation2: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },

  // Elevation 3 - Raised elements, modals, dropdowns
  elevation3: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },

  // Elevation 4 - Floating elements, modals, important CTAs
  elevation4: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
};

/**
 * Color Shadows (Brand Elements)
 * Use for primary CTAs and feature cards
 */
export const colorShadows: Record<string, ViewStyle> = {
  // Green shadow for primary buttons/CTAs
  green: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // Purple shadow for AI features
  purple: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // Orange shadow for training cards
  orange: {
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // Cyan shadow for nutrition cards
  cyan: {
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
};

/**
 * Glow Effects
 * For focused inputs and interactive elements
 */
export const glowEffects: Record<string, ViewStyle> = {
  // Green glow for focused inputs
  greenGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },

  // Purple glow for AI elements
  purpleGlow: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Type exports
export type ShadowLevel = keyof typeof shadows;
export type ColorShadow = keyof typeof colorShadows;
export type GlowEffect = keyof typeof glowEffects;
