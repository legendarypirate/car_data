const LOCAL_API = "http://localhost:4001";
const DEFAULT_PRODUCTION_API = "https://api.auscars.mn";
const LEGACY_PRODUCTION_API = "https://carapi.teensclub.mn";

declare global {
  interface Window {
    __NDA_API_URL__?: string;
  }
}

function strip(url: string) {
  return url.trim().replace(/\/$/, "");
}

function isLocalDevHost(host: string) {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local")
  );
}

/** API base from env (NEXT_PUBLIC_* is inlined for browser + server). */
function apiUrlFromEnv() {
  if (typeof window !== "undefined" && window.__NDA_API_URL__) {
    return strip(window.__NDA_API_URL__);
  }
  return strip(
    process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "",
  );
}

export function getApiUrl() {
  const fromEnv = apiUrlFromEnv();
  if (fromEnv) return fromEnv;

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (isLocalDevHost(host)) return LOCAL_API;
    if (host.includes("auscars.mn")) return DEFAULT_PRODUCTION_API;
    if (host.includes("teensclub.mn")) return LEGACY_PRODUCTION_API;
    return DEFAULT_PRODUCTION_API;
  }

  if (process.env.NODE_ENV === "production") return DEFAULT_PRODUCTION_API;
  return LOCAL_API;
}

export function apiPath(path: string) {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${getApiUrl()}${suffix}`;
}