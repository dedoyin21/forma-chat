import type { AuthUser } from '../types/chat';

const SHEETDB_API = 'https://sheetdb.io/api/v1/httcz33mu28nc';

interface SheetUserRecord {
  id?: string;
  password?: string;
  name?: string;
  email?: string;
  'Full name'?: string;
  'email address'?: string;
  [key: string]: string | undefined;
}

const getUserName = (record: SheetUserRecord): string =>
  record['Full name'] || record.name || 'User';

const getUserEmail = (record: SheetUserRecord): string =>
  record['email address'] || record.email || '';

const normalizeEmail = (value: string): string => value.trim().toLowerCase();

const parseUser = (record: SheetUserRecord): AuthUser => ({
  id: record.id || getUserEmail(record) || crypto.randomUUID(),
  name: getUserName(record),
  email: getUserEmail(record),
});

const fetchAllUsers = async (): Promise<SheetUserRecord[]> => {
  const response = await fetch(SHEETDB_API);
  if (!response.ok) {
    throw new Error('Failed to reach auth service.');
  }

  const data = (await response.json()) as SheetUserRecord[];
  return Array.isArray(data) ? data : [];
};

export const listUsersFromSheetDb = async (): Promise<AuthUser[]> => {
  const users = await fetchAllUsers();

  return users
    .map(parseUser)
    .filter((user) => user.email.trim().length > 0)
    .filter((user, index, arr) => {
      const duplicateIndex = arr.findIndex(
        (candidate) => candidate.id === user.id || normalizeEmail(candidate.email) === normalizeEmail(user.email),
      );
      return duplicateIndex === index;
    });
};

export const loginWithSheetDb = async (email: string, password: string): Promise<AuthUser> => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !password.trim()) {
    throw new Error('Email and password are required.');
  }

  const users = await fetchAllUsers();
  const user = users.find(
    (item) =>
      normalizeEmail(getUserEmail(item)) === normalizedEmail && item.password === password,
  );

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  return parseUser(user);
};

export const signupWithSheetDb = async (
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> => {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanPassword = password.trim();

  if (!cleanName || !cleanEmail || !cleanPassword) {
    throw new Error('Name, email, and password are required.');
  }

  const existingUsers = await fetchAllUsers();
  const normalizedEmail = normalizeEmail(cleanEmail);

  if (existingUsers.some((item) => normalizeEmail(getUserEmail(item)) === normalizedEmail)) {
    throw new Error('Email is already registered.');
  }

  const newUserId = crypto.randomUUID();
  const payload = {
    data: [
      {
        id: newUserId,
        'Full name': cleanName,
        'email address': cleanEmail,
        password: cleanPassword,
      },
    ],
  };

  const response = await fetch(SHEETDB_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(errorBody?.error || 'Could not create account. Please try again.');
  }

  return {
    id: newUserId,
    name: cleanName,
    email: cleanEmail,
  };
};
