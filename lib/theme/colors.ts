/**
 * PrimeCell Color System
 * Based on approved design system (doc/PrimeCell_Design_System.md)
 */

export const colors = {
  // Primary Colors (Green - Brand Identity)
  primary: '#22C55E',
  primaryDark: '#16A34A',
  primaryLight: '#4ADE80',
  primaryDeep: '#059669',
  primaryBg: '#F0FDF4',

  // Accent Colors (Purple - Premium & Intelligence)
  accent: '#4F46E5',
  accentDark: '#4338CA',
  accentLight: '#6366F1',
  accentDeep: '#7C3AED',
  accentViolet: '#8B5CF6',

  // Energy Colors (Warm - Motivation & Activity)
  orange: '#F97316',
  orangeLight: '#FB923C',
  pink: '#EC4899',
  pinkLight: '#F472B6',
  yellow: '#FCD34D',

  // Cool Colors (Trust & Data)
  cyan: '#06B6D4',
  blue: '#3B82F6',
  skyBlue: '#38BDF8',
  indigo: '#818CF8',

  // Semantic Colors (System States)
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Text Colors (Hierarchy)
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',

  // Neutral Colors (Structure)
  white: '#FFFFFF',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray800: '#1F2937',
  gray900: '#111827',
  black: '#000000',
} as const;

/**
 * Gradient Colors
 * Arrays for use with LinearGradient component
 */
export const gradients = {
  // Brand Gradients
  primarySuccess: ['#22C55E', '#4ADE80'],
  deepBrand: ['#059669', '#22C55E'],
  subtleBrand: ['#F0FDF4', '#FFFFFF'],
  brandOverlay: ['rgba(34, 197, 94, 0.05)', 'rgba(79, 70, 229, 0.05)'],

  // Feature Gradients
  nutrition: ['#06B6D4', '#38BDF8', '#3B82F6'],
  nutritionOverlay: ['rgba(6, 182, 212, 0.85)', 'rgba(59, 130, 246, 0.75)'],

  training: ['#F97316', '#FB923C', '#FCD34D'],
  trainingOverlay: ['rgba(249, 115, 22, 0.85)', 'rgba(252, 211, 77, 0.75)'],

  recovery: ['#EC4899', '#F472B6', '#C084FC'],

  ai: ['#4F46E5', '#7C3AED', '#8B5CF6'],
  aiOverlay: ['rgba(79, 70, 229, 0.9)', 'rgba(139, 92, 246, 0.85)'],

  premium: ['#4F46E5', '#8B5CF6', '#EC4899', '#F97316'],

  // Hero Section Overlays
  dashboardHero: ['rgba(34, 197, 94, 0.9)', 'rgba(5, 150, 105, 0.8)'],
  onboardingHero: ['rgba(34, 197, 94, 0.85)', 'rgba(5, 150, 105, 0.75)'],
  authHero: ['rgba(34, 197, 94, 0.05)', 'rgba(79, 70, 229, 0.05)'],
} as const;

/**
 * Gradient configurations for LinearGradient
 */
export const gradientConfig = {
  // Standard diagonal gradient (135deg equivalent)
  diagonal: {
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  // Vertical gradient (180deg)
  vertical: {
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
  // Horizontal gradient (90deg)
  horizontal: {
    start: { x: 0, y: 0.5 },
    end: { x: 1, y: 0.5 },
  },
} as const;

// Type exports
export type Color = keyof typeof colors;
export type Gradient = keyof typeof gradients;
