import api from "./api";

export const userService = {
  async getCurrentUser() {
    const { data } = await api.get("/users/me");
    return data;
  },

  async getAIUsage() {
    const { data } = await api.get("/users/ai-usage");
    return data;
  },
};
