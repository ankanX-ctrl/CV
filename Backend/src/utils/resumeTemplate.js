
const escapeHtml = (value = "") => {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

const safeHref = (url = "") => {
    const trimmed = String(url ?? "").trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return escapeHtml(trimmed);
    return escapeHtml(`https://${trimmed}`);
};

const isSafeImageUrl = (url = "") => {
    const trimmed = String(url ?? "").trim();
    return /^https?:\/\//i.test(trimmed) || /^data:image\/(png|jpe?g|webp);base64,/i.test(trimmed);
};

// Timezone-safe date formatting for "YYYY", "YYYY-MM", "YYYY-MM-DD", or free text
const formatDate = (date) => {
    if (!date) return "";
    const str = String(date).trim();
    if (!str) return "";
    if (/^\d{4}$/.test(str)) return escapeHtml(str);

    const ym = str.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
    if (ym) {
        const year = Number(ym[1]);
        const month = Number(ym[2]);
        if (month >= 1 && month <= 12) {
            const months = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];
            return `${months[month - 1]} ${year}`;
        }
    }

    const parsedDate = new Date(str);
    if (Number.isNaN(parsedDate.getTime())) {
        return escapeHtml(str);
    }

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};

const formatDateRange = (startDate, endDate, currentlyWorking = false, sep = " — ") => {
    const start = formatDate(startDate);
    const end = currentlyWorking ? "Present" : formatDate(endDate);
    if (start && end) return `${start}${sep}${end}`;
    return start || end || "";
};

const normalizeLanguages = (languages = []) => {
    return (Array.isArray(languages) ? languages : [])
        .map((item) => (typeof item === "string" ? item : item?.name || "").trim())
        .filter(Boolean);
};

const cleanItems = (arr = []) => {
    return (Array.isArray(arr) ? arr : [])
        .map((v) => String(v ?? "").trim())
        .filter(Boolean);
};

const renderContactRow = (personalInfo = {}, socialLinks = [], sep = "·", className = "contact-row") => {
    const details = [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.website
    ]
        .map((v) => String(v ?? "").trim())
        .filter(Boolean);

    const validSocials = (Array.isArray(socialLinks) ? socialLinks : []).filter(
        (s) => s && (String(s.platform || "").trim() || String(s.url || "").trim())
    );

    const contactLine = details.length
        ? `<div class="${className}">${details
              .map((d) => `<span>${escapeHtml(d)}</span>`)
              .join(`<span class="sep">${escapeHtml(sep)}</span>`)}</div>`
        : "";

    const socialLine = validSocials.length
        ? `<div class="social-row">${validSocials
              .map((link) => {
                  const platform = String(link.platform || "").trim();
                  const rawUrl = String(link.url || "").trim();
                  const displayUrl = rawUrl.replace(/^https?:\/\/(www\.)?/i, "");
                  const label = `${platform ? `${escapeHtml(platform)}: ` : ""}${escapeHtml(displayUrl)}`;
                  if (rawUrl) {
                      return `<a href="${safeHref(rawUrl)}" class="social-link">${label}</a>`;
                  }
                  return `<span>${label}</span>`;
              })
              .join(`<span class="sep-wide"> </span>`)}</div>`
        : "";

    return `${contactLine}${socialLine}`;
};

const renderBullets = (items = []) => {
    const clean = cleanItems(items);
    if (!clean.length) return "";
    return `<ul class="bullets">${clean.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
};

const renderProfileImage = (personalInfo = {}, className = "profile-img") => {
    const src = personalInfo.profileImage;
    if (!isSafeImageUrl(src)) return "";
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(personalInfo.fullName || "Profile")}" class="${className}" onerror="this.style.display='none'" />`;
};

const TEMPLATE_CONFIGS = {
    modern: { accent: "#2563eb", name: "Modern" },
    professional: { accent: "#1e293b", name: "Professional" },
    minimal: { accent: "#3f3f46", name: "Minimal" },
    creative: { accent: "#7c3aed", name: "Creative" },
    executive: { accent: "#0f766e", name: "Executive" }
};

/* -------------------------------------------------------------------------- */
/*                               1. MODERN                                    */
/* -------------------------------------------------------------------------- */
const buildModern = (data, accent) => {
    const {
        personalInfo, summary, experience, education,
        skills, projects, certifications, socialLinks,
        languages, customSections
    } = data;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");
    const img = renderProfileImage(personalInfo, "profile-img");

    const expHTML = experience.map((exp) => {
        const range = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking);
        const sub = [exp.company, exp.location, exp.employmentType].filter(Boolean).map(escapeHtml).join(" · ");
        return `
            <div class="entry">
                <div class="entry-head">
                    <h3>${escapeHtml(exp.position || "Role Title")}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                ${sub ? `<p class="subtitle">${sub}</p>` : ""}
                ${exp.description ? `<p class="body-text pre">${escapeHtml(exp.description)}</p>` : ""}
                ${renderBullets(exp.achievements)}
            </div>`;
    }).join("");

    const projHTML = projects.map((proj) => {
        const range = formatDateRange(proj.startDate, proj.endDate);
        const techs = cleanItems(proj.technologies);
        return `
            <div class="entry">
                <div class="entry-head">
                    <h3>${escapeHtml(proj.name || "Project")}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                ${proj.description ? `<p class="body-text pre">${escapeHtml(proj.description)}</p>` : ""}
                ${techs.length ? `<div class="chip-row">${techs.map((t) => `<span class="chip-accent">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
                ${(proj.githubLink || proj.liveLink) ? `
                    <div class="proj-links">
                        ${proj.githubLink ? `<span>GitHub: ${escapeHtml(proj.githubLink)}</span>` : ""}
                        ${proj.liveLink ? `<span>Live: ${escapeHtml(proj.liveLink)}</span>` : ""}
                    </div>` : ""}
            </div>`;
    }).join("");

    const customHTML = customSections.map((sec) => `
        <section class="section entry">
            <h2>${escapeHtml(sec.title || "Additional Information")}</h2>
            <p class="body-text pre">${escapeHtml(sec.content || "")}</p>
        </section>`).join("");

    const eduHTML = education.map((edu) => {
        const range = formatDateRange(edu.startDate, edu.endDate);
        return `
            <div class="entry-sm">
                <h3 class="sm-title">${escapeHtml(edu.degree || "")}${edu.fieldOfStudy ? ` in ${escapeHtml(edu.fieldOfStudy)}` : ""}</h3>
                ${edu.institution ? `<p class="sm-sub">${escapeHtml(edu.institution)}</p>` : ""}
                ${range ? `<p class="sm-date">${range}</p>` : ""}
                ${edu.grade ? `<p class="sm-meta">Grade: ${escapeHtml(edu.grade)}</p>` : ""}
                ${edu.description ? `<p class="sm-desc">${escapeHtml(edu.description)}</p>` : ""}
            </div>`;
    }).join("");

    const skillsHTML = skills.map((g) => {
        const items = cleanItems(g.items);
        if (!items.length && !g.category) return "";
        return `
            <div class="skill-group">
                <p class="skill-cat">${escapeHtml(g.category || "Skills")}</p>
                <div class="chip-row">${items.map((i) => `<span class="chip-white">${escapeHtml(i)}</span>`).join("")}</div>
            </div>`;
    }).join("");

    const certHTML = certifications.map((c) => `
        <div class="entry-sm">
            <p class="sm-title">${escapeHtml(c.name || "")}</p>
            ${c.organization ? `<p class="sm-sub">${escapeHtml(c.organization)}</p>` : ""}
            ${c.issueDate ? `<p class="sm-date">${formatDate(c.issueDate)}</p>` : ""}
            ${c.credentialUrl ? `<p class="sm-link">${escapeHtml(c.credentialUrl)}</p>` : ""}
        </div>`).join("");

    const langHTML = languages.length
        ? `<ul class="lang-list">${languages.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
        : "";

    const css = `
        @page { size: A4; margin: 10mm 0 12mm 0; }
        @page :first { margin: 0 0 12mm 0; }
        * { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0; background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            color: #1e293b; font-size: 10.5px; line-height: 1.5;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
        }
        .header {
            padding: 13mm 12mm 7mm 12mm;
            border-bottom: 3px solid ${accent};
            display: flex; align-items: center; justify-content: space-between; gap: 18px;
            background: #ffffff;
        }
        .header-text { flex: 1; min-width: 0; }
        h1 { margin: 0; font-size: 27px; font-weight: 700; color: ${accent}; line-height: 1.15; letter-spacing: -0.02em; }
        .contact-row { margin-top: 7px; font-size: 9.8px; color: #475569; line-height: 1.5; overflow-wrap: anywhere; }
        .social-row { margin-top: 3px; font-size: 9.5px; color: #475569; overflow-wrap: anywhere; }
        .social-link { color: #475569; text-decoration: underline; text-decoration-color: rgba(71,85,105,0.35); margin-right: 9px; }
        .sep { margin: 0 6px; color: #94a3b8; }
        .profile-img { width: 68px; height: 68px; border-radius: 10px; object-fit: cover; border: 2px solid ${accent}40; flex-shrink: 0; }

        .layout-table {
            width: 100%; border-collapse: collapse; table-layout: fixed;
            border: 0; margin: 0; padding: 0;
        }
        .layout-table td { border: 0; outline: 0; vertical-align: top; }
        .main-col { width: 66.5%; padding: 8mm 8mm 4mm 12mm; background: #ffffff; }
        .side-col { width: 33.5%; padding: 8mm 9mm 4mm 7mm; background: #f8fafc; }

        .section { margin-bottom: 17px; }
        h2 {
            margin: 0 0 9px; padding-bottom: 4px;
            font-size: 9.8px; font-weight: 700; text-transform: uppercase;
            letter-spacing: 0.13em; color: ${accent};
            border-bottom: 1px solid #e2e8f0;
            break-after: avoid; page-break-after: avoid;
        }
        .entry { margin-bottom: 13px; break-inside: avoid; page-break-inside: avoid; }
        .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
        h3 { margin: 0; font-size: 11px; font-weight: 700; color: #0f172a; }
        .date { font-size: 9px; font-weight: 600; color: #64748b; white-space: nowrap; flex-shrink: 0; }
        .subtitle { margin: 2px 0 0; font-size: 9.8px; font-weight: 600; color: #475569; }
        .body-text { margin: 4px 0 0; font-size: 9.9px; color: #334155; line-height: 1.55; overflow-wrap: anywhere; }
        .pre { white-space: pre-line; }
        .bullets { margin: 4px 0 0; padding-left: 15px; color: #334155; font-size: 9.8px; line-height: 1.5; }
        .bullets li { margin-bottom: 2px; }

        .chip-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
        .chip-accent {
            display: inline-block; padding: 2px 6px; border-radius: 3px;
            background: ${accent}16; color: ${accent}; font-size: 8.5px; font-weight: 600;
        }
        .chip-white {
            display: inline-block; padding: 2px 6px; border-radius: 3px;
            background: #ffffff; border: 1px solid #e2e8f0; color: #334155; font-size: 8.6px;
        }
        .proj-links { margin-top: 4px; font-size: 8.8px; color: #64748b; display: flex; flex-wrap: wrap; gap: 10px; overflow-wrap: anywhere; }

        .entry-sm { margin-bottom: 10px; break-inside: avoid; page-break-inside: avoid; }
        .sm-title { margin: 0; font-size: 10px; font-weight: 700; color: #0f172a; line-height: 1.35; }
        .sm-sub { margin: 1px 0 0; font-size: 9.3px; font-weight: 500; color: #475569; }
        .sm-date { margin: 1px 0 0; font-size: 8.8px; color: #64748b; }
        .sm-meta { margin: 2px 0 0; font-size: 8.9px; font-weight: 600; color: #475569; }
        .sm-desc { margin: 2px 0 0; font-size: 8.9px; color: #475569; line-height: 1.45; }
        .sm-link { margin: 1px 0 0; font-size: 8.3px; color: #64748b; overflow-wrap: anywhere; }
        .skill-group { margin-bottom: 10px; break-inside: avoid; page-break-inside: avoid; }
        .skill-cat { margin: 0 0 4px; font-size: 9.3px; font-weight: 700; color: #1e293b; }
        .lang-list { margin: 0; padding: 0; list-style: none; font-size: 9.5px; color: #334155; }
        .lang-list li { margin-bottom: 3px; }
    `;

    const body = `
        <header class="header">
            <div class="header-text">
                <h1>${fullName}</h1>
                ${renderContactRow(personalInfo, socialLinks, "·")}
            </div>
            ${img}
        </header>
        <table class="layout-table">
            <tr>
                <td class="main-col">
                    ${summary ? `<section class="section"><h2>Professional Summary</h2><p class="body-text pre">${escapeHtml(summary)}</p></section>` : ""}
                    ${expHTML ? `<section class="section"><h2>Experience</h2>${expHTML}</section>` : ""}
                    ${projHTML ? `<section class="section"><h2>Projects</h2>${projHTML}</section>` : ""}
                    ${customHTML}
                </td>
                <td class="side-col">
                    ${eduHTML ? `<section class="section"><h2>Education</h2>${eduHTML}</section>` : ""}
                    ${skillsHTML ? `<section class="section"><h2>Skills</h2>${skillsHTML}</section>` : ""}
                    ${certHTML ? `<section class="section"><h2>Certifications</h2>${certHTML}</section>` : ""}
                    ${langHTML ? `<section class="section"><h2>Languages</h2>${langHTML}</section>` : ""}
                </td>
            </tr>
        </table>`;

    return { css, body };
};

/* -------------------------------------------------------------------------- */
/*                            2. PROFESSIONAL                                 */
/* -------------------------------------------------------------------------- */
const buildProfessional = (data, accent) => {
    const {
        personalInfo, summary, experience, education,
        skills, projects, certifications, socialLinks,
        languages, customSections
    } = data;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");
    const img = renderProfileImage(personalInfo, "profile-img");

    const expHTML = experience.map((exp) => {
        const range = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking, " - ");
        const meta = [exp.location, exp.employmentType].filter(Boolean).map(escapeHtml).join(" · ");
        return `
            <div class="entry">
                <div class="entry-head">
                    <h3>${escapeHtml(exp.position || "")}${exp.company ? ` — ${escapeHtml(exp.company)}` : ""}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                ${meta ? `<p class="meta-italic">${meta}</p>` : ""}
                ${exp.description ? `<p class="body-text pre">${escapeHtml(exp.description)}</p>` : ""}
                ${renderBullets(exp.achievements)}
            </div>`;
    }).join("");

    const eduHTML = education.map((edu) => {
        const range = formatDateRange(edu.startDate, edu.endDate, false, " - ");
        return `
            <div class="entry-sm">
                <div class="entry-head">
                    <h3>${escapeHtml(edu.degree || "")}${edu.fieldOfStudy ? `, ${escapeHtml(edu.fieldOfStudy)}` : ""}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                <p class="body-text">${escapeHtml(edu.institution || "")}${edu.grade ? ` · Grade: ${escapeHtml(edu.grade)}` : ""}</p>
                ${edu.description ? `<p class="sub-note">${escapeHtml(edu.description)}</p>` : ""}
            </div>`;
    }).join("");

    const skillsHTML = skills.map((g) => {
        const items = cleanItems(g.items);
        if (!items.length && !g.category) return "";
        return `<p class="skill-line"><strong>${escapeHtml(g.category || "Skills")}:</strong> ${escapeHtml(items.join(", "))}</p>`;
    }).join("");

    const projHTML = projects.map((proj) => {
        const techs = cleanItems(proj.technologies);
        const links = [
            proj.githubLink ? `GitHub: ${escapeHtml(proj.githubLink)}` : "",
            proj.liveLink ? `Live: ${escapeHtml(proj.liveLink)}` : ""
        ].filter(Boolean).join(" · ");
        return `
            <div class="entry-sm">
                <div class="entry-head">
                    <h3>${escapeHtml(proj.name || "")}</h3>
                    ${(proj.startDate || proj.endDate) ? `<span class="date">${formatDateRange(proj.startDate, proj.endDate, false, " - ")}</span>` : ""}
                </div>
                ${proj.description ? `<p class="body-text pre">${escapeHtml(proj.description)}</p>` : ""}
                ${techs.length ? `<p class="sub-note"><strong>Stack:</strong> ${escapeHtml(techs.join(", "))}</p>` : ""}
                ${links ? `<p class="links-line">${links}</p>` : ""}
            </div>`;
    }).join("");

    const certHTML = certifications.map((c) => `
        <p class="cert-line"><strong>${escapeHtml(c.name || "")}</strong>${c.organization ? ` — ${escapeHtml(c.organization)}` : ""}${c.issueDate ? ` (${formatDate(c.issueDate)})` : ""}</p>`).join("");

    const customHTML = customSections.map((sec) => `
        <section class="section entry">
            <h2>${escapeHtml(sec.title || "")}</h2>
            <p class="body-text pre">${escapeHtml(sec.content || "")}</p>
        </section>`).join("");

    const hasCertOrLang = certHTML || languages.length > 0;

    const css = `
        @page { size: A4; margin: 13mm 15mm; }
        * { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0; background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            color: #1e293b; font-size: 10.2px; line-height: 1.5;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
        }
        .header {
            text-align: center; padding-bottom: 12px; margin-bottom: 16px;
            border-bottom: 2px solid ${accent};
        }
        .profile-img {
            width: 58px; height: 58px; border-radius: 999px; object-fit: cover;
            border: 1px solid #cbd5e1; display: block; margin: 0 auto 8px;
        }
        h1 {
            margin: 0; font-size: 24px; font-weight: 700; text-transform: uppercase;
            letter-spacing: 0.03em; color: ${accent}; line-height: 1.15;
        }
        .contact-row { margin-top: 6px; font-size: 9.8px; color: #475569; text-align: center; overflow-wrap: anywhere; }
        .social-row { margin-top: 3px; font-size: 9.5px; color: #475569; text-align: center; overflow-wrap: anywhere; }
        .social-link { color: #475569; text-decoration: underline; text-decoration-color: rgba(71,85,105,0.35); margin: 0 6px; }
        .sep { margin: 0 6px; color: #94a3b8; }

        .section { margin-bottom: 15px; }
        h2 {
            margin: 0 0 8px; padding-bottom: 3px;
            font-size: 10.2px; font-weight: 700; text-transform: uppercase;
            letter-spacing: 0.11em; color: ${accent};
            border-bottom: 1px solid #cbd5e1;
            break-after: avoid; page-break-after: avoid;
        }
        .entry { margin-bottom: 11px; break-inside: avoid; page-break-inside: avoid; }
        .entry-sm { margin-bottom: 9px; break-inside: avoid; page-break-inside: avoid; }
        .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
        h3 { margin: 0; font-size: 10.8px; font-weight: 700; color: #0f172a; }
        .date { font-size: 9.3px; font-weight: 600; color: #475569; white-space: nowrap; flex-shrink: 0; }
        .meta-italic { margin: 1px 0 0; font-size: 9.3px; font-style: italic; color: #64748b; }
        .body-text { margin: 3px 0 0; font-size: 9.9px; color: #334155; line-height: 1.52; overflow-wrap: anywhere; }
        .pre { white-space: pre-line; }
        .bullets { margin: 3px 0 0; padding-left: 17px; color: #334155; font-size: 9.8px; line-height: 1.48; }
        .bullets li { margin-bottom: 2px; }
        .skill-line { margin: 0 0 4px; font-size: 9.9px; color: #334155; }
        .skill-line strong { color: #0f172a; }
        .sub-note { margin: 2px 0 0; font-size: 9.4px; color: #475569; }
        .links-line { margin: 2px 0 0; font-size: 8.9px; color: #64748b; overflow-wrap: anywhere; }
        .cert-line { margin: 0 0 4px; font-size: 9.6px; color: #334155; }
        .dual-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; break-inside: avoid; page-break-inside: avoid; }
    `;

    const body = `
        <header class="header">
            ${img}
            <h1>${fullName}</h1>
            ${renderContactRow(personalInfo, socialLinks, "|")}
        </header>
        ${summary ? `<section class="section"><h2>Executive Summary</h2><p class="body-text pre">${escapeHtml(summary)}</p></section>` : ""}
        ${expHTML ? `<section class="section"><h2>Professional Experience</h2>${expHTML}</section>` : ""}
        ${eduHTML ? `<section class="section"><h2>Education</h2>${eduHTML}</section>` : ""}
        ${skillsHTML ? `<section class="section"><h2>Core Competencies &amp; Skills</h2>${skillsHTML}</section>` : ""}
        ${projHTML ? `<section class="section"><h2>Selected Projects</h2>${projHTML}</section>` : ""}
        ${hasCertOrLang ? `
            <div class="dual-row">
                ${certHTML ? `<section class="section"><h2>Certifications</h2>${certHTML}</section>` : ""}
                ${languages.length ? `<section class="section"><h2>Languages</h2><p class="body-text">${escapeHtml(languages.join(" · "))}</p></section>` : ""}
            </div>` : ""}
        ${customHTML}`;

    return { css, body };
};

/* -------------------------------------------------------------------------- */
/*                               3. MINIMAL                                   */
/* -------------------------------------------------------------------------- */
const buildMinimal = (data, accent) => {
    const {
        personalInfo, summary, experience, education,
        skills, projects, certifications, socialLinks,
        languages, customSections
    } = data;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");
    const img = renderProfileImage(personalInfo, "profile-img");

    const row = (label, inner) => {
        if (!inner) return "";
        return `
            <table class="min-row">
                <tr>
                    <td class="min-label">${escapeHtml(label)}</td>
                    <td class="min-content">${inner}</td>
                </tr>
            </table>`;
    };

    const expHTML = experience.map((exp) => {
        const range = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking);
        const sub = [exp.company, exp.location].filter(Boolean).map(escapeHtml).join(", ");
        return `
            <div class="entry">
                <div class="entry-head">
                    <h3>${escapeHtml(exp.position || "")}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                ${sub ? `<p class="subtitle">${sub}</p>` : ""}
                ${exp.description ? `<p class="body-text pre">${escapeHtml(exp.description)}</p>` : ""}
                ${renderBullets(exp.achievements)}
            </div>`;
    }).join("");

    const eduHTML = education.map((edu) => {
        const range = formatDateRange(edu.startDate, edu.endDate);
        return `
            <div class="entry-sm">
                <div class="entry-head">
                    <h3>${escapeHtml(edu.degree || "")}${edu.fieldOfStudy ? ` — ${escapeHtml(edu.fieldOfStudy)}` : ""}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                <p class="subtitle">${escapeHtml(edu.institution || "")}${edu.grade ? ` · ${escapeHtml(edu.grade)}` : ""}</p>
            </div>`;
    }).join("");

    const skillsHTML = skills.map((g) => {
        const items = cleanItems(g.items);
        if (!items.length && !g.category) return "";
        return `<p class="skill-line"><strong>${escapeHtml(g.category || "Skills")}:</strong> ${escapeHtml(items.join(", "))}</p>`;
    }).join("");

    const projHTML = projects.map((proj) => {
        const techs = cleanItems(proj.technologies);
        return `
            <div class="entry-sm">
                <h3>${escapeHtml(proj.name || "")}</h3>
                ${proj.description ? `<p class="body-text pre">${escapeHtml(proj.description)}</p>` : ""}
                ${techs.length ? `<p class="subtitle">${escapeHtml(techs.join(" · "))}</p>` : ""}
                ${(proj.githubLink || proj.liveLink) ? `<p class="links-line">${[proj.githubLink, proj.liveLink].filter(Boolean).map(escapeHtml).join(" · ")}</p>` : ""}
            </div>`;
    }).join("");

    const certHTML = certifications.map((c) =>
        `<p class="cert-line"><strong>${escapeHtml(c.name || "")}</strong>${c.organization ? ` · ${escapeHtml(c.organization)}` : ""}${c.issueDate ? ` · ${formatDate(c.issueDate)}` : ""}</p>`
    ).join("");

    const customHTML = customSections.map((sec) =>
        row(sec.title || "Additional", `<p class="body-text pre">${escapeHtml(sec.content || "")}</p>`)
    ).join("");

    const css = `
        @page { size: A4; margin: 15mm 16mm; }
        * { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0; background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            color: #27272a; font-size: 10px; line-height: 1.55;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
        }
        .header {
            padding-bottom: 14px; margin-bottom: 18px;
            border-bottom: 1px solid #d4d4d8;
            display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
        }
        h1 { margin: 0; font-size: 26px; font-weight: 600; color: ${accent}; letter-spacing: -0.02em; line-height: 1.15; }
        .contact-row { margin-top: 6px; font-size: 9.5px; color: #71717a; overflow-wrap: anywhere; }
        .social-row { margin-top: 3px; font-size: 9.3px; color: #71717a; overflow-wrap: anywhere; }
        .social-link { color: #71717a; text-decoration: underline; text-decoration-color: rgba(113,113,122,0.35); margin-right: 9px; }
        .sep { margin: 0 5px; color: #a1a1aa; }
        .profile-img { width: 52px; height: 52px; border-radius: 6px; object-fit: cover; filter: grayscale(100%); opacity: 0.9; flex-shrink: 0; }

        .min-row { width: 100%; border-collapse: collapse; table-layout: fixed; border: 0; margin-bottom: 17px; }
        .min-row td { border: 0; outline: 0; vertical-align: top; padding: 0; }
        .min-label {
            width: 24%; padding-right: 12px; padding-top: 2px;
            font-size: 8.6px; font-weight: 700; text-transform: uppercase;
            letter-spacing: 0.15em; color: #a1a1aa;
        }
        .min-content { width: 76%; }
        .entry { margin-bottom: 12px; break-inside: avoid; page-break-inside: avoid; }
        .entry-sm { margin-bottom: 9px; break-inside: avoid; page-break-inside: avoid; }
        .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
        h3 { margin: 0; font-size: 10.7px; font-weight: 600; color: #18181b; }
        .date { font-size: 9px; color: #a1a1aa; white-space: nowrap; flex-shrink: 0; }
        .subtitle { margin: 1px 0 0; font-size: 9.4px; color: #71717a; }
        .body-text { margin: 3px 0 0; font-size: 9.8px; color: #3f3f46; line-height: 1.58; overflow-wrap: anywhere; }
        .pre { white-space: pre-line; }
        .bullets { margin: 3px 0 0; padding-left: 15px; color: #3f3f46; font-size: 9.5px; line-height: 1.5; }
        .bullets li { margin-bottom: 2px; }
        .skill-line { margin: 0 0 4px; font-size: 9.8px; color: #3f3f46; }
        .skill-line strong { color: #18181b; font-weight: 600; }
        .links-line { margin: 2px 0 0; font-size: 8.8px; color: #71717a; overflow-wrap: anywhere; }
        .cert-line { margin: 0 0 4px; font-size: 9.6px; color: #3f3f46; }
    `;

    const body = `
        <header class="header">
            <div>
                <h1>${fullName}</h1>
                ${renderContactRow(personalInfo, socialLinks, "/")}
            </div>
            ${img}
        </header>
        ${summary ? row("Summary", `<p class="body-text pre">${escapeHtml(summary)}</p>`) : ""}
        ${expHTML ? row("Experience", expHTML) : ""}
        ${eduHTML ? row("Education", eduHTML) : ""}
        ${skillsHTML ? row("Skills", skillsHTML) : ""}
        ${projHTML ? row("Projects", projHTML) : ""}
        ${certHTML ? row("Certifications", certHTML) : ""}
        ${languages.length ? row("Languages", `<p class="body-text">${escapeHtml(languages.join(" · "))}</p>`) : ""}
        ${customHTML}`;

    return { css, body };
};

/* -------------------------------------------------------------------------- */
/*                               4. CREATIVE                                  */
/* -------------------------------------------------------------------------- */
const buildCreative = (data, accent) => {
    const {
        personalInfo, summary, experience, education,
        skills, projects, certifications, socialLinks,
        languages, customSections
    } = data;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");
    const img = renderProfileImage(personalInfo, "profile-img");

    const expHTML = experience.map((exp) => {
        const range = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking);
        const sub = [exp.company, exp.location].filter(Boolean).map(escapeHtml).join(" · ");
        return `
            <div class="exp-item">
                <div class="entry-head">
                    <div>
                        <h3>${escapeHtml(exp.position || "")}</h3>
                        ${sub ? `<p class="exp-company">${sub}</p>` : ""}
                    </div>
                    ${range ? `<span class="date-pill">${range}</span>` : ""}
                </div>
                ${exp.description ? `<p class="body-text pre">${escapeHtml(exp.description)}</p>` : ""}
                ${renderBullets(exp.achievements)}
            </div>`;
    }).join("");

    const projHTML = projects.map((proj) => {
        const techs = cleanItems(proj.technologies);
        return `
            <div class="proj-card">
                <h3>${escapeHtml(proj.name || "")}</h3>
                ${proj.description ? `<p class="body-text pre">${escapeHtml(proj.description)}</p>` : ""}
                ${techs.length ? `<div class="chip-row">${techs.map((t) => `<span class="chip-soft">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
                ${(proj.githubLink || proj.liveLink) ? `
                    <p class="proj-links">
                        ${[proj.githubLink && `GitHub: ${escapeHtml(proj.githubLink)}`, proj.liveLink && `Live: ${escapeHtml(proj.liveLink)}`].filter(Boolean).join(" · ")}
                    </p>` : ""}
            </div>`;
    }).join("");

    const customHTML = customSections.map((sec) => `
        <section class="section entry">
            <h2>${escapeHtml(sec.title || "")}</h2>
            <p class="body-text pre">${escapeHtml(sec.content || "")}</p>
        </section>`).join("");

    const skillsHTML = skills.map((g) => {
        const items = cleanItems(g.items);
        if (!items.length && !g.category) return "";
        return `
            <div class="skill-group">
                <p class="skill-cat">${escapeHtml(g.category || "Skills")}</p>
                <div class="chip-row">${items.map((i) => `<span class="chip-outline">${escapeHtml(i)}</span>`).join("")}</div>
            </div>`;
    }).join("");

    const eduHTML = education.map((edu) => {
        const range = formatDateRange(edu.startDate, edu.endDate);
        return `
            <div class="entry-sm">
                <h3 class="sm-title">${escapeHtml(edu.degree || "")}${edu.fieldOfStudy ? ` · ${escapeHtml(edu.fieldOfStudy)}` : ""}</h3>
                ${edu.institution ? `<p class="sm-sub">${escapeHtml(edu.institution)}</p>` : ""}
                <p class="sm-date">${range}${edu.grade ? ` · ${escapeHtml(edu.grade)}` : ""}</p>
            </div>`;
    }).join("");

    const certHTML = certifications.map((c) => `
        <p class="cert-line"><strong>${escapeHtml(c.name || "")}</strong>${c.organization ? ` — ${escapeHtml(c.organization)}` : ""}</p>`).join("");

    const hasLowerGrid = projHTML || customHTML || skillsHTML || eduHTML || certHTML || languages.length > 0;

    const css = `
        @page { size: A4; margin: 10mm 0 12mm 0; }
        @page :first { margin: 0 0 12mm 0; }
        * { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0; background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            color: #1e293b; font-size: 10.2px; line-height: 1.5;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
        }
        .header {
            padding: 12mm 13mm 9mm;
            background: linear-gradient(125deg, ${accent} 0%, ${accent}dd 65%, #312e81 100%);
            color: #ffffff;
            display: flex; align-items: center; justify-content: space-between; gap: 20px;
        }
        .header-text { flex: 1; min-width: 0; }
        h1 { margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.02em; color: #ffffff; line-height: 1.15; }
        .contact-row { margin-top: 8px; font-size: 9.8px; color: rgba(255,255,255,0.92); overflow-wrap: anywhere; }
        .social-row { margin-top: 3px; font-size: 9.4px; color: rgba(255,255,255,0.9); overflow-wrap: anywhere; }
        .social-link { color: rgba(255,255,255,0.94); text-decoration: underline; text-decoration-color: rgba(255,255,255,0.45); margin-right: 10px; }
        .sep { margin: 0 6px; opacity: 0.55; }
        .profile-img { width: 72px; height: 72px; border-radius: 14px; object-fit: cover; border: 3px solid rgba(255,255,255,0.35); flex-shrink: 0; }

        .content { padding: 7mm 13mm 4mm; }
        .about-box {
            background: ${accent}0e; border-radius: 10px; padding: 11px 14px; margin-bottom: 18px;
            break-inside: avoid; page-break-inside: avoid;
        }
        .about-label { margin: 0 0 4px; font-size: 9.2px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: ${accent}; }
        .section { margin-bottom: 16px; }
        h2 {
            margin: 0 0 10px; padding-left: 8px;
            border-left: 3.5px solid ${accent};
            font-size: 10.5px; font-weight: 800; text-transform: uppercase;
            letter-spacing: 0.1em; color: ${accent};
            break-after: avoid; page-break-after: avoid;
        }
        .entry { break-inside: avoid; page-break-inside: avoid; }
        .exp-item {
            padding-left: 10px; border-left: 1px solid #e2e8f0; margin-bottom: 13px;
            break-inside: avoid; page-break-inside: avoid;
        }
        .entry-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
        h3 { margin: 0; font-size: 11px; font-weight: 700; color: #0f172a; }
        .exp-company { margin: 1px 0 0; font-size: 9.8px; font-weight: 600; color: ${accent}; }
        .date-pill {
            font-size: 8.6px; font-weight: 700; color: ${accent}; background: ${accent}14;
            padding: 2px 7px; border-radius: 999px; white-space: nowrap; flex-shrink: 0;
        }
        .body-text { margin: 4px 0 0; font-size: 9.8px; color: #334155; line-height: 1.52; overflow-wrap: anywhere; }
        .pre { white-space: pre-line; }
        .bullets { margin: 4px 0 0; padding-left: 16px; color: #334155; font-size: 9.6px; line-height: 1.48; }
        .bullets li { margin-bottom: 2px; }

        .lower-table { width: 100%; border-collapse: collapse; table-layout: fixed; border: 0; margin-top: 6px; }
        .lower-table td { border: 0; outline: 0; vertical-align: top; }
        .lower-left { width: 58%; padding-right: 14px; }
        .lower-right { width: 42%; padding-left: 6px; }

        .proj-card {
            border: 1px solid #e2e8f0; border-radius: 7px; padding: 9px 11px; margin-bottom: 9px;
            background: #ffffff; break-inside: avoid; page-break-inside: avoid;
        }
        .proj-links { margin: 4px 0 0; font-size: 8.6px; color: #64748b; overflow-wrap: anywhere; }
        .chip-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
        .chip-soft { display: inline-block; padding: 2px 6px; border-radius: 4px; background: ${accent}14; color: ${accent}; font-size: 8.5px; font-weight: 600; }
        .chip-outline { display: inline-block; padding: 2px 7px; border-radius: 999px; border: 1px solid ${accent}40; background: ${accent}0a; color: ${accent}; font-size: 8.5px; font-weight: 600; }

        .skill-group { margin-bottom: 9px; break-inside: avoid; page-break-inside: avoid; }
        .skill-cat { margin: 0 0 4px; font-size: 8.7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
        .entry-sm { margin-bottom: 8px; break-inside: avoid; page-break-inside: avoid; }
        .sm-title { margin: 0; font-size: 9.8px; font-weight: 700; color: #0f172a; }
        .sm-sub { margin: 1px 0 0; font-size: 9.2px; color: #475569; }
        .sm-date { margin: 1px 0 0; font-size: 8.6px; color: #64748b; }
        .cert-line { margin: 0 0 4px; font-size: 9.3px; color: #334155; }
    `;

    const body = `
        <header class="header">
            <div class="header-text">
                <h1>${fullName}</h1>
                ${renderContactRow(personalInfo, socialLinks, "·")}
            </div>
            ${img}
        </header>
        <div class="content">
            ${summary ? `<div class="about-box"><p class="about-label">About Me</p><p class="body-text pre">${escapeHtml(summary)}</p></div>` : ""}
            ${expHTML ? `<section class="section"><h2>Experience</h2>${expHTML}</section>` : ""}
            ${hasLowerGrid ? `
                <table class="lower-table">
                    <tr>
                        <td class="lower-left">
                            ${projHTML ? `<section class="section"><h2>Featured Projects</h2>${projHTML}</section>` : ""}
                            ${customHTML}
                        </td>
                        <td class="lower-right">
                            ${skillsHTML ? `<section class="section"><h2>Skills</h2>${skillsHTML}</section>` : ""}
                            ${eduHTML ? `<section class="section"><h2>Education</h2>${eduHTML}</section>` : ""}
                            ${certHTML ? `<section class="section"><h2>Certifications</h2>${certHTML}</section>` : ""}
                            ${languages.length ? `<section class="section"><h2>Languages</h2><p class="body-text">${escapeHtml(languages.join(" · "))}</p></section>` : ""}
                        </td>
                    </tr>
                </table>` : ""}
        </div>`;

    return { css, body };
};

/* -------------------------------------------------------------------------- */
/*                               5. EXECUTIVE                                 */
/* -------------------------------------------------------------------------- */
const buildExecutive = (data, accent) => {
    const {
        personalInfo, summary, experience, education,
        skills, projects, certifications, socialLinks,
        languages, customSections
    } = data;

    const fullName = escapeHtml(personalInfo.fullName || "Your Name");
    const img = renderProfileImage(personalInfo, "profile-img");

    const expHTML = experience.map((exp) => {
        const range = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking);
        const sub = [exp.company, exp.location, exp.employmentType].filter(Boolean).map(escapeHtml).join(" | ");
        return `
            <div class="entry">
                <div class="entry-head">
                    <h3>${escapeHtml(exp.position || "")}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                ${sub ? `<p class="exp-company">${sub}</p>` : ""}
                ${exp.description ? `<p class="body-text pre">${escapeHtml(exp.description)}</p>` : ""}
                ${renderBullets(exp.achievements)}
            </div>`;
    }).join("");

    const eduHTML = education.map((edu) => {
        const range = formatDateRange(edu.startDate, edu.endDate);
        return `
            <div class="entry-sm">
                <div class="entry-head">
                    <h3>${escapeHtml(edu.degree || "")}${edu.fieldOfStudy ? `, ${escapeHtml(edu.fieldOfStudy)}` : ""}</h3>
                    ${range ? `<span class="date">${range}</span>` : ""}
                </div>
                <p class="body-text">${escapeHtml(edu.institution || "")}${edu.grade ? ` — ${escapeHtml(edu.grade)}` : ""}</p>
            </div>`;
    }).join("");

    const skillsHTML = skills.map((g) => {
        const items = cleanItems(g.items);
        if (!items.length && !g.category) return "";
        return `<p class="skill-line"><strong>${escapeHtml(g.category || "Expertise")}:</strong> ${escapeHtml(items.join(", "))}</p>`;
    }).join("");

    const projHTML = projects.map((proj) => `
        <div class="entry-sm">
            <h3>${escapeHtml(proj.name || "")}</h3>
            ${proj.description ? `<p class="body-text pre">${escapeHtml(proj.description)}</p>` : ""}
            ${(proj.githubLink || proj.liveLink) ? `<p class="links-line">${[proj.githubLink && `GitHub: ${escapeHtml(proj.githubLink)}`, proj.liveLink && `Live: ${escapeHtml(proj.liveLink)}`].filter(Boolean).join(" • ")}</p>` : ""}
        </div>`).join("");

    const certHTML = certifications.map((c) => `
        <p class="cert-line"><strong>${escapeHtml(c.name || "")}</strong>${c.organization ? ` — ${escapeHtml(c.organization)}` : ""}</p>`).join("");

    const customHTML = customSections.map((sec) => `
        <section class="section entry">
            <h2>${escapeHtml(sec.title || "")}</h2>
            <p class="body-text pre">${escapeHtml(sec.content || "")}</p>
        </section>`).join("");

    const css = `
        @page { size: A4; margin: 14mm 15mm; }
        * { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0; background: #ffffff;
            font-family: Georgia, "Times New Roman", serif;
            color: #1e293b; font-size: 10.3px; line-height: 1.56;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
        }
        .header {
            padding-bottom: 13px; margin-bottom: 16px;
            border-bottom: 2px solid ${accent};
            display: flex; align-items: center; justify-content: space-between; gap: 18px;
        }
        .header-text { flex: 1; min-width: 0; }
        h1 { margin: 0; font-size: 27px; font-weight: 700; color: ${accent}; letter-spacing: 0.04em; line-height: 1.15; }
        .contact-row { margin-top: 6px; font-family: Arial, Helvetica, sans-serif; font-size: 9.4px; color: #475569; letter-spacing: 0.02em; overflow-wrap: anywhere; }
        .social-row { margin-top: 3px; font-family: Arial, Helvetica, sans-serif; font-size: 9.2px; color: #475569; overflow-wrap: anywhere; }
        .social-link { color: #475569; text-decoration: underline; text-decoration-color: rgba(71,85,105,0.35); margin-right: 9px; }
        .sep { margin: 0 6px; color: #94a3b8; }
        .profile-img { width: 64px; height: 64px; border-radius: 6px; object-fit: cover; border: 2px solid ${accent}66; flex-shrink: 0; }

        .section { margin-bottom: 16px; }
        h2 {
            margin: 0 0 8px; padding-bottom: 3px;
            font-size: 10.5px; font-weight: 700; text-transform: uppercase;
            letter-spacing: 0.14em; color: ${accent};
            border-bottom: 1px solid ${accent}66;
            break-after: avoid; page-break-after: avoid;
        }
        .italic-summary { font-style: italic; }
        .entry { margin-bottom: 12px; break-inside: avoid; page-break-inside: avoid; }
        .entry-sm { margin-bottom: 9px; break-inside: avoid; page-break-inside: avoid; }
        .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
        h3 { margin: 0; font-size: 11px; font-weight: 700; color: #0f172a; }
        .date { font-family: Arial, Helvetica, sans-serif; font-size: 8.8px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; white-space: nowrap; flex-shrink: 0; }
        .exp-company { margin: 2px 0 0; font-size: 9.8px; font-weight: 700; color: ${accent}; }
        .body-text { margin: 3px 0 0; font-size: 9.9px; color: #334155; line-height: 1.58; overflow-wrap: anywhere; }
        .pre { white-space: pre-line; }
        .bullets { margin: 4px 0 0; padding-left: 17px; color: #334155; font-size: 9.8px; line-height: 1.52; }
        .bullets li { margin-bottom: 2px; }
        .skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; }
        .skill-line { margin: 0; font-size: 9.8px; color: #334155; }
        .skill-line strong { color: #0f172a; }
        .dual-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; break-inside: avoid; page-break-inside: avoid; }
        .cert-line { margin: 0 0 4px; font-size: 9.6px; color: #334155; }
        .links-line { margin: 2px 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 8.7px; color: #64748b; overflow-wrap: anywhere; }
    `;

    const body = `
        <header class="header">
            <div class="header-text">
                <h1>${fullName}</h1>
                ${renderContactRow(personalInfo, socialLinks, "•")}
            </div>
            ${img}
        </header>
        ${summary ? `<section class="section"><h2>Executive Profile</h2><p class="body-text pre italic-summary">${escapeHtml(summary)}</p></section>` : ""}
        ${expHTML ? `<section class="section"><h2>Leadership &amp; Experience</h2>${expHTML}</section>` : ""}
        ${eduHTML ? `<section class="section"><h2>Academic Credentials</h2>${eduHTML}</section>` : ""}
        ${skillsHTML ? `<section class="section"><h2>Strategic Expertise</h2><div class="skills-grid">${skillsHTML}</div></section>` : ""}
        ${projHTML ? `<section class="section"><h2>Key Initiatives &amp; Projects</h2>${projHTML}</section>` : ""}
        ${(certHTML || languages.length) ? `
            <div class="dual-row">
                ${certHTML ? `<section class="section"><h2>Certifications</h2>${certHTML}</section>` : ""}
                ${languages.length ? `<section class="section"><h2>Languages</h2><p class="body-text">${escapeHtml(languages.join(" • "))}</p></section>` : ""}
            </div>` : ""}
        ${customHTML}`;

    return { css, body };
};

const renderResumeHTML = (resume = {}) => {
    const rawId = String(resume.templateId || "modern").trim().toLowerCase();
    const templateId = TEMPLATE_CONFIGS[rawId] ? rawId : "modern";
    const accent = TEMPLATE_CONFIGS[templateId].accent;

    const data = {
        personalInfo: resume.personalInfo || {},
        summary: String(resume.summary || "").trim(),
        education: Array.isArray(resume.education) ? resume.education : [],
        experience: Array.isArray(resume.experience) ? resume.experience : [],
        skills: Array.isArray(resume.skills) ? resume.skills : [],
        projects: Array.isArray(resume.projects) ? resume.projects : [],
        certifications: Array.isArray(resume.certifications) ? resume.certifications : [],
        socialLinks: Array.isArray(resume.socialLinks) ? resume.socialLinks : [],
        languages: normalizeLanguages(resume.languages),
        customSections: Array.isArray(resume.customSections) ? resume.customSections : []
    };

    let output;
    switch (templateId) {
        case "professional":
            output = buildProfessional(data, accent);
            break;
        case "minimal":
            output = buildMinimal(data, accent);
            break;
        case "creative":
            output = buildCreative(data, accent);
            break;
        case "executive":
            output = buildExecutive(data, accent);
            break;
        case "modern":
        default:
            output = buildModern(data, accent);
            break;
    }

    const fullName = escapeHtml(data.personalInfo.fullName || "Your Name");

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${fullName} - Resume (${TEMPLATE_CONFIGS[templateId].name})</title>
    <style>
        ${output.css}
    </style>
</head>
<body>
    <main class="resume template-${templateId}">
        ${output.body}
    </main>
</body>
</html>`;
};

export default renderResumeHTML;
