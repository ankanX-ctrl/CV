import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    ImageRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    BorderStyle,
    ShadingType,
    AlignmentType,
    LevelFormat,
    TabStopType,
    TabStopPosition,
    TableLayoutType,
    VerticalAlignTable
} from "docx";
import { fileTypeFromBuffer } from "file-type";
import { lookup as dnsLookup } from "node:dns";
import https from "node:https";
import ipaddr from "ipaddr.js";

/* -------------------------------------------------------------------------- */
/*                               SHARED HELPERS                               */
/* -------------------------------------------------------------------------- */

const NONE_BORDER = { style: BorderStyle.NONE, size: 0, color: "auto" };

const NO_TABLE_BORDERS = {
    top: NONE_BORDER,
    bottom: NONE_BORDER,
    left: NONE_BORDER,
    right: NONE_BORDER,
    insideHorizontal: NONE_BORDER,
    insideVertical: NONE_BORDER
};

const NO_CELL_BORDERS = {
    top: NONE_BORDER,
    bottom: NONE_BORDER,
    left: NONE_BORDER,
    right: NONE_BORDER
};

// Bring the hand-built DOCX text scale in line with the HTML/PDF templates.
const toWordFontSize = (size) => Math.round(size * 0.8);

const TEMPLATE_ACCENTS = {
    modern: "2563EB",
    professional: "1E293B",
    minimal: "3F3F46",
    creative: "7C3AED",
    executive: "0F766E"
};

const LIGHT_SOFT = {
    modern: "EFF6FF",
    creative: "F5F3FF",
    executive: "F0FDFA"
};

const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

const isPublicAddress = (address) => {
    try {
        return ipaddr.process(address).range() === "unicast";
    } catch {
        return false;
    }
};

const publicAddressLookup = (hostname, options, callback) => {
    const family = typeof options === "number" ? options : options?.family || 0;
    dnsLookup(hostname, { all: true, family, verbatim: true }, (error, addresses) => {
        if (error) return callback(error);
        if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
            return callback(new Error("Profile image host resolves to a non-public address"));
        }
        if (typeof options === "object" && options.all) {
            return callback(null, addresses);
        }

        const [{ address, family }] = addresses;
        return callback(null, address, family);
    });
};

const fetchProfileImage = async (imageUrl) => {
    const hostname = imageUrl.hostname.replace(/^\[|\]$/g, "");
    if (ipaddr.isValid(hostname) && !isPublicAddress(hostname)) {
        throw new Error("Profile image URL must use a public HTTPS host");
    }

    const agent = new https.Agent({ lookup: publicAddressLookup });
    try {
        return await new Promise((resolve, reject) => {
            let timeout;
            const request = https.get(
                imageUrl,
                { agent, headers: { accept: "image/*" } },
                (response) => {
                    const status = response.statusCode || 0;
                    if (status < 200 || status >= 300) {
                        response.destroy();
                        clearTimeout(timeout);
                        reject(new Error(`Failed to fetch profile image (HTTP ${status})`));
                        return;
                    }

                    const contentLength = Number(response.headers["content-length"]);
                    if (Number.isFinite(contentLength) && contentLength > MAX_PROFILE_IMAGE_BYTES) {
                        response.destroy();
                        clearTimeout(timeout);
                        reject(new Error("Profile image exceeds the 5MB DOCX limit"));
                        return;
                    }

                    const chunks = [];
                    let totalBytes = 0;
                    response.on("data", (chunk) => {
                        totalBytes += chunk.length;
                        if (totalBytes > MAX_PROFILE_IMAGE_BYTES) {
                            response.destroy();
                            request.destroy(new Error("Profile image exceeds the 5MB DOCX limit"));
                            return;
                        }
                        chunks.push(Buffer.from(chunk));
                    });
                    response.on("end", () => {
                        clearTimeout(timeout);
                        resolve(Buffer.concat(chunks, totalBytes));
                    });
                    response.on("error", (error) => {
                        clearTimeout(timeout);
                        reject(error);
                    });
                    response.on("aborted", () => {
                        clearTimeout(timeout);
                        reject(new Error("Profile image download was interrupted"));
                    });
                }
            );

            timeout = setTimeout(
                () => request.destroy(new Error("Timed out fetching profile image")),
                10000
            );
            request.on("error", (error) => {
                clearTimeout(timeout);
                reject(error);
            });
        });
    } finally {
        agent.destroy();
    }
};

const loadProfileImage = async (src, size) => {
    const source = String(src || "").trim();
    if (!source) return null;

    let imageBuffer;
    const dataUri = source.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/i);

    if (dataUri) {
        if (dataUri[2].length > Math.ceil(MAX_PROFILE_IMAGE_BYTES / 3) * 4) {
            throw new Error("Profile image exceeds the 5MB DOCX limit");
        }
        imageBuffer = Buffer.from(dataUri[2], "base64");
    } else {
        let imageUrl;
        try {
            imageUrl = new URL(source);
        } catch {
            throw new Error("Profile image must be a valid HTTPS URL or PNG/JPEG data URI");
        }
        if (
            imageUrl.protocol !== "https:" ||
            imageUrl.port ||
            imageUrl.username ||
            imageUrl.password
        ) {
            throw new Error("Profile image URL must use HTTPS without credentials or a custom port");
        }

        const cloudinaryPath = imageUrl.hostname === "res.cloudinary.com"
            ? imageUrl.pathname.match(/^\/([^/]+)\/image\/upload\/(.*)$/)
            : null;
        if (cloudinaryPath) {
            imageUrl.pathname = `/${cloudinaryPath[1]}/image/upload/c_fill,w_${size},h_${size},g_auto,f_jpg/${cloudinaryPath[2]}`;
        }
        imageUrl.hash = "";
        imageBuffer = await fetchProfileImage(imageUrl);
    }

    if (!imageBuffer.length || imageBuffer.length > MAX_PROFILE_IMAGE_BYTES) {
        throw new Error("Profile image is empty or exceeds the 5MB DOCX limit");
    }

    const imageType = await fileTypeFromBuffer(imageBuffer);
    if (!imageType || !["jpg", "png"].includes(imageType.ext)) {
        throw new Error("DOCX profile images must be PNG or JPEG");
    }

    return { data: imageBuffer, type: imageType.ext };
};

const profileImageParagraph = (image, size, alignment = AlignmentType.RIGHT) =>
    new Paragraph({
        alignment,
        spacing: { before: 0, after: 0 },
        children: [
            new ImageRun({
                type: image.type,
                data: image.data,
                transformation: { width: size, height: size }
            })
        ]
    });

const createProfileHeaderTable = (children, image, imageSize, contentWidth, imageColumnWidth) => {
    const textColumnWidth = contentWidth - imageColumnWidth;
    const textColumnPct = Math.round((textColumnWidth / contentWidth) * 100);
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        columnWidths: [textColumnWidth, imageColumnWidth],
        borders: NO_TABLE_BORDERS,
        rows: [
            new TableRow({
                cantSplit: true,
                children: [
                    borderlessCell(children, {
                        widthPct: textColumnPct,
                        margins: { top: 0, bottom: 0, left: 0, right: 120 }
                    }),
                    borderlessCell(
                        [profileImageParagraph(image, imageSize)],
                        {
                            widthPct: 100 - textColumnPct,
                            margins: { top: 0, bottom: 0, left: 0, right: 0 },
                            verticalAlign: VerticalAlignTable.CENTER
                        }
                    )
                ]
            })
        ]
    });
};

const formatDate = (date) => {
    if (!date) return "";
    const str = String(date).trim();
    if (!str) return "";
    if (/^\d{4}$/.test(str)) return str;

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

    const parsed = new Date(str);
    if (Number.isNaN(parsed.getTime())) return str;

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};

const formatRange = (startDate, endDate, currentlyWorking = false, sep = " — ") => {
    const start = formatDate(startDate);
    const end = currentlyWorking ? "Present" : formatDate(endDate);
    if (start && end) return `${start}${sep}${end}`;
    return start || end || "";
};

const cleanList = (arr = []) =>
    (Array.isArray(arr) ? arr : []).map((v) => String(v ?? "").trim()).filter(Boolean);

const normalizeData = (resume = {}) => ({
    personal: resume.personalInfo || {},
    summary: String(resume.summary || "").trim(),
    education: Array.isArray(resume.education) ? resume.education : [],
    experience: Array.isArray(resume.experience) ? resume.experience : [],
    skills: Array.isArray(resume.skills) ? resume.skills : [],
    projects: Array.isArray(resume.projects) ? resume.projects : [],
    certifications: Array.isArray(resume.certifications) ? resume.certifications : [],
    socialLinks: (Array.isArray(resume.socialLinks) ? resume.socialLinks : []).filter(
        (s) => s && (s.platform || s.url)
    ),
    languages: (Array.isArray(resume.languages) ? resume.languages : [])
        .map((l) => (typeof l === "string" ? l : l?.name || "").trim())
        .filter(Boolean),
    customSections: Array.isArray(resume.customSections) ? resume.customSections : []
});

const contactString = (personal, sep = " · ") =>
    [personal.email, personal.phone, personal.location, personal.website]
        .map((v) => String(v ?? "").trim())
        .filter(Boolean)
        .join(sep);

const socialString = (socialLinks, sep = "  |  ") =>
    socialLinks
        .map((l) => {
            const url = String(l.url || "").replace(/^https?:\/\/(www\.)?/i, "");
            return l.platform ? `${l.platform}: ${url}` : url;
        })
        .filter(Boolean)
        .join(sep);

const textPara = (text, { font = "Arial", size = 19, color = "334155", bold = false, italics = false, after = 75, before = 0, align = AlignmentType.LEFT, line = 260, keepNext = false } = {}) =>
    new Paragraph({
        alignment: align,
        keepNext,
        spacing: { before, after, line },
        children: [
            new TextRun({
                text: String(text ?? ""),
                font,
                size: toWordFontSize(size),
                color,
                bold,
                italics
            })
        ]
    });

const titleDateRow = (title, dateRange, { font = "Arial", size = 21, color = "0F172A", dateColor = "64748B", dateSize = 18, dateBold = false, tabPos = TabStopPosition.MAX, before = 95, after = 30, upperDate = false } = {}) =>
    new Paragraph({
        keepNext: true,
        spacing: { before, after },
        tabStops: [{ type: TabStopType.RIGHT, position: tabPos }],
        children: [
            new TextRun({ text: String(title || ""), bold: true, font, size: toWordFontSize(size), color }),
            ...(dateRange
                ? [
                      new TextRun({ text: "\t", font, size: toWordFontSize(dateSize) }),
                      new TextRun({
                          text: upperDate ? String(dateRange).toUpperCase() : String(dateRange),
                          font: font === "Georgia" ? "Arial" : font,
                          size: toWordFontSize(dateSize),
                          bold: dateBold,
                          color: dateColor
                      })
                  ]
                : [])
        ]
    });

const bulletItem = (text, { font = "Arial", size = 19, color = "334155" } = {}) =>
    new Paragraph({
        numbering: { reference: "resume-bullets", level: 0 },
        spacing: { after: 45, line: 245 },
        children: [
            new TextRun({ text: String(text ?? ""), font, size: toWordFontSize(size), color })
        ]
    });

const headingWithBottomBorder = (title, { font = "Arial", color = "1E293B", borderColor = "CBD5E1", size = 20, before = 210, after = 100, letterSpacing = 22 } = {}) =>
    new Paragraph({
        keepNext: true,
        spacing: { before, after },
        border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: borderColor, space: 4 }
        },
        children: [
            new TextRun({
                text: String(title).toUpperCase(),
                bold: true,
                font,
                size: toWordFontSize(size),
                color,
                characterSpacing: letterSpacing
            })
        ]
    });

const headingWithLeftBar = (title, { accent = "7C3AED", font = "Arial", size = 21, before = 200, after = 100 } = {}) =>
    new Paragraph({
        keepNext: true,
        spacing: { before, after },
        indent: { left: 80 },
        border: {
            left: { style: BorderStyle.SINGLE, size: 22, color: accent, space: 8 }
        },
        children: [
            new TextRun({
                text: String(title).toUpperCase(),
                bold: true,
                font,
                size: toWordFontSize(size),
                color: accent,
                characterSpacing: 18
            })
        ]
    });

const borderlessCell = (children, { widthPct, fill, margins, verticalAlign } = {}) =>
    new TableCell({
        width: { size: widthPct, type: WidthType.PERCENTAGE },
        borders: NO_CELL_BORDERS,
        shading: fill ? { type: ShadingType.CLEAR, fill, color: "auto" } : undefined,
        margins: margins || { top: 100, bottom: 100, left: 140, right: 140 },
        verticalAlign,
        children: children.length ? children : [new Paragraph({ children: [new TextRun("")] })]
    });

const buildDocWrapper = (sections, defaultFont = "Arial", defaultColor = "1E293B") =>
    new Document({
        numbering: {
            config: [
                {
                    reference: "resume-bullets",
                    levels: [
                        {
                            level: 0,
                            format: LevelFormat.BULLET,
                            text: "•",
                            alignment: AlignmentType.LEFT,
                            style: {
                                paragraph: {
                                    indent: { left: 320, hanging: 160 }
                                }
                            }
                        }
                    ]
                }
            ]
        },
        styles: {
            default: {
                document: {
                    run: { font: defaultFont, size: 15, color: defaultColor },
                    paragraph: { spacing: { after: 60 } }
                }
            }
        },
        sections
    });

const pageSizeA4 = (margins) => ({
    size: { width: 11906, height: 16838 }, // Exact A4 in twips
    margin: margins
});

/* -------------------------------------------------------------------------- */
/*                           1. MODERN (TWO-COLUMN)                           */
/* -------------------------------------------------------------------------- */
const buildModernDocx = (data, accent, profileImage) => {
    const { personal, summary, experience, education, skills, projects, certifications, socialLinks, languages, customSections } = data;
    const font = "Arial";
    // Right tab inside main column (~66% of usable width ~10606 twips => ~6800)
    const mainTab = 6700;

    const headerContent = [
        new Paragraph({
            spacing: { before: 0, after: 80 },
            children: [
                new TextRun({ text: personal.fullName || "Your Name", bold: true, font, size: 42, color: accent })
            ]
        })
    ];
    const contact = contactString(personal, " · ");
    if (contact) headerContent.push(textPara(contact, { font, size: 18, color: "475569", after: 35 }));
    const socials = socialString(socialLinks, "  ·  ");
    if (socials) headerContent.push(textPara(socials, { font, size: 17, color: "475569", after: 55 }));
    const headerBorder = new Paragraph({
        spacing: { after: 120 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: accent, space: 1 } },
        children: [new TextRun({ text: "", size: 4 })]
    });
    const header = profileImage
        ? [createProfileHeaderTable(headerContent, profileImage, 80, 10606, 1300), headerBorder]
        : [...headerContent, headerBorder];

    const main = [];
    if (summary) {
        main.push(headingWithBottomBorder("Professional Summary", { font, color: accent, borderColor: "E2E8F0", size: 19, before: 80 }));
        main.push(textPara(summary, { font, size: 19, color: "334155", after: 110 }));
    }
    if (experience.length) {
        main.push(headingWithBottomBorder("Experience", { font, color: accent, borderColor: "E2E8F0", size: 19 }));
        experience.forEach((exp) => {
            const range = formatRange(exp.startDate, exp.endDate, exp.currentlyWorking);
            main.push(titleDateRow(exp.position || "Role Title", range, { font, size: 20, dateSize: 17, tabPos: mainTab }));
            const sub = [exp.company, exp.location, exp.employmentType].filter(Boolean).join(" · ");
            if (sub) main.push(textPara(sub, { font, size: 18, color: "475569", bold: true, after: 40 }));
            if (exp.description) main.push(textPara(exp.description, { font, size: 18, color: "334155", after: 45 }));
            cleanList(exp.achievements).forEach((a) => main.push(bulletItem(a, { font, size: 18 })));
        });
    }
    if (projects.length) {
        main.push(headingWithBottomBorder("Projects", { font, color: accent, borderColor: "E2E8F0", size: 19 }));
        projects.forEach((proj) => {
            const range = formatRange(proj.startDate, proj.endDate);
            main.push(titleDateRow(proj.name || "Project", range, { font, size: 20, dateSize: 17, tabPos: mainTab }));
            if (proj.description) main.push(textPara(proj.description, { font, size: 18, color: "334155", after: 40 }));
            const techs = cleanList(proj.technologies);
            if (techs.length) main.push(textPara(`Technologies: ${techs.join(", ")}`, { font, size: 17, color: accent, bold: true, after: 30 }));
            const links = [proj.githubLink && `GitHub: ${proj.githubLink}`, proj.liveLink && `Live: ${proj.liveLink}`].filter(Boolean).join(" · ");
            if (links) main.push(textPara(links, { font, size: 16, color: "64748B", after: 65 }));
        });
    }
    customSections.forEach((sec) => {
        main.push(headingWithBottomBorder(sec.title || "Additional Information", { font, color: accent, borderColor: "E2E8F0", size: 19 }));
        main.push(textPara(sec.content || "", { font, size: 18, color: "334155", after: 90 }));
    });

    const side = [];
    if (education.length) {
        side.push(headingWithBottomBorder("Education", { font, color: accent, borderColor: "CBD5E1", size: 19, before: 80 }));
        education.forEach((edu) => {
            const deg = `${edu.degree || ""}${edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}`.trim();
            side.push(textPara(deg || "Degree", { font, size: 19, color: "0F172A", bold: true, before: 60, after: 20, keepNext: true }));
            if (edu.institution) side.push(textPara(edu.institution, { font, size: 17, color: "475569", after: 18 }));
            const range = formatRange(edu.startDate, edu.endDate);
            if (range) side.push(textPara(range, { font, size: 16, color: "64748B", after: 18 }));
            if (edu.grade) side.push(textPara(`Grade: ${edu.grade}`, { font, size: 17, color: "475569", bold: true, after: 20 }));
            if (edu.description) side.push(textPara(edu.description, { font, size: 16, color: "475569", after: 55 }));
        });
    }
    if (skills.length) {
        side.push(headingWithBottomBorder("Skills", { font, color: accent, borderColor: "CBD5E1", size: 19 }));
        skills.forEach((g) => {
            const items = cleanList(g.items);
            if (!items.length && !g.category) return;
            side.push(textPara(g.category || "Skills", { font, size: 18, color: "1E293B", bold: true, before: 45, after: 20, keepNext: true }));
            side.push(textPara(items.join(", "), { font, size: 17, color: "334155", after: 55 }));
        });
    }
    if (certifications.length) {
        side.push(headingWithBottomBorder("Certifications", { font, color: accent, borderColor: "CBD5E1", size: 19 }));
        certifications.forEach((c) => {
            side.push(textPara(c.name || "", { font, size: 18, color: "0F172A", bold: true, before: 45, after: 15, keepNext: true }));
            if (c.organization) side.push(textPara(c.organization, { font, size: 17, color: "475569", after: 15 }));
            if (c.issueDate) side.push(textPara(formatDate(c.issueDate), { font, size: 16, color: "64748B", after: 35 }));
        });
    }
    if (languages.length) {
        side.push(headingWithBottomBorder("Languages", { font, color: accent, borderColor: "CBD5E1", size: 19 }));
        languages.forEach((l) => side.push(textPara(l, { font, size: 17, color: "334155", after: 35 })));
    }

    const bodyTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        columnWidths: [7100, 3500],
        borders: NO_TABLE_BORDERS,
        rows: [
            new TableRow({
                cantSplit: false,
                children: [
                    borderlessCell(main, { widthPct: 67, margins: { top: 60, bottom: 80, left: 0, right: 200 } }),
                    borderlessCell(side, { widthPct: 33, fill: "F8FAFC", margins: { top: 80, bottom: 100, left: 180, right: 160 } })
                ]
            })
        ]
    });

    return buildDocWrapper([{
        properties: { page: pageSizeA4({ top: 650, bottom: 650, left: 650, right: 650 }) },
        children: [...header, bodyTable]
    }], font);
};

/* -------------------------------------------------------------------------- */
/*                       2. PROFESSIONAL (SINGLE-COLUMN)                      */
/* -------------------------------------------------------------------------- */
const buildProfessionalDocx = (data, accent, profileImage) => {
    const { personal, summary, experience, education, skills, projects, certifications, socialLinks, languages, customSections } = data;
    const font = "Arial";
    const fullTab = 10400; // A4 (11906) - 2*750 margins

    const headerContent = [
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 70 },
            children: [
                new TextRun({
                    text: (personal.fullName || "Your Name").toUpperCase(),
                    bold: true,
                    font,
                    size: 40,
                    color: accent,
                    characterSpacing: 20
                })
            ]
        })
    ];

    const contact = contactString(personal, "  |  ");
    if (contact) {
        headerContent.push(textPara(contact, { font, size: 18, color: "475569", align: AlignmentType.CENTER, after: 30 }));
    }
    const socials = socialString(socialLinks, "  |  ");
    if (socials) {
        headerContent.push(textPara(socials, { font, size: 17, color: "475569", align: AlignmentType.CENTER, after: 45 }));
    }
    const headerBorder = new Paragraph({
        spacing: { after: 110 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 14, color: accent, space: 1 } },
        children: [new TextRun({ text: "", size: 4 })]
    });
    const children = profileImage
        ? [createProfileHeaderTable(headerContent, profileImage, 56, 10406, 1100), headerBorder]
        : [...headerContent, headerBorder];

    if (summary) {
        children.push(headingWithBottomBorder("Executive Summary", { font, color: accent, borderColor: "CBD5E1", size: 20, before: 90 }));
        children.push(textPara(summary, { font, size: 19, color: "334155", after: 80 }));
    }

    if (experience.length) {
        children.push(headingWithBottomBorder("Professional Experience", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        experience.forEach((exp) => {
            const title = `${exp.position || ""}${exp.company ? ` — ${exp.company}` : ""}`;
            const range = formatRange(exp.startDate, exp.endDate, exp.currentlyWorking, " - ");
            children.push(titleDateRow(title, range, { font, size: 20, dateSize: 18, dateColor: "475569", tabPos: fullTab }));
            const meta = [exp.location, exp.employmentType].filter(Boolean).join(" · ");
            if (meta) children.push(textPara(meta, { font, size: 18, color: "64748B", italics: true, after: 35 }));
            if (exp.description) children.push(textPara(exp.description, { font, size: 19, color: "334155", after: 40 }));
            cleanList(exp.achievements).forEach((a) => children.push(bulletItem(a, { font, size: 19 })));
        });
    }

    if (education.length) {
        children.push(headingWithBottomBorder("Education", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        education.forEach((edu) => {
            const deg = `${edu.degree || ""}${edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ""}`;
            const range = formatRange(edu.startDate, edu.endDate, false, " - ");
            children.push(titleDateRow(deg, range, { font, size: 20, dateSize: 18, dateColor: "475569", tabPos: fullTab }));
            const line = [edu.institution, edu.grade ? `Grade: ${edu.grade}` : ""].filter(Boolean).join(" · ");
            if (line) children.push(textPara(line, { font, size: 18, color: "475569", after: 25 }));
            if (edu.description) children.push(textPara(edu.description, { font, size: 17, color: "64748B", after: 45 }));
        });
    }

    if (skills.length) {
        children.push(headingWithBottomBorder("Core Competencies & Skills", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        skills.forEach((g) => {
            const items = cleanList(g.items);
            if (!items.length && !g.category) return;
            children.push(
                new Paragraph({
                    spacing: { after: 55, line: 245 },
                    children: [
                        new TextRun({ text: `${g.category || "Skills"}: `, bold: true, font, size: toWordFontSize(19), color: "0F172A" }),
                        new TextRun({ text: items.join(", "), font, size: toWordFontSize(19), color: "334155" })
                    ]
                })
            );
        });
    }

    if (projects.length) {
        children.push(headingWithBottomBorder("Selected Projects", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        projects.forEach((proj) => {
            const range = formatRange(proj.startDate, proj.endDate, false, " - ");
            children.push(titleDateRow(proj.name || "Project", range, { font, size: 20, dateSize: 17, tabPos: fullTab }));
            if (proj.description) children.push(textPara(proj.description, { font, size: 19, color: "334155", after: 35 }));
            const techs = cleanList(proj.technologies);
            if (techs.length) {
                children.push(
                    new Paragraph({
                        spacing: { after: 30 },
                        children: [
                            new TextRun({ text: "Stack: ", bold: true, font, size: toWordFontSize(18), color: "475569" }),
                            new TextRun({ text: techs.join(", "), font, size: toWordFontSize(18), color: "475569" })
                        ]
                    })
                );
            }
            const links = [proj.githubLink && `GitHub: ${proj.githubLink}`, proj.liveLink && `Live: ${proj.liveLink}`].filter(Boolean).join(" · ");
            if (links) children.push(textPara(links, { font, size: 17, color: "64748B", after: 50 }));
        });
    }

    if (certifications.length) {
        children.push(headingWithBottomBorder("Certifications", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        certifications.forEach((c) => {
            const line = [
                new TextRun({ text: c.name || "", bold: true, font, size: toWordFontSize(18), color: "0F172A" }),
                ...(c.organization ? [new TextRun({ text: ` — ${c.organization}`, font, size: toWordFontSize(18), color: "334155" })] : []),
                ...(c.issueDate ? [new TextRun({ text: ` (${formatDate(c.issueDate)})`, font, size: toWordFontSize(18), color: "64748B" })] : [])
            ];
            children.push(new Paragraph({ spacing: { after: 45 }, children: line }));
        });
    }

    if (languages.length) {
        children.push(headingWithBottomBorder("Languages", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        children.push(textPara(languages.join(" · "), { font, size: 19, color: "334155", after: 60 }));
    }

    customSections.forEach((sec) => {
        children.push(headingWithBottomBorder(sec.title || "Additional Information", { font, color: accent, borderColor: "CBD5E1", size: 20 }));
        children.push(textPara(sec.content || "", { font, size: 19, color: "334155", after: 75 }));
    });

    return buildDocWrapper([{
        properties: { page: pageSizeA4({ top: 750, bottom: 750, left: 750, right: 750 }) },
        children
    }], font);
};

/* -------------------------------------------------------------------------- */
/*                     3. MINIMAL (LEFT LABEL / RIGHT BODY)                   */
/* -------------------------------------------------------------------------- */
const buildMinimalDocx = (data, accent) => {
    const { personal, summary, experience, education, skills, projects, certifications, socialLinks, languages, customSections } = data;
    const font = "Arial";
    // Right column width ~76% of ~10200 twips => ~7600
    const rightTab = 7550;

    const header = [
        new Paragraph({
            spacing: { before: 0, after: 70 },
            children: [
                new TextRun({ text: personal.fullName || "Your Name", bold: true, font, size: 40, color: accent })
            ]
        })
    ];
    const contact = contactString(personal, " / ");
    if (contact) header.push(textPara(contact, { font, size: 17, color: "71717A", after: 28 }));
    const socials = socialString(socialLinks, "  /  ");
    if (socials) header.push(textPara(socials, { font, size: 17, color: "71717A", after: 45 }));
    header.push(
        new Paragraph({
            spacing: { after: 140 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "D4D4D8", space: 1 } },
            children: [new TextRun({ text: "", size: 4 })]
        })
    );

    const rows = [];
    const addRow = (label, contentChildren) => {
        if (!contentChildren.length) return;
        rows.push(
            new TableRow({
                cantSplit: false,
                children: [
                    borderlessCell(
                        [
                            new Paragraph({
                                spacing: { before: 20, after: 40 },
                                children: [
                                    new TextRun({
                                        text: label.toUpperCase(),
                                        bold: true,
                                        font,
                                        size: toWordFontSize(16),
                                        color: "A1A1AA",
                                        characterSpacing: 24
                                    })
                                ]
                            })
                        ],
                        { widthPct: 24, margins: { top: 80, bottom: 130, left: 0, right: 160 } }
                    ),
                    borderlessCell(contentChildren, { widthPct: 76, margins: { top: 60, bottom: 130, left: 40, right: 0 } })
                ]
            })
        );
    };

    if (summary) addRow("Summary", [textPara(summary, { font, size: 18, color: "3F3F46", after: 40 })]);

    if (experience.length) {
        const c = [];
        experience.forEach((exp) => {
            const range = formatRange(exp.startDate, exp.endDate, exp.currentlyWorking);
            c.push(titleDateRow(exp.position || "", range, { font, size: 19, color: "18181B", dateSize: 16, dateColor: "A1A1AA", tabPos: rightTab, before: 20 }));
            const sub = [exp.company, exp.location].filter(Boolean).join(", ");
            if (sub) c.push(textPara(sub, { font, size: 17, color: "71717A", after: 30 }));
            if (exp.description) c.push(textPara(exp.description, { font, size: 18, color: "3F3F46", after: 35 }));
            cleanList(exp.achievements).forEach((a) => c.push(bulletItem(a, { font, size: 17, color: "3F3F46" })));
        });
        addRow("Experience", c);
    }

    if (education.length) {
        const c = [];
        education.forEach((edu) => {
            const deg = `${edu.degree || ""}${edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}`;
            const range = formatRange(edu.startDate, edu.endDate);
            c.push(titleDateRow(deg, range, { font, size: 19, color: "18181B", dateSize: 16, dateColor: "A1A1AA", tabPos: rightTab, before: 20 }));
            const sub = [edu.institution, edu.grade].filter(Boolean).join(" · ");
            if (sub) c.push(textPara(sub, { font, size: 17, color: "71717A", after: 45 }));
        });
        addRow("Education", c);
    }

    if (skills.length) {
        const c = [];
        skills.forEach((g) => {
            const items = cleanList(g.items);
            if (!items.length && !g.category) return;
            c.push(
                new Paragraph({
                    spacing: { after: 45 },
                    children: [
                        new TextRun({ text: `${g.category || "Skills"}: `, bold: true, font, size: toWordFontSize(18), color: "18181B" }),
                        new TextRun({ text: items.join(", "), font, size: toWordFontSize(18), color: "3F3F46" })
                    ]
                })
            );
        });
        addRow("Skills", c);
    }

    if (projects.length) {
        const c = [];
        projects.forEach((proj) => {
            c.push(textPara(proj.name || "", { font, size: 19, color: "18181B", bold: true, before: 20, after: 20, keepNext: true }));
            if (proj.description) c.push(textPara(proj.description, { font, size: 18, color: "3F3F46", after: 25 }));
            const techs = cleanList(proj.technologies);
            if (techs.length) c.push(textPara(techs.join(" · "), { font, size: 16, color: "71717A", after: 25 }));
            const links = [proj.githubLink, proj.liveLink].filter(Boolean).join(" · ");
            if (links) c.push(textPara(links, { font, size: 16, color: "71717A", after: 45 }));
        });
        addRow("Projects", c);
    }

    if (certifications.length) {
        const c = certifications.map((cert) =>
            new Paragraph({
                spacing: { after: 40 },
                children: [
                    new TextRun({ text: cert.name || "", bold: true, font, size: toWordFontSize(18), color: "18181B" }),
                    ...(cert.organization ? [new TextRun({ text: ` · ${cert.organization}`, font, size: toWordFontSize(18), color: "3F3F46" })] : []),
                    ...(cert.issueDate ? [new TextRun({ text: ` · ${formatDate(cert.issueDate)}`, font, size: toWordFontSize(18), color: "71717A" })] : [])
                ]
            })
        );
        addRow("Certifications", c);
    }

    if (languages.length) {
        addRow("Languages", [textPara(languages.join(" · "), { font, size: 18, color: "3F3F46", after: 30 })]);
    }

    customSections.forEach((sec) => {
        addRow(sec.title || "Additional", [textPara(sec.content || "", { font, size: 18, color: "3F3F46", after: 30 })]);
    });

    const layoutTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        columnWidths: [2450, 7756],
        borders: NO_TABLE_BORDERS,
        rows
    });

    return buildDocWrapper([{
        properties: { page: pageSizeA4({ top: 820, bottom: 820, left: 850, right: 850 }) },
        children: [...header, ...(rows.length ? [layoutTable] : [])]
    }], font, "27272A");
};

/* -------------------------------------------------------------------------- */
/*                      4. CREATIVE (BANNER + EDITORIAL)                      */
/* -------------------------------------------------------------------------- */
const buildCreativeDocx = (data, accent, profileImage) => {
    const { personal, summary, experience, education, skills, projects, certifications, socialLinks, languages, customSections } = data;
    const font = "Arial";
    const fullTab = 10400;

    // Violet Banner Table (borderless, solid gradient-tone header fill)
    const bannerChildren = [
        new Paragraph({
            spacing: { before: 40, after: 80 },
            children: [
                new TextRun({ text: personal.fullName || "Your Name", bold: true, font, size: 46, color: "FFFFFF" })
            ]
        })
    ];
    const contact = contactString(personal, " · ");
    if (contact) bannerChildren.push(textPara(contact, { font, size: 18, color: "EDE9FE", after: 30 }));
    const socials = socialString(socialLinks, "  ·  ");
    if (socials) bannerChildren.push(textPara(socials, { font, size: 17, color: "DDD6FE", after: 20 }));

    const bannerCells = profileImage
        ? [
              borderlessCell(bannerChildren, {
                  widthPct: 78,
                  fill: accent,
                  margins: { top: 340, bottom: 320, left: 420, right: 180 }
              }),
              borderlessCell(
                  [profileImageParagraph(profileImage, 88)],
                  {
                      widthPct: 22,
                      fill: accent,
                      margins: { top: 320, bottom: 320, left: 100, right: 320 },
                      verticalAlign: VerticalAlignTable.CENTER
                  }
              )
          ]
        : [
              borderlessCell(bannerChildren, {
                  widthPct: 100,
                  fill: accent,
                  margins: { top: 340, bottom: 320, left: 420, right: 420 }
              })
          ];
    const bannerTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        columnWidths: profileImage ? [8260, 2346] : [10606],
        borders: NO_TABLE_BORDERS,
        rows: [
            new TableRow({
                children: [
                    ...bannerCells
                ]
            })
        ]
    });

    const children = [bannerTable, new Paragraph({ spacing: { after: 120 }, children: [new TextRun("")] })];

    if (summary) {
        const aboutBox = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            layout: TableLayoutType.FIXED,
            columnWidths: [10606],
            borders: NO_TABLE_BORDERS,
            rows: [
                new TableRow({
                    children: [
                        borderlessCell(
                            [
                                textPara("ABOUT ME", { font, size: 17, color: accent, bold: true, after: 45 }),
                                textPara(summary, { font, size: 19, color: "334155", after: 0 })
                            ],
                            {
                                widthPct: 100,
                                fill: LIGHT_SOFT.creative,
                                margins: { top: 180, bottom: 180, left: 260, right: 260 }
                            }
                        )
                    ]
                })
            ]
        });
        children.push(aboutBox, new Paragraph({ spacing: { after: 80 }, children: [new TextRun("")] }));
    }

    if (experience.length) {
        children.push(headingWithLeftBar("Experience", { accent, font, size: 21 }));
        experience.forEach((exp) => {
            const range = formatRange(exp.startDate, exp.endDate, exp.currentlyWorking);
            children.push(titleDateRow(exp.position || "", range, { font, size: 20, dateSize: 17, dateColor: accent, dateBold: true, tabPos: fullTab }));
            const sub = [exp.company, exp.location].filter(Boolean).join(" · ");
            if (sub) children.push(textPara(sub, { font, size: 18, color: accent, bold: true, after: 35 }));
            if (exp.description) children.push(textPara(exp.description, { font, size: 18, color: "334155", after: 40 }));
            cleanList(exp.achievements).forEach((a) => children.push(bulletItem(a, { font, size: 18 })));
        });
    }

    const leftLower = [];
    if (projects.length) {
        leftLower.push(headingWithLeftBar("Featured Projects", { accent, font, size: 20, before: 120 }));
        projects.forEach((proj) => {
            leftLower.push(textPara(proj.name || "", { font, size: 19, color: "0F172A", bold: true, before: 60, after: 20, keepNext: true }));
            if (proj.description) leftLower.push(textPara(proj.description, { font, size: 18, color: "334155", after: 25 }));
            const techs = cleanList(proj.technologies);
            if (techs.length) leftLower.push(textPara(techs.join(" · "), { font, size: 17, color: accent, bold: true, after: 25 }));
            const links = [proj.githubLink && `GitHub: ${proj.githubLink}`, proj.liveLink && `Live: ${proj.liveLink}`].filter(Boolean).join(" · ");
            if (links) leftLower.push(textPara(links, { font, size: 16, color: "64748B", after: 55 }));
        });
    }
    customSections.forEach((sec) => {
        leftLower.push(headingWithLeftBar(sec.title || "Additional", { accent, font, size: 20, before: 120 }));
        leftLower.push(textPara(sec.content || "", { font, size: 18, color: "334155", after: 60 }));
    });

    const rightLower = [];
    if (skills.length) {
        rightLower.push(headingWithLeftBar("Skills", { accent, font, size: 20, before: 120 }));
        skills.forEach((g) => {
            const items = cleanList(g.items);
            if (!items.length && !g.category) return;
            rightLower.push(textPara((g.category || "Skills").toUpperCase(), { font, size: 16, color: "64748B", bold: true, before: 40, after: 18, keepNext: true }));
            rightLower.push(textPara(items.join(" · "), { font, size: 17, color: accent, after: 45 }));
        });
    }
    if (education.length) {
        rightLower.push(headingWithLeftBar("Education", { accent, font, size: 20, before: 120 }));
        education.forEach((edu) => {
            const deg = `${edu.degree || ""}${edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""}`;
            rightLower.push(textPara(deg, { font, size: 18, color: "0F172A", bold: true, before: 40, after: 15, keepNext: true }));
            if (edu.institution) rightLower.push(textPara(edu.institution, { font, size: 17, color: "475569", after: 15 }));
            const meta = [formatRange(edu.startDate, edu.endDate), edu.grade].filter(Boolean).join(" · ");
            if (meta) rightLower.push(textPara(meta, { font, size: 16, color: "64748B", after: 35 }));
        });
    }
    if (certifications.length) {
        rightLower.push(headingWithLeftBar("Certifications", { accent, font, size: 20, before: 120 }));
        certifications.forEach((c) => {
            rightLower.push(textPara(`${c.name || ""}${c.organization ? ` — ${c.organization}` : ""}`, { font, size: 17, color: "334155", after: 35 }));
        });
    }
    if (languages.length) {
        rightLower.push(headingWithLeftBar("Languages", { accent, font, size: 20, before: 120 }));
        rightLower.push(textPara(languages.join(" · "), { font, size: 17, color: "334155", after: 35 }));
    }

    if (leftLower.length || rightLower.length) {
        children.push(
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                columnWidths: [6150, 4456],
                borders: NO_TABLE_BORDERS,
                rows: [
                    new TableRow({
                        cantSplit: false,
                        children: [
                            borderlessCell(leftLower, { widthPct: 58, margins: { top: 40, bottom: 60, left: 0, right: 180 } }),
                            borderlessCell(rightLower, { widthPct: 42, margins: { top: 40, bottom: 60, left: 80, right: 0 } })
                        ]
                    })
                ]
            })
        );
    }

    return buildDocWrapper([{
        properties: { page: pageSizeA4({ top: 650, bottom: 650, left: 650, right: 650 }) },
        children
    }], font);
};

/* -------------------------------------------------------------------------- */
/*                       5. EXECUTIVE (SERIF LEADERSHIP)                      */
/* -------------------------------------------------------------------------- */
const buildExecutiveDocx = (data, accent, profileImage) => {
    const { personal, summary, experience, education, skills, projects, certifications, socialLinks, languages, customSections } = data;
    const font = "Georgia";
    const fullTab = 10300;

    const headerContent = [
        new Paragraph({
            spacing: { before: 0, after: 65 },
            children: [
                new TextRun({
                    text: personal.fullName || "Your Name",
                    bold: true,
                    font,
                    size: 44,
                    color: accent,
                    characterSpacing: 20
                })
            ]
        })
    ];

    const contact = contactString(personal, " • ");
    if (contact) headerContent.push(textPara(contact, { font: "Arial", size: 17, color: "475569", after: 25 }));
    const socials = socialString(socialLinks, "  •  ");
    if (socials) headerContent.push(textPara(socials, { font: "Arial", size: 17, color: "475569", after: 45 }));
    const headerBorder = new Paragraph({
        spacing: { after: 120 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 16, color: accent, space: 1 } },
        children: [new TextRun({ text: "", size: 4 })]
    });
    const children = profileImage
        ? [createProfileHeaderTable(headerContent, profileImage, 72, 10306, 1200), headerBorder]
        : [...headerContent, headerBorder];

    if (summary) {
        children.push(headingWithBottomBorder("Executive Profile", { font, color: accent, borderColor: "99F6E4", size: 20, before: 90, letterSpacing: 26 }));
        children.push(textPara(summary, { font, size: 19, color: "334155", italics: true, after: 90, line: 275 }));
    }

    if (experience.length) {
        children.push(headingWithBottomBorder("Leadership & Experience", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }));
        experience.forEach((exp) => {
            const range = formatRange(exp.startDate, exp.endDate, exp.currentlyWorking);
            children.push(titleDateRow(exp.position || "", range, { font, size: 21, dateSize: 16, dateColor: "64748B", tabPos: fullTab, upperDate: true }));
            const sub = [exp.company, exp.location, exp.employmentType].filter(Boolean).join(" | ");
            if (sub) children.push(textPara(sub, { font, size: 18, color: accent, bold: true, after: 35 }));
            if (exp.description) children.push(textPara(exp.description, { font, size: 19, color: "334155", after: 40, line: 265 }));
            cleanList(exp.achievements).forEach((a) => children.push(bulletItem(a, { font, size: 19 })));
        });
    }

    if (education.length) {
        children.push(headingWithBottomBorder("Academic Credentials", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }));
        education.forEach((edu) => {
            const deg = `${edu.degree || ""}${edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ""}`;
            const range = formatRange(edu.startDate, edu.endDate);
            children.push(titleDateRow(deg, range, { font, size: 20, dateSize: 16, dateColor: "64748B", tabPos: fullTab }));
            const line = [edu.institution, edu.grade].filter(Boolean).join(" — ");
            if (line) children.push(textPara(line, { font, size: 18, color: "475569", after: 45 }));
        });
    }

    if (skills.length) {
        children.push(headingWithBottomBorder("Strategic Expertise", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }));
        const skillLines = skills.flatMap((g) => {
            const items = cleanList(g.items);
            if (!items.length && !g.category) return [];
            return [
                new Paragraph({
                    spacing: { after: 55, line: 255 },
                    children: [
                        new TextRun({ text: `${g.category || "Expertise"}: `, bold: true, font, size: toWordFontSize(19), color: "0F172A" }),
                        new TextRun({ text: items.join(", "), font, size: toWordFontSize(19), color: "334155" })
                    ]
                })
            ];
        });

        const skillRows = [];
        for (let index = 0; index < skillLines.length; index += 2) {
            skillRows.push(
                new TableRow({
                    children: [
                        borderlessCell([skillLines[index]], {
                            widthPct: 50,
                            margins: { top: 0, bottom: 0, left: 0, right: 150 }
                        }),
                        borderlessCell(skillLines[index + 1] ? [skillLines[index + 1]] : [], {
                            widthPct: 50,
                            margins: { top: 0, bottom: 0, left: 150, right: 0 }
                        })
                    ]
                })
            );
        }
        children.push(
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                columnWidths: [5153, 5153],
                borders: NO_TABLE_BORDERS,
                rows: skillRows
            })
        );
    }

    if (projects.length) {
        children.push(headingWithBottomBorder("Key Initiatives & Projects", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }));
        projects.forEach((proj) => {
            children.push(textPara(proj.name || "", { font, size: 20, color: "0F172A", bold: true, before: 65, after: 25, keepNext: true }));
            if (proj.description) children.push(textPara(proj.description, { font, size: 19, color: "334155", after: 35 }));
            const links = [proj.githubLink && `GitHub: ${proj.githubLink}`, proj.liveLink && `Live: ${proj.liveLink}`].filter(Boolean).join(" • ");
            if (links) children.push(textPara(links, { font: "Arial", size: 16, color: "64748B", after: 45 }));
        });
    }

    const certificationSection = certifications.length
        ? [
              headingWithBottomBorder("Certifications", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }),
              ...certifications.map((c) =>
                  new Paragraph({
                      spacing: { after: 45 },
                      children: [
                          new TextRun({ text: c.name || "", bold: true, font, size: toWordFontSize(18), color: "0F172A" }),
                          ...(c.organization ? [new TextRun({ text: ` — ${c.organization}`, font, size: toWordFontSize(18), color: "334155" })] : [])
                      ]
                  })
              )
          ]
        : [];
    const languageSection = languages.length
        ? [
              headingWithBottomBorder("Languages", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }),
              textPara(languages.join(" • "), { font, size: 19, color: "334155", after: 60 })
          ]
        : [];

    if (certificationSection.length && languageSection.length) {
        children.push(
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                layout: TableLayoutType.FIXED,
                columnWidths: [5153, 5153],
                borders: NO_TABLE_BORDERS,
                rows: [
                    new TableRow({
                        cantSplit: false,
                        children: [
                            borderlessCell(certificationSection, {
                                widthPct: 50,
                                margins: { top: 0, bottom: 0, left: 0, right: 150 }
                            }),
                            borderlessCell(languageSection, {
                                widthPct: 50,
                                margins: { top: 0, bottom: 0, left: 150, right: 0 }
                            })
                        ]
                    })
                ]
            })
        );
    } else {
        children.push(...certificationSection, ...languageSection);
    }

    customSections.forEach((sec) => {
        children.push(headingWithBottomBorder(sec.title || "Additional Information", { font, color: accent, borderColor: "99F6E4", size: 20, letterSpacing: 26 }));
        children.push(textPara(sec.content || "", { font, size: 19, color: "334155", after: 75 }));
    });

    return buildDocWrapper([{
        properties: { page: pageSizeA4({ top: 780, bottom: 780, left: 800, right: 800 }) },
        children
    }], font);
};

/* -------------------------------------------------------------------------- */
/*                               DISPATCHER                                   */
/* -------------------------------------------------------------------------- */
const generateDOCX = async (resume = {}) => {
    const rawId = String(resume.templateId || "modern").trim().toLowerCase();
    const templateId = TEMPLATE_ACCENTS[rawId] ? rawId : "modern";
    const accent = TEMPLATE_ACCENTS[templateId];
    const data = normalizeData(resume);
    const profileImageSizes = {
        modern: 80,
        professional: 56,
        creative: 88,
        executive: 72
    };
    const profileImageSize = profileImageSizes[templateId];
    const profileImage = profileImageSize
        ? await loadProfileImage(data.personal.profileImage, profileImageSize)
        : null;

    let doc;
    switch (templateId) {
        case "professional":
            doc = buildProfessionalDocx(data, accent, profileImage);
            break;
        case "minimal":
            doc = buildMinimalDocx(data, accent);
            break;
        case "creative":
            doc = buildCreativeDocx(data, accent, profileImage);
            break;
        case "executive":
            doc = buildExecutiveDocx(data, accent, profileImage);
            break;
        case "modern":
        default:
            doc = buildModernDocx(data, accent, profileImage);
            break;
    }

    return await Packer.toBuffer(doc);
};

export default generateDOCX;
