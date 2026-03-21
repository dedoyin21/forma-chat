import type { AuthUser } from '../types/chat';

// API integration removed - will be implemented with real API later

export const clearAuthCache = (): void => {
  // Placeholder
};

export const listUsersFromSheetDb = async (): Promise<AuthUser[]> => {
  return [];
};

export const loginWithSheetDb = async (_email: string, _password: string): Promise<AuthUser> => {
  throw new Error('Login to be implemented with real API');
};

export const signupWithSheetDb = async (
  _name: string,
  _email: string,
  _password: string,
): Promise<AuthUser> => {
  throw new Error('Signup to be implemented with real API');
};
