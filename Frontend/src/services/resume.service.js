import api from "./api";

const ALLOWED_UPDATE_FIELDS = [
  "title",
  "templateId",
  "status",
  "personalInfo",
  "summary",
  "education",
  "experience",
  "skills",
  "projects",
  "certifications",
  "socialLinks",
  "languages",
  "customSections",
];

function sanitizeUpdatePayload(payload) {
  const clean = {};
  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (payload[field] !== undefined) {
      clean[field] = payload[field];
    }
  }
  return clean;
}

export const resumeService = {
  async getAll() {
    const { data } = await api.get("/resumes");
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/resumes/${id}`);
    return data;
  },

  async create(payload = {}) {
    const { data } = await api.post("/resumes", {
      title: payload.title?.trim() || "Untitled Resume",
      templateId: payload.templateId || "modern",
    });
    return data;
  },

  async createSample() {
    const { data } = await api.post("/resumes/sample");
    return data;
  },

  async update(id, payload) {
    const clean = sanitizeUpdatePayload(payload);
    const { data } = await api.put(`/resumes/${id}`, clean);
    return data;
  },

  async rename(id, title) {
    const { data } = await api.patch(`/resumes/${id}/rename`, {
      title: title.trim(),
    });
    return data;
  },

  async duplicate(id) {
    const { data } = await api.post(`/resumes/${id}/duplicate`);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/resumes/${id}`);
    return data;
  },
};
