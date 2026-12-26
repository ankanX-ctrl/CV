
import Resume from "../models/resume.model.js";

export const createDefaultResume = async (userId) => {

    // Prevent duplicate sample resumes
    const existingSample = await Resume.findOne({
        userId,
        isSample: true
    });

    if (existingSample) {
        return existingSample;
    }

    const sampleResume = await Resume.create({
        userId,

        title: "My Sample Resume",

        templateId: "modern",

        status: "draft",

        isSample: true,

        personalInfo: {
            fullName: "Alex Morgan",
            email: "alex@example.com",
            phone: "+1 234 567 8900",
            location: "New York, USA",
            website: "https://example.com"
        },

        summary:
            "Motivated Software Developer with knowledge of web development, problem-solving, and modern technologies. Passionate about building scalable and user-friendly applications.",

        education: [
            {
                institution: "Example University",
                degree: "Bachelor of Technology",
                fieldOfStudy: "Computer Science",
                startDate: "2022",
                endDate: "2026",
                grade: "8.5 CGPA",
                description: "Focused on software development and computer science fundamentals."
            }
        ],

        experience: [
            {
                company: "ABC Technologies",
                position: "Software Development Intern",
                location: "Remote",
                employmentType: "Internship",
                startDate: "2025",
                endDate: "2025",
                currentlyWorking: false,
                description: "Worked on web application development and debugging.",
                achievements: [
                    "Developed responsive UI components.",
                    "Collaborated with a development team."
                ]
            }
        ],

        skills: [
            {
                category: "Programming Languages",
                items: ["JavaScript", "Java", "Python"]
            },
            {
                category: "Frontend",
                items: ["React.js", "HTML", "CSS", "Tailwind CSS"]
            },
            {
                category: "Backend",
                items: ["Node.js", "Express.js", "MongoDB"]
            },
            {
                category: "Soft Skills",
                items: ["Communication", "Teamwork", "Problem Solving"]
            }
        ],

        projects: [
            {
                name: "AI Resume Builder",
                description: "A web application that helps users create professional resumes using AI.",
                technologies: ["React", "Node.js", "MongoDB"],
                githubLink: "https://github.com/example/project",
                liveLink: "https://example.com"
            },
            {
                name: "Portfolio Website",
                description: "A personal portfolio showcasing skills and development projects.",
                technologies: ["React", "CSS", "JavaScript"],
                githubLink: "https://github.com/example/portfolio",
                liveLink: "https://example.com"
            }
        ],

        certifications: [
            {
                name: "Web Development Certification",
                organization: "Example Academy",
                issueDate: "2025",
                credentialUrl: "https://example.com/certificate"
            }
        ],

        socialLinks: [
            {
                platform: "LinkedIn",
                url: "https://linkedin.com/in/example"
            },
            {
                platform: "GitHub",
                url: "https://github.com/example"
            }
        ],

        languages: ["English", "Hindi"],

        customSections: []
    });

    return sampleResume;
};
