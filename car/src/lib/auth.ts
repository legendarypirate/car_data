"use client";

import { apiPath } from "@/lib/api-url";

const TOKEN_KEY = "autobridge_auth_token";

export type AuthUser = {
  id: number;
  name: string;
  phone: string;
  email: string;
  avatarUrl?: string | null;
  phoneVerifiedAt?: string | null;
  createdAt?: string;
};

export type VerifyStartResponse = {
  sessionId: string;
  phone: string;
  shortcode: string;
  text: string;
  smsUri: string;
  displayInstruction: string;
  expiresAt?: string;
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event("autobridge-auth"));
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("autobridge-auth"));
}

export function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = getToken();
  return {
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data === "object" && data && "message" in data
        ? String((data as { message?: string }).message)
        : "Алдаа гарлаа";
    throw new Error(message);
  }
  return data as T;
}

export async function fetchMe(): Promise<AuthUser | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(apiPath("/api/auth/me"), {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (res.status === 401) {
    clearToken();
    return null;
  }
  return parseJson<AuthUser>(res);
}

export async function startVerify(phone: string) {
  const res = await fetch(apiPath("/api/auth/verify/start"), {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ phone }),
  });
  return parseJson<VerifyStartResponse>(res);
}

export async function pollVerify(sessionId: string) {
  const res = await fetch(apiPath(`/api/auth/verify/${encodeURIComponent(sessionId)}`), {
    cache: "no-store",
  });
  return parseJson<{
    sessionStatus: string;
    token?: string;
    user?: AuthUser;
    expiresAt?: string | null;
  }>(res);
}

export async function updateProfile(body: { name?: string; email?: string }) {
  const res = await fetch(apiPath("/api/auth/me"), {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  return parseJson<AuthUser>(res);
}

export async function logoutApi() {
  const token = getToken();
  if (!token) return;
  await fetch(apiPath("/api/auth/logout"), {
    method: "POST",
    headers: authHeaders(),
  }).catch(() => undefined);
  clearToken();
}

export type DashboardData = {
  user: AuthUser;
  stats: {
    savedCars: number;
    priceEstimates: number;
    inquiries: number;
    activityTotal: number;
  };
  activities: UserActivityRow[];
  inquiries: InquiryRow[];
};

export type UserActivityRow = {
  id: number;
  type: string;
  carId?: number | null;
  carUuid?: string | null;
  carSlug?: string | null;
  carLabel?: string | null;
  meta?: Record<string, unknown>;
  createdAt: string;
};

export type InquiryRow = {
  id: number;
  name: string;
  car: string;
  status: string;
  createdAt: string;
};

export async function fetchDashboard() {
  const res = await fetch(apiPath("/api/me/dashboard"), {
    headers: authHeaders(),
    cache: "no-store",
  });
  return parseJson<DashboardData>(res);
}

export async function logActivity(body: {
  type: "price_estimate" | "saved_car" | "viewed_car" | "inquiry";
  carUuid?: string;
  carSlug?: string;
  carId?: number;
  carLabel?: string;
  meta?: Record<string, unknown>;
}) {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(apiPath("/api/me/activities"), {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    clearToken();
    return null;
  }
  return parseJson<UserActivityRow>(res);
}