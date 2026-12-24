const SERVER_API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001").replace(
  /\/$/,
  "",
);

/** In the browser, use same-origin `/api` (Next.js rewrite → backend). */
function apiBase() {
  if (typeof window !== "undefined") return "";
  return SERVER_API;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  let response: Response;
  try {
    response = await fetch(`${apiBase()}${suffix}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new Error(
      "API холбогдож чадсангүй. Backend (порт 4001) ажиллаж байгаа эсэхийг шалгана уу.",
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      (data as { message?: string }).message || `Хүсэлт амжилтгүй (${response.status})`,
    );
  }
  return data as T;
}

export async function uploadFiles(files: FileList | File[]) {
  const body = new FormData();
  for (const file of Array.from(files)) {
    body.append("files", file);
  }
  let response: Response;
  try {
    response = await fetch(`${apiBase()}/api/uploads`, {
      method: "POST",
      body,
    });
  } catch {
    throw new Error("Зураг хуулж чадсангүй — API холбогдсонгүй");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { message?: string }).message || "Зураг хуулж чадсангүй");
  }
  return (data.files || []) as string[];
}

export function formatAmount(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return Math.round(Number(amount)).toLocaleString("en-US");
}

export function parseAmount(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number(digits);
}

export function formatPrice(amount: number) {
  return `₮ ${formatAmount(amount) || "0"}`;
}

export function imageSrc(path?: string | null) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4000";
  return `${site}${path}`;
}

export function publicSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4000";
}

export type PicklesSyncStatus = {
  running: boolean;
  startedAt?: string | null;
  finishedAt?: string | null;
  phase?: string;
  result?: {
    fetched: number;
    created: number;
    updated: number;
    deleted: number;
    mode?: string;
  } | null;
  error?: string | null;
};

export async function startPicklesSync() {
  return api<{ ok: boolean; running: boolean; started?: boolean }>("/api/crawl/pickles/sync", {
    method: "POST",
    body: JSON.stringify({ fetchDetails: true }),
  });
}

export async function getPicklesSyncStatus() {
  return api<PicklesSyncStatus>("/api/crawl/pickles/status");
}

export async function ackPicklesSyncStatus() {
  return api<{ ok: boolean }>("/api/crawl/pickles/status/ack", { method: "POST" });
}

export async function mirrorPicklesThumbnails(limit = 50) {
  return api<{
    ok: boolean;
    processed: number;
    updated: number;
    remaining: number | null;
  }>("/api/crawl/pickles/mirror-images", {
    method: "POST",
    body: JSON.stringify({ limit }),
  });
}

export async function getPicklesMirrorStatus() {
  return api<{
    enabled: boolean;
    remaining: number | null;
    lastUpdated: number;
    lastError: string | null;
  }>("/api/crawl/pickles/mirror-images/status");
}