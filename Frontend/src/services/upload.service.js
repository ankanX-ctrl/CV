import api from "./api";

export const uploadService = {
  async uploadProfileImage(file, onUploadProgress) {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await api.post("/upload/profile-image", formData, {
      timeout: 60000,
      onUploadProgress,
    });
    return data;
  },

  async uploadResumeFile(file, resumeId, onUploadProgress) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("resumeId", resumeId);

    const { data } = await api.post("/upload/resume-file", formData, {
      timeout: 60000,
      onUploadProgress,
    });
    return data;
  },
};
