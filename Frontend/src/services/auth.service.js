import api, { clearCsrfToken, fetchCsrfToken, setCsrfToken } from "./api";

export const authService = {
  async getCsrfToken(force = false) {
    return fetchCsrfToken(force);
  },

  async register(payload) {
    const { data } = await api.post("/auth/register", {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });
    if (data?.csrfToken) {
      setCsrfToken(data.csrfToken);
    }
    return data;
  },

  async login(payload) {
    const { data } = await api.post("/auth/login", {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });
    if (data?.csrfToken) {
      setCsrfToken(data.csrfToken);
    }
    return data;
  },

  async googleLogin(credential) {
    const { data } = await api.post("/auth/google", { credential });
    if (data?.csrfToken) {
      setCsrfToken(data.csrfToken);
    }
    return data;
  },

  async logout() {
    try {
      const { data } = await api.post("/auth/logout");
      return data;
    } finally {
      clearCsrfToken();
      // Refresh anonymous CSRF token so subsequent login/register calls succeed smoothly
      try {
        await fetchCsrfToken(true);
      } catch {
        // Ignore if backend is unreachable
      }
    }
  },

  async forgotPassword(email) {
    const { data } = await api.post("/auth/forgot-password", {
      email: email.trim().toLowerCase(),
    });
    return data;
  },

  async resetPassword(token, password) {
    const { data } = await api.post(`/auth/reset-password/${encodeURIComponent(token)}`, {
      password,
    });
    return data;
  },
};
