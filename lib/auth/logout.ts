import { apiClient } from '../api/client';
import * as storage from '../storage/secureStorage';

/**
 * Logout user - calls API and clears local auth data
 * @returns Promise<void>
 */
export async function logout(): Promise<void> {
  try {
    // Call logout API endpoint (for logging and future token blacklisting)
    try {
      await apiClient.post('/auth/logout');
    } catch (apiError) {
      // Continue with logout even if API call fails
      console.warn('API logout failed, continuing with local logout:', apiError);
    }

    // Clear all auth-related data from secure storage
    await storage.deleteItem('authToken');
    await storage.deleteItem('onboardingComplete');

    console.log('User logged out successfully');
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}

/**
 * Check if user is authenticated
 * @returns Promise<boolean>
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const token = await storage.getItem('authToken');
    return !!token;
  } catch (error) {
    console.error('Error checking auth status:', error);
    return false;
  }
}

/**
 * Get current auth token
 * @returns Promise<string | null>
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    return await storage.getItem('authToken');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}
