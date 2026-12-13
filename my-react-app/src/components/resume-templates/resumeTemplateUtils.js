export const RESUME_TEMPLATE_OPTIONS = [
  {
    id: "classic",
    name: "ATS Classic",
    description: "Traditional single-column layout",
  },
  {
    id: "modern",
    name: "Modern Professional",
    description: "Bold accented header & section bars",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean typography & generous spacing",
  },
  {
    id: "compact",
    name: "Compact",
    description: "Space-efficient for dense profiles",
  },
  {
    id: "timeline",
    name: "Modern Timeline",
    description: "Two-column layout with timeline markers",
  },
];

const VALID_TEMPLATE_IDS = new Set(
  RESUME_TEMPLATE_OPTIONS.map((option) => option.id)
);

export function normalizeTemplate(value) {
  if (typeof value === "string" && VALID_TEMPLATE_IDS.has(value)) {
    return value;
  }
  return "classic";
}

export function getTemplateLabel(templateId) {
  const found = RESUME_TEMPLATE_OPTIONS.find((item) => item.id === templateId);
  return found ? found.name : "ATS Classic";
}

function hasAnyValue(obj, keys) {
  return keys.some((key) => Boolean(obj[key]?.trim()));
}

export function formatLinkLabel(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

export function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function prepareResumeViewData(resume) {
  const filledEducation = resume.education.filter((edu) =>
    hasAnyValue(edu, [
      "college",
      "degree",
      "fieldOfStudy",
      "startYear",
      "graduationYear",
      "cgpa",
    ])
  );
  const filledExperience = resume.experience.filter((exp) =>
    hasAnyValue(exp, [
      "jobTitle",
      "company",
      "location",
      "startDate",
      "endDate",
      "description",
    ])
  );
  const filledProjects = resume.projects.filter((proj) =>
    hasAnyValue(proj, [
      "name",
      "technologies",
      "description",
      "githubUrl",
      "liveUrl",
    ])
  );
  const filledCertifications = resume.certifications.filter((cert) =>
    hasAnyValue(cert, ["name", "issuer", "issueDate", "credentialUrl"])
  );
  const filledAchievements = resume.achievements.filter((ach) =>
    Boolean(ach.text.trim())
  );

  const contactItems = [
    resume.personal.email.trim() && {
      key: "email",
      text: resume.personal.email.trim(),
    },
    resume.personal.phone.trim() && {
      key: "phone",
      text: resume.personal.phone.trim(),
    },
    resume.personal.location.trim() && {
      key: "location",
      text: resume.personal.location.trim(),
    },
    resume.personal.linkedin.trim() && {
      key: "linkedin",
      text: formatLinkLabel(resume.personal.linkedin.trim()),
      href: normalizeUrl(resume.personal.linkedin),
    },
    resume.personal.github.trim() && {
      key: "github",
      text: formatLinkLabel(resume.personal.github.trim()),
      href: normalizeUrl(resume.personal.github),
    },
    resume.personal.portfolio.trim() && {
      key: "portfolio",
      text: formatLinkLabel(resume.personal.portfolio.trim()),
      href: normalizeUrl(resume.personal.portfolio),
    },
  ].filter(Boolean);

  const hasPersonalContent =
    Boolean(resume.personal.fullName.trim()) ||
    Boolean(resume.personal.title.trim()) ||
    contactItems.length > 0;
  const hasSummaryContent = Boolean(resume.summary.trim());
  const hasSkillsContent = resume.skills.length > 0;

  const hasAnyPreviewContent =
    hasPersonalContent ||
    hasSummaryContent ||
    filledEducation.length > 0 ||
    filledExperience.length > 0 ||
    filledProjects.length > 0 ||
    hasSkillsContent ||
    filledCertifications.length > 0 ||
    filledAchievements.length > 0;

  return {
    personal: resume.personal,
    summary: resume.summary.trim(),
    skills: resume.skills,
    contactItems,
    filledEducation,
    filledExperience,
    filledProjects,
    filledCertifications,
    filledAchievements,
    hasPersonalContent,
    hasSummaryContent,
    hasSkillsContent,
    hasAnyPreviewContent,
  };
}
