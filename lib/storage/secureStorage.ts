/**
 * Platform-aware secure storage
 * Uses SecureStore on native platforms, localStorage on web
 */

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Store a key-value pair securely
 */
export async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

/**
 * Retrieve a value by key
 */
export async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  } else {
    return await SecureStore.getItemAsync(key);
  }
}

/**
 * Delete a key-value pair
 */
export async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

/**
 * Check if a key exists
 */
export async function hasItem(key: string): Promise<boolean> {
  const value = await getItem(key);
  return value !== null;
}
