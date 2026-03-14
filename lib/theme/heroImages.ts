/**
 * PrimeCell Hero Section Background Images
 * Using Unsplash for high-quality fitness/health imagery
 */

export const heroImages = {
  // Authentication screens - Transformation theme
  auth: {
    uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80',
    // Gym equipment and training
  },

  // Onboarding - New beginning / transformation journey
  onboarding: {
    uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1920&q=80',
    // Person starting workout journey
  },

  // Dashboard - Active training / achievement
  dashboard: {
    uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80',
    // Gym training scene
  },

  // Nutrition - Fresh healthy food
  nutrition: {
    uri: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1920&q=80',
    // Healthy meal prep and fresh vegetables
  },

  // Training - Gym equipment / weightlifting
  training: {
    uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1920&q=80',
    // Gym equipment and weights
  },

  // AI Explanation - Tech/abstract
  ai: {
    uri: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80',
    // Abstract technology / data visualization
  },
} as const;

export type HeroImageKey = keyof typeof heroImages;
