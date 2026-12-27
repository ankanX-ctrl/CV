import api from "./api";

export const templateService = {
  async getAll() {
    const { data } = await api.get("/templates");
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/templates/${id}`);
    return data;
  },
};
