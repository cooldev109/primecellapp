/**
 * PrimeCell Spacing System
 * Based on 4px grid system
 * From approved design system (doc/PrimeCell_Design_System.md)
 */

export const spacing = {
  xs: 4,   // Tight (icon-to-text gap)
  sm: 8,   // Small (between related items)
  md: 16,  // Standard (default padding)
  lg: 24,  // Section spacing
  xl: 32,  // Large gaps (between sections)
  '2xl': 48, // Extra large (page sections)
  '3xl': 64, // Huge spacing
} as const;

/**
 * Border Radius System
 */
export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * Common spacing patterns
 */
export const spacingPatterns = {
  // Screen padding (horizontal)
  screenPadding: spacing.lg,
  screenPaddingSmall: spacing.md,

  // Card padding
  cardPadding: spacing.md,
  cardPaddingLarge: spacing.lg,

  // Section spacing (vertical gaps between sections)
  sectionGap: spacing.xl,
  sectionGapSmall: spacing.lg,

  // Component spacing
  componentGap: spacing.md,
  componentGapSmall: spacing.sm,

  // Input spacing
  inputPadding: spacing.md,
  inputGap: spacing.md,
} as const;

// Type exports
export type Spacing = keyof typeof spacing;
export type BorderRadius = keyof typeof borderRadius;
