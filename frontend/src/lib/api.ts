import axios from "axios";
import supabase from "@/lib/supabase";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:10000";

let cachedAccessToken: string | null = null;
let isRedirectingToAuth = false;

export const setAccessToken = (token: string | null) => {
  cachedAccessToken = token;
  if (token) {
    isRedirectingToAuth = false;
  }
};

export const clearAccessToken = () => {
  cachedAccessToken = null;
};

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach current Supabase session access token to every API call
api.interceptors.request.use(async (config) => {
  let token = cachedAccessToken;
  if (!token) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    token = session?.access_token ?? null;
    cachedAccessToken = token;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const PROTECTED_ROUTES = ["/profile", "/cart", "/checkout", "/ordering"];

// Refresh Supabase session once on 401; redirect protected routes if unauthenticated
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const { data, error: refreshError } =
          await supabase.auth.refreshSession();
        const freshToken = data.session?.access_token ?? null;

        if (!refreshError && freshToken) {
          setAccessToken(freshToken);
          originalRequest.headers.Authorization = `Bearer ${freshToken}`;
          return api(originalRequest);
        }
      } catch {
        // fall through to sign-out redirect handling
      }

      clearAccessToken();
      if (typeof window !== "undefined" && !isRedirectingToAuth) {
        const path = window.location.pathname;
        const isProtectedPage = PROTECTED_ROUTES.some((route) =>
          path.includes(route)
        );
        if (isProtectedPage && !path.includes("auth")) {
          isRedirectingToAuth = true;
          window.location.href = "/auth?mode=signin";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
