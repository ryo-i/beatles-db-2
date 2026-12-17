import axios from "axios";

/** ブラウザでは `/` でも同一オリジンに届く。RSC では絶対 URL が必要。 */
export function resolveApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured && configured !== "/") {
    return configured;
  }
  if (typeof window !== "undefined") {
    return configured || "/";
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://127.0.0.1:3001/";
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 10_000,
});
