import api from "./api";

// Backend validateAIInput strictly rejects empty strings & empty arrays if provided.
function cleanString(value) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 5000) : undefined;
}

function cleanArray(value) {
  if (!Array.isArray(value)) return undefined;
  const items = value
    .map((item) => (typeof item === "string" ? item.trim().slice(0, 200) : ""))
    .filter(Boolean)
    .slice(0, 30);
  return items.length > 0 ? items : undefined;
}

export const aiService = {
  async generateSummary({ targetRole, experienceLevel, skills, education, experience }) {
    const payload = {
      targetRole: cleanString(targetRole),
      skills: cleanArray(skills) || [],
    };
    const level = cleanString(experienceLevel);
    const edu = cleanString(education);
    const exp = cleanString(experience);
    if (level) payload.experienceLevel = level;
    if (edu) payload.education = edu;
    if (exp) payload.experience = exp;

    const { data } = await api.post("/ai/generate-summary", payload, { timeout: 60000 });
    return data;
  },

  async generateExperience({ jobTitle, company, responsibilities, skills }) {
    const payload = {
      jobTitle: cleanString(jobTitle),
    };
    const comp = cleanString(company);
    if (comp) payload.company = comp;
    if (Array.isArray(responsibilities)) {
      payload.responsibilities = cleanArray(responsibilities);
    } else {
      payload.responsibilities = cleanString(responsibilities);
    }
    const cleanSkills = cleanArray(skills);
    if (cleanSkills) payload.skills = cleanSkills;

    const { data } = await api.post("/ai/generate-experience", payload, { timeout: 60000 });
    return data;
  },

  async generateSkills({ targetRole, existingSkills }) {
    const payload = {
      targetRole: cleanString(targetRole),
    };
    const existing = cleanArray(existingSkills);
    if (existing) payload.existingSkills = existing;

    const { data } = await api.post("/ai/generate-skills", payload, { timeout: 60000 });
    return data;
  },

  async generateProject({ projectName, technologies, projectDetails }) {
    const payload = {
      projectName: cleanString(projectName),
      projectDetails: cleanString(projectDetails),
    };
    const tech = cleanArray(technologies);
    if (tech) payload.technologies = tech;

    const { data } = await api.post("/ai/generate-project", payload, { timeout: 60000 });
    return data;
  },

  async improveContent({ content, section }) {
    const payload = {
      content: cleanString(content),
      section: cleanString(section) || "Resume Content",
    };

    const { data } = await api.post("/ai/improve-content", payload, { timeout: 60000 });
    return data;
  },
};
