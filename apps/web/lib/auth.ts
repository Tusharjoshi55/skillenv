import { api, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "@/lib/api";
import type {
  AuthResponse,
  ForgotPasswordResponse,
  MessageResponse,
  UserResponse,
} from "@/types/internship";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): UserResponse | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserResponse;
  } catch {
    return null;
  }
}

export function saveAuthSession(auth: AuthResponse): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, auth.accessToken);
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(auth.user));
}

export function saveStoredUser(user: UserResponse): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(getToken());
}

export async function registerApi(payload: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", payload);
  saveAuthSession(data);
  return data;
}

export async function loginApi(payload: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  saveAuthSession(data);
  return data;
}

export async function googleLoginApi(payload: {
  idToken?: string;
  email?: string;
  fullName?: string;
  avatarUrl?: string;
  rememberMe?: boolean;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/google", {
    rememberMe: true,
    ...payload,
  });
  saveAuthSession(data);
  return data;
}

export async function forgotPasswordApi(payload: {
  email: string;
}): Promise<ForgotPasswordResponse> {
  const { data } = await api.post<ForgotPasswordResponse>(
    "/auth/forgot-password",
    payload
  );
  return data;
}

export async function resetPasswordApi(payload: {
  token: string;
  password: string;
  confirmPassword: string;
}): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>(
    "/auth/reset-password",
    payload
  );
  return data;
}

export async function logoutApi(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } finally {
    clearAuthSession();
  }
}

export async function fetchMeApi(): Promise<UserResponse> {
  const { data } = await api.get<UserResponse>("/auth/me");
  saveStoredUser(data);
  return data;
}

export async function updateProfileApi(payload: {
  fullName?: string;
  bio?: string;
  githubUsername?: string;
  linkedinUrl?: string;
}): Promise<UserResponse> {
  const { data } = await api.patch<UserResponse>("/users/me", payload);
  saveStoredUser(data);
  return data;
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>(
    "/users/me/change-password",
    payload
  );
  return data;
}
