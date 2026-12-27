import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

// Strictly in-memory CSRF token storage (never persisted to localStorage)
let csrfTokenMemory = null;
let csrfFetchPromise = null;
let unauthorizedHandler = null;

export function setCsrfToken(token) {
  csrfTokenMemory = token || null;
}

export function getCsrfToken() {
  return csrfTokenMemory;
}

export function clearCsrfToken() {
  csrfTokenMemory = null;
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
  timeout: 30000,
});

// Separate bare instance for CSRF refresh to avoid interceptor recursion
const csrfClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
  timeout: 15000,
});

export async function fetchCsrfToken(force = false) {
  if (!force && csrfTokenMemory) {
    return csrfTokenMemory;
  }

  if (csrfFetchPromise) {
    return csrfFetchPromise;
  }

  csrfFetchPromise = csrfClient
    .get("/auth/csrf-token")
    .then((res) => {
      const token = res.data?.csrfToken || null;
      csrfTokenMemory = token;
      return token;
    })
    .catch((err) => {
      csrfTokenMemory = null;
      throw err;
    })
    .finally(() => {
      csrfFetchPromise = null;
    });

  return csrfFetchPromise;
}

const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);

api.interceptors.request.use(
  async (config) => {
    const method = (config.method || "get").toLowerCase();

    if (UNSAFE_METHODS.has(method)) {
      let token = csrfTokenMemory;
      if (!token) {
        try {
          token = await fetchCsrfToken();
        } catch {
          // Let the server respond if CSRF fetch fails
        }
      }
      if (token) {
        config.headers = config.headers || {};
        config.headers["X-CSRF-Token"] = token;
      }
    }

    // Remove Content-Type for FormData so the browser sets the multipart boundary
    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const message = String(error.response?.data?.message || "").toLowerCase();

    // Recover once if the CSRF token expired or rotated
    if (
      status === 403 &&
      message.includes("csrf") &&
      originalRequest &&
      !originalRequest._csrfRetried
    ) {
      originalRequest._csrfRetried = true;
      try {
        const freshToken = await fetchCsrfToken(true);
        if (freshToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers["X-CSRF-Token"] = freshToken;
        }
        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    // Handle 401 session expiration cleanly
    if (status === 401 && unauthorizedHandler && originalRequest) {
      const url = originalRequest.url || "";
      const isAuthCheck =
        url.includes("/auth/login") ||
        url.includes("/auth/register") ||
        url.includes("/auth/google") ||
        url.includes("/users/me");
      if (!isAuthCheck) {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
