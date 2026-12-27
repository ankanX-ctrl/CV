import { formatDateShort, safeUrl } from "@/utils/format";

function ContactRow({ personalInfo = {}, socialLinks = [], className = "", separator = "·" }) {
  const items = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.website,
  ].filter(Boolean);

  return (
    <div className={className}>
      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {items.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2.5 break-all">
              {idx > 0 && <span className="opacity-40">{separator}</span>}
              <span>{item}</span>
            </span>
          ))}
        </div>
      )}
      {socialLinks?.filter((s) => s?.platform || s?.url).length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
          {socialLinks
            .filter((s) => s?.platform || s?.url)
            .map((link, idx) => (
              <a
                key={idx}
                href={safeUrl(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/30 underline-offset-2 hover:decoration-current break-all"
              >
                {link.platform ? `${link.platform}: ` : ""}
                {String(link.url || "").replace(/^https?:\/\/(www\.)?/i, "")}
              </a>
            ))}
        </div>
      )}
    </div>
  );
}

function ModernTemplate({ resume, accent = "#2563eb" }) {
  const {
    personalInfo = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    socialLinks = [],
    languages = [],
    customSections = [],
  } = resume;

  const langList = languages
    .map((l) => (typeof l === "string" ? l : l?.name || ""))
    .filter(Boolean);

  return (
    <div className="a4-paper font-sans text-slate-800 flex flex-col">
      {/* Header */}
      <header
        className="px-10 pt-9 pb-6 border-b-[3px] flex items-center justify-between gap-6"
        style={{ borderColor: accent }}
      >
        <div className="min-w-0 flex-1">
          <h1
            className="text-[32px] font-bold tracking-tight leading-tight break-words"
            style={{ color: accent }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>
          <ContactRow
            personalInfo={personalInfo}
            socialLinks={socialLinks}
            className="mt-2.5 text-[11px] text-slate-600 leading-relaxed"
          />
        </div>
        {personalInfo.profileImage && (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.fullName || "Profile"}
            className="h-20 w-20 rounded-xl object-cover border-2 shrink-0"
            style={{ borderColor: `${accent}35` }}
          />
        )}
      </header>

      {/* Two-Column Body */}
      <div className="grid grid-cols-12 flex-1">
        {/* Main Column */}
        <div className="col-span-8 px-10 py-7 space-y-6 border-r border-slate-100">
          {summary && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-2.5 border-b border-slate-200"
                style={{ color: accent }}
              >
                Professional Summary
              </h2>
              <p className="text-[11.5px] leading-[1.65] text-slate-700 whitespace-pre-line">
                {summary}
              </p>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-3 border-b border-slate-200"
                style={{ color: accent }}
              >
                Experience
              </h2>
              <div className="space-y-4">
                {experience.map((exp, idx) => (
                  <div key={exp._id || idx} className="break-inside-avoid">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role Title"}
                      </h3>
                      <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap shrink-0">
                        {formatDateShort(exp.startDate)}
                        {(exp.startDate || exp.endDate || exp.currentlyWorking) && " — "}
                        {exp.currentlyWorking ? "Present" : formatDateShort(exp.endDate)}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                      {[exp.company, exp.location, exp.employmentType]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {exp.description && (
                      <p className="text-[11px] text-slate-700 leading-[1.55] mt-1.5 whitespace-pre-line">
                        {exp.description}
                      </p>
                    )}
                    {exp.achievements?.filter(Boolean).length > 0 && (
                      <ul className="mt-1.5 space-y-1 pl-4 list-disc text-[11px] text-slate-700 leading-[1.5]">
                        {exp.achievements.filter(Boolean).map((ach, i) => (
                          <li key={i}>{ach}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-3 border-b border-slate-200"
                style={{ color: accent }}
              >
                Projects
              </h2>
              <div className="space-y-3.5">
                {projects.map((proj, idx) => (
                  <div key={proj._id || idx} className="break-inside-avoid">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[12px] font-bold text-slate-900">{proj.name}</h3>
                      {(proj.startDate || proj.endDate) && (
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {formatDateShort(proj.startDate)}
                          {proj.endDate ? ` — ${formatDateShort(proj.endDate)}` : ""}
                        </span>
                      )}
                    </div>
                    {proj.description && (
                      <p className="text-[11px] text-slate-700 leading-[1.55] mt-1 whitespace-pre-line">
                        {proj.description}
                      </p>
                    )}
                    {proj.technologies?.filter(Boolean).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {proj.technologies.filter(Boolean).map((tech, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 rounded text-[9.5px] font-medium"
                            style={{ backgroundColor: `${accent}14`, color: accent }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                    {(proj.githubLink || proj.liveLink) && (
                      <div className="flex flex-wrap gap-3 mt-1 text-[10px] text-slate-500">
                        {proj.githubLink && <span>GitHub: {proj.githubLink}</span>}
                        {proj.liveLink && <span>Live: {proj.liveLink}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {customSections.map((sec, idx) => (
            <section key={sec._id || idx} className="break-inside-avoid">
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-2 border-b border-slate-200"
                style={{ color: accent }}
              >
                {sec.title || "Additional Information"}
              </h2>
              <p className="text-[11px] text-slate-700 leading-[1.6] whitespace-pre-line">
                {sec.content}
              </p>
            </section>
          ))}
        </div>

        {/* Sidebar Column */}
        <aside className="col-span-4 px-7 py-7 bg-slate-50/70 space-y-6">
          {education.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-3 border-b border-slate-200"
                style={{ color: accent }}
              >
                Education
              </h2>
              <div className="space-y-3">
                {education.map((edu, idx) => (
                  <div key={edu._id || idx} className="break-inside-avoid">
                    <h3 className="text-[11.5px] font-bold text-slate-900 leading-snug">
                      {edu.degree}
                      {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}
                    </h3>
                    <p className="text-[10.5px] font-medium text-slate-600 mt-0.5">
                      {edu.institution}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {formatDateShort(edu.startDate)}
                      {(edu.startDate || edu.endDate) && " — "}
                      {formatDateShort(edu.endDate)}
                    </p>
                    {edu.grade && (
                      <p className="text-[10px] font-medium text-slate-600 mt-0.5">
                        Grade: {edu.grade}
                      </p>
                    )}
                    {edu.description && (
                      <p className="text-[10px] text-slate-600 leading-relaxed mt-1">
                        {edu.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {skills.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-3 border-b border-slate-200"
                style={{ color: accent }}
              >
                Skills
              </h2>
              <div className="space-y-3">
                {skills.map((group, idx) => (
                  <div key={idx}>
                    <p className="text-[10.5px] font-bold text-slate-800 mb-1">
                      {group.category || "Skills"}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(group.items || []).filter(Boolean).map((item, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[9.5px] text-slate-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-3 border-b border-slate-200"
                style={{ color: accent }}
              >
                Certifications
              </h2>
              <div className="space-y-2.5">
                {certifications.map((cert, idx) => (
                  <div key={cert._id || idx}>
                    <p className="text-[11px] font-semibold text-slate-900 leading-snug">
                      {cert.name}
                    </p>
                    {cert.organization && (
                      <p className="text-[10px] text-slate-600">{cert.organization}</p>
                    )}
                    {cert.issueDate && (
                      <p className="text-[9.5px] text-slate-500">
                        {formatDateShort(cert.issueDate)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {langList.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1.5 mb-2.5 border-b border-slate-200"
                style={{ color: accent }}
              >
                Languages
              </h2>
              <ul className="space-y-1 text-[10.5px] text-slate-700">
                {langList.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function ProfessionalTemplate({ resume, accent = "#1e293b" }) {
  const {
    personalInfo = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    socialLinks = [],
    languages = [],
    customSections = [],
  } = resume;

  const langList = languages
    .map((l) => (typeof l === "string" ? l : l?.name || ""))
    .filter(Boolean);

  return (
    <div className="a4-paper font-sans text-slate-800 px-12 py-10 space-y-5">
      <header className="text-center pb-5 border-b-2" style={{ borderColor: accent }}>
        {personalInfo.profileImage && (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.fullName || "Profile"}
            className="h-16 w-16 rounded-full object-cover mx-auto mb-3 border border-slate-300"
          />
        )}
        <h1
          className="text-[28px] font-bold tracking-tight uppercase"
          style={{ color: accent }}
        >
          {personalInfo.fullName || "Your Name"}
        </h1>
        <ContactRow
          personalInfo={personalInfo}
          socialLinks={socialLinks}
          className="mt-2 text-[11px] text-slate-600 flex flex-col items-center"
          separator="|"
        />
      </header>

      {summary && (
        <section>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2"
            style={{ color: accent }}
          >
            Executive Summary
          </h2>
          <p className="text-[11px] text-slate-700 leading-[1.6] whitespace-pre-line">{summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2.5"
            style={{ color: accent }}
          >
            Professional Experience
          </h2>
          <div className="space-y-3.5">
            {experience.map((exp, idx) => (
              <div key={exp._id || idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline gap-4">
                  <h3 className="text-[12px] font-bold text-slate-900">
                    {exp.position}
                    {exp.company ? ` — ${exp.company}` : ""}
                  </h3>
                  <span className="text-[10.5px] font-medium text-slate-600 whitespace-nowrap">
                    {formatDateShort(exp.startDate)}
                    {(exp.startDate || exp.endDate || exp.currentlyWorking) && " - "}
                    {exp.currentlyWorking ? "Present" : formatDateShort(exp.endDate)}
                  </span>
                </div>
                {(exp.location || exp.employmentType) && (
                  <p className="text-[10.5px] italic text-slate-500">
                    {[exp.location, exp.employmentType].filter(Boolean).join(" · ")}
                  </p>
                )}
                {exp.description && (
                  <p className="text-[11px] text-slate-700 leading-[1.55] mt-1 whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
                {exp.achievements?.filter(Boolean).length > 0 && (
                  <ul className="mt-1 space-y-0.5 pl-5 list-disc text-[11px] text-slate-700 leading-[1.5]">
                    {exp.achievements.filter(Boolean).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2.5"
            style={{ color: accent }}
          >
            Education
          </h2>
          <div className="space-y-2.5">
            {education.map((edu, idx) => (
              <div key={edu._id || idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline gap-4">
                  <h3 className="text-[11.5px] font-bold text-slate-900">
                    {edu.degree}
                    {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ""}
                  </h3>
                  <span className="text-[10.5px] text-slate-600 whitespace-nowrap">
                    {formatDateShort(edu.startDate)}
                    {(edu.startDate || edu.endDate) && " - "}
                    {formatDateShort(edu.endDate)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {edu.institution}
                  {edu.grade ? ` · Grade: ${edu.grade}` : ""}
                </p>
                {edu.description && (
                  <p className="text-[10.5px] text-slate-600 mt-0.5">{edu.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2"
            style={{ color: accent }}
          >
            Core Competencies & Skills
          </h2>
          <div className="space-y-1.5 text-[11px] text-slate-700">
            {skills.map((group, idx) => (
              <p key={idx}>
                <span className="font-bold text-slate-900">{group.category || "Skills"}: </span>
                {(group.items || []).filter(Boolean).join(", ")}
              </p>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2.5"
            style={{ color: accent }}
          >
            Selected Projects
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx} className="break-inside-avoid">
                <h3 className="text-[11.5px] font-bold text-slate-900">{proj.name}</h3>
                {proj.description && (
                  <p className="text-[11px] text-slate-700 leading-[1.5] mt-0.5 whitespace-pre-line">
                    {proj.description}
                  </p>
                )}
                {proj.technologies?.filter(Boolean).length > 0 && (
                  <p className="text-[10.5px] text-slate-600 mt-0.5">
                    <span className="font-semibold">Stack:</span>{" "}
                    {proj.technologies.filter(Boolean).join(", ")}
                  </p>
                )}
                {(proj.githubLink || proj.liveLink) && (
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {[proj.githubLink && `GitHub: ${proj.githubLink}`, proj.liveLink && `Live: ${proj.liveLink}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {(certifications.length > 0 || langList.length > 0) && (
        <div className="grid grid-cols-2 gap-6">
          {certifications.length > 0 && (
            <section>
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2"
                style={{ color: accent }}
              >
                Certifications
              </h2>
              <div className="space-y-1.5 text-[10.5px]">
                {certifications.map((cert, idx) => (
                  <p key={cert._id || idx}>
                    <span className="font-semibold text-slate-900">{cert.name}</span>
                    {cert.organization ? ` — ${cert.organization}` : ""}
                    {cert.issueDate ? ` (${formatDateShort(cert.issueDate)})` : ""}
                  </p>
                ))}
              </div>
            </section>
          )}
          {langList.length > 0 && (
            <section>
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2"
                style={{ color: accent }}
              >
                Languages
              </h2>
              <p className="text-[11px] text-slate-700">{langList.join(" · ")}</p>
            </section>
          )}
        </div>
      )}

      {customSections.map((sec, idx) => (
        <section key={sec._id || idx}>
          <h2
            className="text-[11.5px] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 mb-2"
            style={{ color: accent }}
          >
            {sec.title}
          </h2>
          <p className="text-[11px] text-slate-700 leading-[1.55] whitespace-pre-line">
            {sec.content}
          </p>
        </section>
      ))}
    </div>
  );
}

function MinimalTemplate({ resume, accent = "#3f3f46" }) {
  const {
    personalInfo = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    socialLinks = [],
    languages = [],
    customSections = [],
  } = resume;

  const langList = languages
    .map((l) => (typeof l === "string" ? l : l?.name || ""))
    .filter(Boolean);

  return (
    <div className="a4-paper font-sans text-zinc-800 px-14 py-12 space-y-6">
      <header className="pb-5 border-b border-zinc-300 flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight" style={{ color: accent }}>
            {personalInfo.fullName || "Your Name"}
          </h1>
          <ContactRow
            personalInfo={personalInfo}
            socialLinks={socialLinks}
            className="mt-2 text-[10.5px] text-zinc-500"
            separator=" / "
          />
        </div>
        {personalInfo.profileImage && (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.fullName || "Profile"}
            className="h-14 w-14 rounded-md object-cover grayscale opacity-90 shrink-0"
          />
        )}
      </header>

      {summary && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Summary
          </h2>
          <p className="col-span-9 text-[11px] leading-[1.65] text-zinc-700 whitespace-pre-line">
            {summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Experience
          </h2>
          <div className="col-span-9 space-y-4">
            {experience.map((exp, idx) => (
              <div key={exp._id || idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline gap-2">
                  <h3 className="text-[12px] font-semibold text-zinc-900">{exp.position}</h3>
                  <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                    {formatDateShort(exp.startDate)}
                    {(exp.startDate || exp.endDate || exp.currentlyWorking) && " — "}
                    {exp.currentlyWorking ? "Present" : formatDateShort(exp.endDate)}
                  </span>
                </div>
                <p className="text-[10.5px] text-zinc-500 mt-0.5">
                  {[exp.company, exp.location].filter(Boolean).join(", ")}
                </p>
                {exp.description && (
                  <p className="text-[11px] text-zinc-700 leading-[1.6] mt-1 whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
                {exp.achievements?.filter(Boolean).length > 0 && (
                  <ul className="mt-1 space-y-0.5 pl-4 list-disc text-[10.5px] text-zinc-700">
                    {exp.achievements.filter(Boolean).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Education
          </h2>
          <div className="col-span-9 space-y-2.5">
            {education.map((edu, idx) => (
              <div key={edu._id || idx} className="flex justify-between items-baseline gap-4">
                <div>
                  <h3 className="text-[11.5px] font-semibold text-zinc-900">
                    {edu.degree}
                    {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}
                  </h3>
                  <p className="text-[10.5px] text-zinc-500">
                    {edu.institution}
                    {edu.grade ? ` · ${edu.grade}` : ""}
                  </p>
                </div>
                <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                  {formatDateShort(edu.startDate)}
                  {(edu.startDate || edu.endDate) && " — "}
                  {formatDateShort(edu.endDate)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Skills
          </h2>
          <div className="col-span-9 space-y-1.5 text-[11px] text-zinc-700">
            {skills.map((group, idx) => (
              <p key={idx}>
                <span className="font-medium text-zinc-900">{group.category}: </span>
                {(group.items || []).filter(Boolean).join(", ")}
              </p>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Projects
          </h2>
          <div className="col-span-9 space-y-3">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx}>
                <h3 className="text-[11.5px] font-semibold text-zinc-900">{proj.name}</h3>
                {proj.description && (
                  <p className="text-[10.5px] text-zinc-700 leading-[1.55] mt-0.5 whitespace-pre-line">
                    {proj.description}
                  </p>
                )}
                {proj.technologies?.filter(Boolean).length > 0 && (
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    {proj.technologies.filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {certifications.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Certifications
          </h2>
          <div className="col-span-9 space-y-1 text-[10.5px] text-zinc-700">
            {certifications.map((cert, idx) => (
              <p key={cert._id || idx}>
                <span className="font-medium text-zinc-900">{cert.name}</span>
                {cert.organization ? ` · ${cert.organization}` : ""}
                {cert.issueDate ? ` · ${formatDateShort(cert.issueDate)}` : ""}
              </p>
            ))}
          </div>
        </section>
      )}

      {langList.length > 0 && (
        <section className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            Languages
          </h2>
          <p className="col-span-9 text-[10.5px] text-zinc-700">{langList.join(" · ")}</p>
        </section>
      )}

      {customSections.map((sec, idx) => (
        <section key={sec._id || idx} className="grid grid-cols-12 gap-4">
          <h2 className="col-span-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 pt-0.5">
            {sec.title}
          </h2>
          <p className="col-span-9 text-[10.5px] text-zinc-700 leading-[1.6] whitespace-pre-line">
            {sec.content}
          </p>
        </section>
      ))}
    </div>
  );
}

function CreativeTemplate({ resume, accent = "#7c3aed" }) {
  const {
    personalInfo = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    socialLinks = [],
    languages = [],
    customSections = [],
  } = resume;

  const langList = languages
    .map((l) => (typeof l === "string" ? l : l?.name || ""))
    .filter(Boolean);

  return (
    <div className="a4-paper font-sans text-slate-800 flex flex-col overflow-hidden">
      {/* Bold Editorial Band */}
      <header
        className="px-10 py-8 text-white flex items-center justify-between gap-6"
        style={{
          background: `linear-gradient(125deg, ${accent} 0%, ${accent}dd 65%, #312e81 100%)`,
        }}
      >
        <div className="min-w-0 flex-1">
          <h1 className="text-[33px] font-extrabold tracking-tight leading-tight">
            {personalInfo.fullName || "Your Name"}
          </h1>
          <ContactRow
            personalInfo={personalInfo}
            socialLinks={socialLinks}
            className="mt-3 text-[11px] text-white/90"
          />
        </div>
        {personalInfo.profileImage && (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.fullName || "Profile"}
            className="h-[88px] w-[88px] rounded-2xl object-cover border-4 border-white/30 shadow-lg shrink-0"
          />
        )}
      </header>

      <div className="px-10 py-7 space-y-6 flex-1">
        {summary && (
          <section className="rounded-xl p-4" style={{ backgroundColor: `${accent}0d` }}>
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5"
              style={{ color: accent }}
            >
              About Me
            </h2>
            <p className="text-[11.5px] text-slate-700 leading-[1.6] whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {experience.length > 0 && (
          <section>
            <h2
              className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-3"
              style={{ borderColor: accent, color: accent }}
            >
              Experience
            </h2>
            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div key={exp._id || idx} className="break-inside-avoid pl-3 border-l border-slate-200">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="text-[12.5px] font-bold text-slate-900">{exp.position}</h3>
                      <p className="text-[11px] font-semibold" style={{ color: accent }}>
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                    </div>
                    <span
                      className="text-[9.5px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
                      style={{ backgroundColor: `${accent}14`, color: accent }}
                    >
                      {formatDateShort(exp.startDate)}
                      {(exp.startDate || exp.endDate || exp.currentlyWorking) && " — "}
                      {exp.currentlyWorking ? "Present" : formatDateShort(exp.endDate)}
                    </span>
                  </div>
                  {exp.description && (
                    <p className="text-[11px] text-slate-700 leading-[1.55] mt-1.5 whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}
                  {exp.achievements?.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 space-y-1 pl-4 list-disc text-[11px] text-slate-700">
                      {exp.achievements.filter(Boolean).map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-12 gap-7">
          <div className="col-span-7 space-y-5">
            {projects.length > 0 && (
              <section>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-3"
                  style={{ borderColor: accent, color: accent }}
                >
                  Featured Projects
                </h2>
                <div className="space-y-3">
                  {projects.map((proj, idx) => (
                    <div
                      key={proj._id || idx}
                      className="p-3 rounded-lg border border-slate-200/80 break-inside-avoid"
                    >
                      <h3 className="text-[11.5px] font-bold text-slate-900">{proj.name}</h3>
                      {proj.description && (
                        <p className="text-[10.5px] text-slate-700 leading-relaxed mt-1 whitespace-pre-line">
                          {proj.description}
                        </p>
                      )}
                      {proj.technologies?.filter(Boolean).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {proj.technologies.filter(Boolean).map((tech, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.5 rounded-md text-[9.5px] font-medium"
                              style={{ backgroundColor: `${accent}14`, color: accent }}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {customSections.map((sec, idx) => (
              <section key={sec._id || idx}>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-2"
                  style={{ borderColor: accent, color: accent }}
                >
                  {sec.title}
                </h2>
                <p className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-line">
                  {sec.content}
                </p>
              </section>
            ))}
          </div>

          <div className="col-span-5 space-y-5">
            {skills.length > 0 && (
              <section>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-3"
                  style={{ borderColor: accent, color: accent }}
                >
                  Skills
                </h2>
                <div className="space-y-2.5">
                  {skills.map((group, idx) => (
                    <div key={idx}>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        {group.category}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(group.items || []).filter(Boolean).map((item, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-full text-[9.5px] font-medium border"
                            style={{
                              borderColor: `${accent}35`,
                              backgroundColor: `${accent}0a`,
                              color: accent,
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-2.5"
                  style={{ borderColor: accent, color: accent }}
                >
                  Education
                </h2>
                <div className="space-y-2.5">
                  {education.map((edu, idx) => (
                    <div key={edu._id || idx}>
                      <h3 className="text-[11px] font-bold text-slate-900">
                        {edu.degree}
                        {edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""}
                      </h3>
                      <p className="text-[10.5px] text-slate-600">{edu.institution}</p>
                      <p className="text-[9.5px] text-slate-500">
                        {formatDateShort(edu.startDate)}
                        {(edu.startDate || edu.endDate) && " — "}
                        {formatDateShort(edu.endDate)}
                        {edu.grade ? ` · ${edu.grade}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {certifications.length > 0 && (
              <section>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-2"
                  style={{ borderColor: accent, color: accent }}
                >
                  Certifications
                </h2>
                <div className="space-y-1.5 text-[10.5px]">
                  {certifications.map((cert, idx) => (
                    <p key={cert._id || idx}>
                      <span className="font-semibold text-slate-900">{cert.name}</span>
                      {cert.organization ? ` — ${cert.organization}` : ""}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {langList.length > 0 && (
              <section>
                <h2
                  className="text-[12px] font-extrabold uppercase tracking-[0.1em] pl-3 border-l-4 mb-2"
                  style={{ borderColor: accent, color: accent }}
                >
                  Languages
                </h2>
                <p className="text-[10.5px] text-slate-700">{langList.join(" · ")}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ExecutiveTemplate({ resume, accent = "#0f766e" }) {
  const {
    personalInfo = {},
    summary,
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    socialLinks = [],
    languages = [],
    customSections = [],
  } = resume;

  const langList = languages
    .map((l) => (typeof l === "string" ? l : l?.name || ""))
    .filter(Boolean);

  return (
    <div className="a4-paper font-serif text-slate-800 px-12 py-11 space-y-5">
      <header className="pb-5 border-b-2 flex items-center justify-between gap-6" style={{ borderColor: accent }}>
        <div className="flex-1">
          <h1
            className="text-[31px] font-bold tracking-[0.04em]"
            style={{ color: accent }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>
          <ContactRow
            personalInfo={personalInfo}
            socialLinks={socialLinks}
            className="mt-2 font-sans text-[10.5px] text-slate-600 tracking-wide"
            separator="•"
          />
        </div>
        {personalInfo.profileImage && (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.fullName || "Profile"}
            className="h-[72px] w-[72px] rounded-md object-cover border-2 shrink-0"
            style={{ borderColor: `${accent}50` }}
          />
        )}
      </header>

      {summary && (
        <section>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Executive Profile
          </h2>
          <p className="text-[11.5px] text-slate-700 leading-[1.68] whitespace-pre-line italic">
            {summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-3 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Leadership & Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp, idx) => (
              <div key={exp._id || idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline gap-4">
                  <h3 className="text-[12.5px] font-bold text-slate-900">{exp.position}</h3>
                  <span className="font-sans text-[10px] font-medium uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    {formatDateShort(exp.startDate)}
                    {(exp.startDate || exp.endDate || exp.currentlyWorking) && " — "}
                    {exp.currentlyWorking ? "Present" : formatDateShort(exp.endDate)}
                  </span>
                </div>
                <p className="text-[11px] font-semibold mt-0.5" style={{ color: accent }}>
                  {[exp.company, exp.location, exp.employmentType].filter(Boolean).join(" | ")}
                </p>
                {exp.description && (
                  <p className="text-[11px] text-slate-700 leading-[1.6] mt-1 whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
                {exp.achievements?.filter(Boolean).length > 0 && (
                  <ul className="mt-1.5 space-y-1 pl-5 list-disc text-[11px] text-slate-700 leading-[1.55]">
                    {exp.achievements.filter(Boolean).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2.5 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Academic Credentials
          </h2>
          <div className="space-y-2.5">
            {education.map((edu, idx) => (
              <div key={edu._id || idx} className="flex justify-between items-baseline gap-4">
                <div>
                  <h3 className="text-[11.5px] font-bold text-slate-900">
                    {edu.degree}
                    {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ""}
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    {edu.institution}
                    {edu.grade ? ` — ${edu.grade}` : ""}
                  </p>
                </div>
                <span className="font-sans text-[10px] text-slate-500 whitespace-nowrap">
                  {formatDateShort(edu.startDate)}
                  {(edu.startDate || edu.endDate) && " — "}
                  {formatDateShort(edu.endDate)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Strategic Expertise
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[11px]">
            {skills.map((group, idx) => (
              <p key={idx}>
                <span className="font-bold text-slate-900">{group.category}: </span>
                <span className="text-slate-700">
                  {(group.items || []).filter(Boolean).join(", ")}
                </span>
              </p>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2.5 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Key Initiatives & Projects
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx}>
                <h3 className="text-[11.5px] font-bold text-slate-900">{proj.name}</h3>
                {proj.description && (
                  <p className="text-[11px] text-slate-700 leading-[1.55] whitespace-pre-line">
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {(certifications.length > 0 || langList.length > 0) && (
        <div className="grid grid-cols-2 gap-6">
          {certifications.length > 0 && (
            <section>
              <h2
                className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
                style={{ color: accent, borderColor: `${accent}40` }}
              >
                Certifications
              </h2>
              <div className="space-y-1 text-[10.5px]">
                {certifications.map((cert, idx) => (
                  <p key={cert._id || idx}>
                    <span className="font-bold text-slate-900">{cert.name}</span>
                    {cert.organization ? ` — ${cert.organization}` : ""}
                  </p>
                ))}
              </div>
            </section>
          )}
          {langList.length > 0 && (
            <section>
              <h2
                className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
                style={{ color: accent, borderColor: `${accent}40` }}
              >
                Languages
              </h2>
              <p className="text-[11px] text-slate-700">{langList.join(" • ")}</p>
            </section>
          )}
        </div>
      )}

      {customSections.map((sec, idx) => (
        <section key={sec._id || idx}>
          <h2
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            {sec.title}
          </h2>
          <p className="text-[11px] text-slate-700 leading-[1.6] whitespace-pre-line">
            {sec.content}
          </p>
        </section>
      ))}
    </div>
  );
}

export default function ResumeRenderer({ resume, templateId, accentColor }) {
  if (!resume) return null;
  const activeTemplate = templateId || resume.templateId || "modern";

  switch (activeTemplate) {
    case "professional":
      return <ProfessionalTemplate resume={resume} accent={accentColor || "#1e293b"} />;
    case "minimal":
      return <MinimalTemplate resume={resume} accent={accentColor || "#3f3f46"} />;
    case "creative":
      return <CreativeTemplate resume={resume} accent={accentColor || "#7c3aed"} />;
    case "executive":
      return <ExecutiveTemplate resume={resume} accent={accentColor || "#0f766e"} />;
    case "modern":
    default:
      return <ModernTemplate resume={resume} accent={accentColor || "#2563eb"} />;
  }
}
