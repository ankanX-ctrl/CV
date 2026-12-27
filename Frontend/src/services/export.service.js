import api from "./api";
import { downloadBlob } from "@/utils/format";

function safeFilename(title, ext) {
  const base = String(title || "resume")
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "_")
    .slice(0, 80);
  return `${base || "resume"}.${ext}`;
}

export const exportService = {
  async downloadPDF(id, title) {
    const response = await api.get(`/export/${id}/pdf`, {
      responseType: "blob",
      timeout: 60000,
    });
    downloadBlob(response.data, safeFilename(title, "pdf"));
    return true;
  },

  async downloadDOCX(id, title) {
    const response = await api.get(`/export/${id}/docx`, {
      responseType: "blob",
      timeout: 60000,
    });
    downloadBlob(response.data, safeFilename(title, "docx"));
    return true;
  },
};
