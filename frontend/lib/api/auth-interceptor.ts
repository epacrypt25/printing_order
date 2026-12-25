import axios, { type InternalAxiosRequestConfig } from "axios";
import apiClient from "./client";

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
};

let refreshRequest: Promise<void> | null = null;
let installed = false;

function isAuthEndpoint(config: InternalAxiosRequestConfig) {
  const requestPath = config.url ?? "";
  return ["/auth/login", "/auth/refresh", "/auth/logout"].some((path) =>
    requestPath.endsWith(path),
  );
}

function notifySessionExpired() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:expired"));
  }
}

export function setupAuthInterceptors() {
  if (installed) return;
  installed = true;

  apiClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) throw error;

      const request = error.config as RetryableRequestConfig | undefined;
      if (
        error.response?.status !== 401 ||
        !request ||
        isAuthEndpoint(request)
      ) {
        return Promise.reject(error);
      }

      if (request._authRetry) {
        notifySessionExpired();
        return Promise.reject(error);
      }

      request._authRetry = true;
      try {
        if (!refreshRequest) {
          refreshRequest = apiClient
            .post("/auth/refresh")
            .then(() => undefined)
            .finally(() => {
              refreshRequest = null;
            });
        }
        await refreshRequest;
        return await apiClient(request);
      } catch (refreshError) {
        notifySessionExpired();
        return Promise.reject(refreshError);
      }
    },
  );
}
