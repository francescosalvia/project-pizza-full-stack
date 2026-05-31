const BASIC_AUTH_KEY = "basicAuth";

export function saveBasicAuth(authHeader: string): void {
  sessionStorage.setItem(BASIC_AUTH_KEY, authHeader);
}

export function getBasicAuth(): string | null {
  return sessionStorage.getItem(BASIC_AUTH_KEY);
}

export function clearBasicAuth(): void {
  sessionStorage.removeItem(BASIC_AUTH_KEY);
}

export function isAuthenticated(): boolean {
  return !!getBasicAuth();
}
