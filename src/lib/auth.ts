export const AUTH_STORAGE_KEY = "crossclaim.auth.v1";

export type SessionUser = {
  email: string;
  name: string;
};

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeName(value: string): string {
  return value.trim();
}
