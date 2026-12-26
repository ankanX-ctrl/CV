
const escapeHtml = (value = "") => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return escapeHtml(date);
    }

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric"
    });
};

const renderList = (items = []) => {
    if (!items.length) return "";

    return `
        <ul>
            ${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
    `;
};

const renderResumeHTML = (resume) => {
    const {
        personalInfo = {},
        summary = "",
        education = [],
        experience = [],
        skills = [],
        projects = [],
        certifications = [],
        socialLinks = [],
        languages = [],
        customSections = [],
        templateId = "modern"
    } = resume;

    const themes = {
        modern: {
            accent: "#2563eb",
            layout: "modern"
        },
        professional: {
            accent: "#1e293b",
            layout: "professional"
        },
        minimal: {
            accent: "#444444",
            layout: "minimal"
        },
        creative: {
            accent: "#9333ea",
            layout: "creative"
        },
        executive: {
            accent: "#0f766e",
            layout: "executive"
        }
    };

    const theme = themes[templateId] || themes.modern;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");

    const contactDetails = [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.website
    ].filter(Boolean);

    const experienceHTML = experience.map(item => `
        <div class="entry">
            <h3>${escapeHtml(item.position || "")}</h3>
            <p class="subtitle">
                ${escapeHtml(item.company || "")}
                ${item.location ? ` | ${escapeHtml(item.location)}` : ""}
            </p>
            <p class="date">
                ${formatDate(item.startDate)} -
                ${item.currentlyWorking ? "Present" : formatDate(item.endDate)}
            </p>
            <p>${escapeHtml(item.description || "")}</p>
            ${renderList(item.achievements || [])}
        </div>
    `).join("");

    const educationHTML = education.map(item => `
        <div class="entry">
            <h3>${escapeHtml(item.degree || "")}
                ${item.fieldOfStudy ? ` - ${escapeHtml(item.fieldOfStudy)}` : ""}
            </h3>
            <p class="subtitle">${escapeHtml(item.institution || "")}</p>
            <p class="date">
                ${formatDate(item.startDate)} -
                ${formatDate(item.endDate)}
            </p>
            ${item.grade ? `<p>Grade: ${escapeHtml(item.grade)}</p>` : ""}
            <p>${escapeHtml(item.description || "")}</p>
        </div>
    `).join("");

    const skillsHTML = skills.map(item => `
        <div class="skill-group">
            <strong>${escapeHtml(item.category || "Skills")}:</strong>
            ${escapeHtml((item.items || []).join(", "))}
        </div>
    `).join("");

    const projectsHTML = projects.map(item => `
        <div class="entry">
            <h3>${escapeHtml(item.name || "")}</h3>
            <p>${escapeHtml(item.description || "")}</p>
            <p><strong>Technologies:</strong>
                ${escapeHtml((item.technologies || []).join(", "))}
            </p>
            ${item.githubLink ? `<p>GitHub: ${escapeHtml(item.githubLink)}</p>` : ""}
            ${item.liveLink ? `<p>Live: ${escapeHtml(item.liveLink)}</p>` : ""}
        </div>
    `).join("");

    const certificationsHTML = certifications.map(item => `
        <div class="entry">
            <h3>${escapeHtml(item.name || "")}</h3>
            <p>${escapeHtml(item.organization || "")}</p>
            <p class="date">${formatDate(item.issueDate)}</p>
        </div>
    `).join("");

    const socialHTML = socialLinks.map(item => `
        <span>${escapeHtml(item.platform)}: ${escapeHtml(item.url)}</span>
    `).join(" | ");

    const languagesHTML = languages.map(item =>
        `<span>${escapeHtml(typeof item === "string" ? item : item.name || "")}</span>`
    ).join(" | ");

    const customHTML = customSections.map(item => `
        <section>
            <h2>${escapeHtml(item.title || "")}</h2>
            <p>${escapeHtml(item.content || "")}</p>
        </section>
    `).join("");

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>${fullName} - Resume</title>

        <style>
            * {
                box-sizing: border-box;
            }

            body {
                font-family: Arial, Helvetica, sans-serif;
                color: #333;
                margin: 0;
                padding: 35px;
                line-height: 1.5;
                font-size: 11px;
            }

            .resume {
                max-width: 800px;
                margin: auto;
            }

            header {
                border-bottom: 2px solid ${theme.accent};
                padding-bottom: 15px;
                margin-bottom: 20px;
            }

            h1 {
                font-size: 28px;
                color: ${theme.accent};
                margin: 0 0 8px;
            }

            h2 {
                color: ${theme.accent};
                font-size: 15px;
                text-transform: uppercase;
                border-bottom: 1px solid #ddd;
                padding-bottom: 5px;
                margin-top: 20px;
            }

            h3 {
                font-size: 12px;
                margin-bottom: 3px;
            }

            p {
                margin: 4px 0;
            }

            .contact, .subtitle, .date {
                color: #666;
            }

            .date {
                font-size: 10px;
            }

        
            .entry {
                margin-bottom: 14px;
                break-inside: avoid;
            }

            ul {
                padding-left: 18px;
                margin: 5px 0;
            }

            li {
                margin-bottom: 3px;
            }

            .skill-group {
                margin-bottom: 7px;
            }

            .social {
                margin-top: 10px;
                overflow-wrap: anywhere;
            }

            ${theme.layout === "minimal" ? `
                body { padding: 45px; }
                h2 { border-bottom: none; }
                header { border-bottom: 1px solid #aaa; }
            ` : ""}

            ${theme.layout === "creative" ? `
                header { background: #f5f0ff; padding: 20px; }
                h2 { border-left: 4px solid ${theme.accent}; padding-left: 8px; }
            ` : ""}

            ${theme.layout === "executive" ? `
                body { font-family: Georgia, serif; }
                h1 { letter-spacing: 1px; }
            ` : ""}

            @media print {
                body { padding: 0; }
                section { break-inside: auto; }
            }
        </style>
    </head>

    <body>
        <main class="resume">
            <header>
                <h1>${fullName}</h1>

                <div class="contact">
                    ${contactDetails.map(escapeHtml).join(" | ")}
                </div>

                ${socialHTML ? `<div class="social">${socialHTML}</div>` : ""}
            </header>

            ${summary ? `
                <section>
                    <h2>Professional Summary</h2>
                    <p>${escapeHtml(summary)}</p>
                </section>
            ` : ""}

            ${experienceHTML ? `
                <section>
                    <h2>Experience</h2>
                    ${experienceHTML}
                </section>
            ` : ""}

            ${educationHTML ? `
                <section>
                    <h2>Education</h2>
                    ${educationHTML}
                </section>
            ` : ""}

            ${skillsHTML ? `
                <section>
                    <h2>Skills</h2>
                    ${skillsHTML}
                </section>
            ` : ""}

            ${projectsHTML ? `
                <section>
                    <h2>Projects</h2>
                    ${projectsHTML}
                </section>
            ` : ""}

            ${certificationsHTML ? `
                <section>
                    <h2>Certifications</h2>
                    ${certificationsHTML}
                </section>
            ` : ""}

            ${languagesHTML ? `
                <section>
                    <h2>Languages</h2>
                    ${languagesHTML}
                </section>
            ` : ""}

            ${customHTML}
        </main>
    </body>
    </html>
    `;
};

export default renderResumeHTML;
