const ACCESS_KEY = "internsetu.at";
const REFRESH_KEY = "internsetu.rt";

let access: string | null = null;

const storage = () => (typeof window === "undefined" ? null : window.localStorage);

export function getAccessToken(): string | null {
  if (access) return access;
  access = storage()?.getItem(ACCESS_KEY) ?? null;
  return access;
}

export function getRefreshToken(): string | null {
  return storage()?.getItem(REFRESH_KEY) ?? null;
}

export function setTokens(accessToken: string, refreshToken?: string) {
  access = accessToken;
  storage()?.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) storage()?.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens() {
  access = null;
  storage()?.removeItem(ACCESS_KEY);
  storage()?.removeItem(REFRESH_KEY);
}

export const hasSession = () => Boolean(getAccessToken() || getRefreshToken());
