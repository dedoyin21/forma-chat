import type { AuthUser } from '../types/chat';

// API integration removed - will be implemented with real API later

export const clearAuthCache = (): void => {
  // Placeholder
};

export const listUsersFromSheetDb = async (): Promise<AuthUser[]> => {
  return [];
};

export const loginWithSheetDb = async (email: string, password: string): Promise<AuthUser> => {
  void email;
  void password;
  throw new Error('Login to be implemented with real API');
};

export const signupWithSheetDb = async (
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> => {
  void name;
  void email;
  void password;
  throw new Error('Signup to be implemented with real API');
};
