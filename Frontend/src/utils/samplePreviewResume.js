// Used exclusively for public template showcase previews and landing page product preview.
export const SHOWCASE_RESUME = {
  title: "Senior Product Engineer",
  templateId: "modern",
  status: "completed",
  personalInfo: {
    fullName: "Elena Vance",
    email: "elena.vance@example.com",
    phone: "+1 (415) 555-0194",
    location: "San Francisco, CA",
    website: "https://elenavance.dev",
    profileImage: "",
  },
  summary:
    "Product-minded Senior Full-Stack Engineer with 7+ years architecting scalable SaaS platforms, design systems, and AI-assisted developer workflows. Proven record leading cross-functional launches that elevated reliability and reduced customer onboarding time by 42%.",
  experience: [
    {
      company: "Northstar Cloud",
      position: "Senior Software Engineer",
      location: "San Francisco, CA",
      employmentType: "Full-time",
      startDate: "2023-03",
      endDate: "",
      currentlyWorking: true,
      description:
        "Leading frontend architecture and real-time collaboration experiences for an enterprise analytics workspace serving 120k+ weekly users.",
      achievements: [
        "Architected a unified React & TypeScript design system adopted across 6 product squads, cutting UI delivery cycles by 35%.",
        "Reduced p95 dashboard load latency from 2.4s to 620ms through query caching and progressive hydration.",
        "Mentored 4 engineers on accessibility, testing discipline, and performance profiling.",
      ],
    },
    {
      company: "Linearity Labs",
      position: "Full-Stack Engineer",
      location: "Seattle, WA",
      employmentType: "Full-time",
      startDate: "2020-06",
      endDate: "2023-02",
      currentlyWorking: false,
      description:
        "Built workflow automation APIs and document generation pipelines powering customer reporting.",
      achievements: [
        "Shipped automated PDF/DOCX export services generating over 500,000 documents monthly with 99.97% uptime.",
        "Hardened session authentication and CSRF protection across multi-tenant client applications.",
      ],
    },
  ],
  education: [
    {
      institution: "University of Washington",
      degree: "B.S.",
      fieldOfStudy: "Computer Science",
      startDate: "2016",
      endDate: "2020",
      grade: "3.9 GPA",
      description: "Focus on Distributed Systems and Human-Computer Interaction.",
    },
  ],
  skills: [
    { category: "Languages", items: ["JavaScript", "Python", "SQL", "HTML5", "CSS3"] },
    { category: "Frontend", items: ["React", "Tailwind CSS", "Framer Motion", "Vite"] },
    { category: "Backend", items: ["Node.js", "Express", "MongoDB", "PostgreSQL", "REST APIs"] },
    { category: "Cloud & Tools", items: ["AWS", "Docker", "Git", "CI/CD"] },
  ],
  projects: [
    {
      name: "PulseDocs AI",
      description:
        "Structured document editor with contextual AI rewriting, real-time schema validation, and instant print-ready exports.",
      technologies: ["React", "Node.js", "MongoDB", "Gemini API"],
      githubLink: "https://github.com/elenavance/pulsedocs",
      liveLink: "https://pulsedocs.example.com",
    },
  ],
  certifications: [
    {
      name: "AWS Certified Solutions Architect",
      organization: "Amazon Web Services",
      issueDate: "2024-05",
      credentialUrl: "https://aws.amazon.com/certification",
    },
  ],
  socialLinks: [
    { platform: "LinkedIn", url: "https://linkedin.com/in/elenavance" },
    { platform: "GitHub", url: "https://github.com/elenavance" },
  ],
  languages: ["English (Native)", "Spanish (Conversational)"],
  customSections: [],
};
