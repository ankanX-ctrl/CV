import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType
} from "docx";

const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric"
    });
};

const createParagraph = (text, options = {}) => {
    return new Paragraph({
        children: [new TextRun({
            text: String(text || ""),
            size: 20,
            ...options
        })],
        spacing: { after: 100 }
    });
};

const createSection = (title) => {
    return new Paragraph({
        text: title.toUpperCase(),
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 250, after: 120 }
    });
};

const createBullet = (text) => {
    return new Paragraph({
        text: String(text),
        bullet: { level: 0 },
        spacing: { after: 80 }
    });
};

const generateDOCX = async (resume) => {
    const personal = resume.personalInfo || {};
    const children = [];

    // Name
    children.push(
        new Paragraph({
            children: [
                new TextRun({
                    text: personal.fullName || "Your Name",
                    bold: true,
                    size: 36
                })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 150 }
        })
    );

    // Contact information
    const contactDetails = [
        personal.email,
        personal.phone,
        personal.location,
        personal.website
    ].filter(Boolean).join(" | ");

    if (contactDetails) {
        children.push(
            new Paragraph({
                text: contactDetails,
                alignment: AlignmentType.CENTER,
                spacing: { after: 250 }
            })
        );
    }

    // Summary
    if (resume.summary) {
        children.push(createSection("Professional Summary"));
        children.push(createParagraph(resume.summary));
    }

    // Experience
    if (resume.experience?.length) {
        children.push(createSection("Experience"));

        resume.experience.forEach((exp) => {
            children.push(
                createParagraph(
                    `${exp.position || ""} - ${exp.company || ""}`,
                    { bold: true }
                )
            );

            const duration = [
                formatDate(exp.startDate),
                exp.currentlyWorking ? "Present" : formatDate(exp.endDate)
            ].filter(Boolean).join(" - ");

            if (duration) children.push(createParagraph(duration));

            if (exp.description) {
                children.push(createParagraph(exp.description));
            }

            exp.achievements?.forEach((item) => {
                children.push(createBullet(item));
            });
        });
    }

    // Education
    if (resume.education?.length) {
        children.push(createSection("Education"));

        resume.education.forEach((edu) => {
            children.push(
                createParagraph(
                    `${edu.degree || ""} ${edu.fieldOfStudy || ""}`.trim(),
                    { bold: true }
                )
            );

            children.push(createParagraph(edu.institution));

            const duration = [
                formatDate(edu.startDate),
                formatDate(edu.endDate)
            ].filter(Boolean).join(" - ");

            if (duration) children.push(createParagraph(duration));
            if (edu.grade) children.push(createParagraph(`Grade: ${edu.grade}`));
            if (edu.description) children.push(createParagraph(edu.description));
        });
    }

    // Skills
    if (resume.skills?.length) {
        children.push(createSection("Skills"));

        resume.skills.forEach((skill) => {
            children.push(
                createParagraph(
                    `${skill.category || "Skills"}: ${(skill.items || []).join(", ")}`
                )
            );
        });
    }

    // Projects
    if (resume.projects?.length) {
        children.push(createSection("Projects"));

        resume.projects.forEach((project) => {
            children.push(
                createParagraph(project.name, { bold: true })
            );

            if (project.description) {
                children.push(createParagraph(project.description));
            }

            if (project.technologies?.length) {
                children.push(
                    createParagraph(`Technologies: ${project.technologies.join(", ")}`)
                );
            }

            if (project.githubLink) {
                children.push(createParagraph(`GitHub: ${project.githubLink}`));
            }

            if (project.liveLink) {
                children.push(createParagraph(`Live: ${project.liveLink}`));
            }
        });
    }

    // Certifications
    if (resume.certifications?.length) {
        children.push(createSection("Certifications"));

        resume.certifications.forEach((cert) => {
            children.push(
                createBullet(
                    `${cert.name || ""} - ${cert.organization || ""}`
                )
            );
        });
    }

    // Languages
    if (resume.languages?.length) {
        children.push(createSection("Languages"));
        children.push(createParagraph(resume.languages.join(", ")));
    }

    // Social links
    if (resume.socialLinks?.length) {
        children.push(createSection("Social Links"));

        resume.socialLinks.forEach((link) => {
            children.push(
                createParagraph(`${link.platform || "Link"}: ${link.url || ""}`)
            );
        });
    }

    // Custom sections
    if (resume.customSections?.length) {
        resume.customSections.forEach((section) => {
            children.push(createSection(section.title || "Additional Information"));

            if (section.content) {
                children.push(createParagraph(section.content));
            }
        });
    }

    const doc = new Document({
        sections: [
            {
                properties: {},
                children
            }
        ]
    });

    return await Packer.toBuffer(doc);
};

export default generateDOCX;