import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:10000";

let accessToken: string | null = null;
let isLoggingOut = false;

export const setAccessToken = (at: string) => {
  accessToken = at;
  isLoggingOut = false;
};

export const clearAccessToken = () => {
  accessToken = null;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// attach token to every request
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

const PROTECTED_ROUTES = ["/profile", "/cart", "/checkout", "/ordering"];

// handle token refresh
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl: string = originalRequest?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/signup") ||
      requestUrl.includes("/auth/refresh");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      try {
        const res = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const newAccessToken = res.data.accessToken;
        setAccessToken(newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
        // eslint-disable-next-line
      } catch (err) {
        clearAccessToken();
        if (typeof window !== "undefined" && !isLoggingOut) {
          const path = window.location.pathname;
          const isProtectedPage = PROTECTED_ROUTES.some((route) =>
            path.includes(route)
          );
          if (isProtectedPage && !path.includes("auth")) {
            isLoggingOut = true;
            window.location.href = "/auth?mode=signin";
          }
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);
export default api;
