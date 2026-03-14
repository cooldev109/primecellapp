/**
 * PrimeCell Typography System
 * Based on approved design system (doc/PrimeCell_Design_System.md)
 * Font: Inter (system fallback to -apple-system, BlinkMacSystemFont, Segoe UI)
 */

import { TextStyle } from 'react-native';
import { colors } from './colors';

/**
 * Font Weights
 */
export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/**
 * Typography Styles
 */
export const typography: Record<string, TextStyle> = {
  // Headings
  h1: {
    fontSize: 32,
    fontWeight: fontWeights.bold,
    lineHeight: 40,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 24,
    fontWeight: fontWeights.semibold,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 20,
    fontWeight: fontWeights.semibold,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  h4: {
    fontSize: 18,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
    color: colors.textPrimary,
  },

  // Body Text
  body: {
    fontSize: 16,
    fontWeight: fontWeights.regular,
    lineHeight: 24,
    color: colors.textSecondary,
  },
  bodyMedium: {
    fontSize: 16,
    fontWeight: fontWeights.medium,
    lineHeight: 24,
    color: colors.textSecondary,
  },
  bodySemibold: {
    fontSize: 16,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
    color: colors.textPrimary,
  },

  // Small Text
  small: {
    fontSize: 14,
    fontWeight: fontWeights.regular,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  smallMedium: {
    fontSize: 14,
    fontWeight: fontWeights.medium,
    lineHeight: 20,
    color: colors.textSecondary,
  },

  // Caption Text
  caption: {
    fontSize: 12,
    fontWeight: fontWeights.regular,
    lineHeight: 16,
    color: colors.textTertiary,
  },
  captionMedium: {
    fontSize: 12,
    fontWeight: fontWeights.medium,
    lineHeight: 16,
    color: colors.textSecondary,
  },

  // Button Text
  button: {
    fontSize: 16,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
    color: colors.white,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: fontWeights.semibold,
    lineHeight: 20,
    color: colors.white,
  },

  // Link Text
  link: {
    fontSize: 16,
    fontWeight: fontWeights.medium,
    lineHeight: 24,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  linkSmall: {
    fontSize: 14,
    fontWeight: fontWeights.medium,
    lineHeight: 20,
    color: colors.primary,
  },

  // Label Text
  label: {
    fontSize: 14,
    fontWeight: fontWeights.medium,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  labelSmall: {
    fontSize: 12,
    fontWeight: fontWeights.medium,
    lineHeight: 16,
    color: colors.textPrimary,
  },
};

// Type exports
export type TypographyVariant = keyof typeof typography;
