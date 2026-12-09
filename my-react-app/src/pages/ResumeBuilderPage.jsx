import { useEffect, useRef, useState } from "react";
import {
  AlignLeft,
  ArrowLeft,
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  FolderGit2,
  GraduationCap,
  Plus,
  Save,
  Trash2,
  Trophy,
  User,
  Wrench,
  X,
} from "lucide-react";
import { api } from "../api";

let nextEntryId = 1;
const createId = (prefix) => `${prefix}-${nextEntryId++}`;

const createEmptyEducation = () => ({
  id: createId("edu"),
  college: "",
  degree: "",
  fieldOfStudy: "",
  startYear: "",
  graduationYear: "",
  cgpa: "",
});

const createEmptyExperience = () => ({
  id: createId("exp"),
  jobTitle: "",
  company: "",
  location: "",
  startDate: "",
  endDate: "",
  description: "",
});

const createEmptyProject = () => ({
  id: createId("proj"),
  name: "",
  technologies: "",
  description: "",
  githubUrl: "",
  liveUrl: "",
});

const createEmptyCertification = () => ({
  id: createId("cert"),
  name: "",
  issuer: "",
  issueDate: "",
  credentialUrl: "",
});

const createEmptyAchievement = () => ({
  id: createId("ach"),
  text: "",
});

const INITIAL_OPEN_SECTIONS = {
  personal: true,
  summary: true,
  education: true,
  experience: false,
  projects: false,
  skills: false,
  certifications: false,
  achievements: false,
};

function createEmptyResumeState() {
  return {
    personal: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      title: "",
      linkedin: "",
      github: "",
      portfolio: "",
    },
    summary: "",
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: [],
    achievements: [],
  };
}

function mapProfileToState(profile) {
  const hasEdu = Boolean(
    profile?.college ||
      profile?.degree ||
      profile?.fieldOfStudy ||
      profile?.graduationYear
  );
  const hasExp = Boolean(
    profile?.currentTitle ||
      profile?.currentOrganization ||
      profile?.yearsExperience
  );

  return {
    personal: {
      fullName: profile?.name || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
      title: profile?.headline || "",
      linkedin: "",
      github: "",
      portfolio: "",
    },
    summary: profile?.professionalSummary || "",
    education: hasEdu
      ? [
          {
            id: createId("edu"),
            college: profile?.college || "",
            degree: profile?.degree || "",
            fieldOfStudy: profile?.fieldOfStudy || "",
            startYear: "",
            graduationYear: profile?.graduationYear || "",
            cgpa: "",
          },
        ]
      : [],
    experience: hasExp
      ? [
          {
            id: createId("exp"),
            jobTitle: profile?.currentTitle || "",
            company: profile?.currentOrganization || "",
            location: profile?.location || "",
            startDate: "",
            endDate: "",
            description: profile?.yearsExperience
              ? `Experience: ${profile.yearsExperience}`
              : "",
          },
        ]
      : [],
    projects: [],
    skills: [],
    certifications: [],
    achievements: [],
  };
}

function mapApiResumeToState(saved) {
  return {
    personal: {
      fullName: saved?.fullName || "",
      email: saved?.email || "",
      phone: saved?.phone || "",
      location: saved?.location || "",
      title: saved?.professionalTitle || "",
      linkedin: saved?.linkedin || "",
      github: saved?.github || "",
      portfolio: saved?.portfolio || "",
    },
    summary: saved?.professionalSummary || "",
    education: Array.isArray(saved?.education)
      ? saved.education.map((edu) => ({
          id: createId("edu"),
          college: edu?.college || "",
          degree: edu?.degree || "",
          fieldOfStudy: edu?.fieldOfStudy || "",
          startYear: edu?.startYear || "",
          graduationYear: edu?.graduationYear || "",
          cgpa: edu?.cgpa || "",
        }))
      : [],
    experience: Array.isArray(saved?.experience)
      ? saved.experience.map((exp) => ({
          id: createId("exp"),
          jobTitle: exp?.title || "",
          company: exp?.company || "",
          location: exp?.location || "",
          startDate: exp?.startDate || "",
          endDate: exp?.endDate || "",
          description: exp?.description || "",
        }))
      : [],
    projects: Array.isArray(saved?.projects)
      ? saved.projects.map((proj) => ({
          id: createId("proj"),
          name: proj?.name || "",
          technologies: proj?.technologies || "",
          description: proj?.description || "",
          githubUrl: proj?.githubUrl || "",
          liveUrl: proj?.liveUrl || "",
        }))
      : [],
    skills: Array.isArray(saved?.skills)
      ? saved.skills.filter((s) => typeof s === "string" && s.trim())
      : [],
    certifications: Array.isArray(saved?.certifications)
      ? saved.certifications.map((cert) => ({
          id: createId("cert"),
          name: cert?.name || "",
          issuer: cert?.organization || "",
          issueDate: cert?.issueDate || "",
          credentialUrl: cert?.credentialUrl || "",
        }))
      : [],
    achievements: Array.isArray(saved?.achievements)
      ? saved.achievements.map((ach) => ({
          id: createId("ach"),
          text: typeof ach === "string" ? ach : ach?.text || "",
        }))
      : [],
  };
}

function mapStateToPayload(resume) {
  return {
    fullName: resume.personal.fullName,
    email: resume.personal.email,
    phone: resume.personal.phone,
    location: resume.personal.location,
    professionalTitle: resume.personal.title,
    linkedin: resume.personal.linkedin,
    github: resume.personal.github,
    portfolio: resume.personal.portfolio,
    professionalSummary: resume.summary,
    education: resume.education.map((edu) => ({
      college: edu.college,
      degree: edu.degree,
      fieldOfStudy: edu.fieldOfStudy,
      startYear: edu.startYear,
      graduationYear: edu.graduationYear,
      cgpa: edu.cgpa,
    })),
    experience: resume.experience.map((exp) => ({
      title: exp.jobTitle,
      company: exp.company,
      location: exp.location,
      startDate: exp.startDate,
      endDate: exp.endDate,
      description: exp.description,
    })),
    projects: resume.projects.map((proj) => ({
      name: proj.name,
      technologies: proj.technologies,
      description: proj.description,
      githubUrl: proj.githubUrl,
      liveUrl: proj.liveUrl,
    })),
    skills: resume.skills,
    certifications: resume.certifications.map((cert) => ({
      name: cert.name,
      organization: cert.issuer,
      issueDate: cert.issueDate,
      credentialUrl: cert.credentialUrl,
    })),
    achievements: resume.achievements.map((ach) => ach.text),
  };
}

function hasAnyValue(obj, keys) {
  return keys.some((key) => Boolean(obj[key]?.trim()));
}

function formatLinkLabel(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function ResumeBuilderPage({ go }) {
  const [resume, setResume] = useState(createEmptyResumeState);
  const [openSections, setOpenSections] = useState(INITIAL_OPEN_SECTIONS);
  const [skillInput, setSkillInput] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);
  const [profilePrefilled, setProfilePrefilled] = useState(false);
  const editedByUserRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadInitialResume() {
      try {
        const data = await api("/api/resume");
        if (!active) return;

        if (data?.resume) {
          if (!editedByUserRef.current) {
            setResume(mapApiResumeToState(data.resume));
          }
          setProfilePrefilled(false);
          return;
        }

        try {
          const profileData = await api("/api/candidate/profile");
          if (!active || !profileData?.user || editedByUserRef.current) return;
          setResume(mapProfileToState(profileData.user));
          setProfilePrefilled(true);
        } catch {
          // Resume Builder remains usable with empty fields if profile loading fails.
        }
      } catch {
        if (active) {
          setSaveFeedback({
            type: "error",
            text: "Could not load your saved resume. You can still edit below.",
          });
        }
      } finally {
        if (active) setLoadingInitial(false);
      }
    }

    loadInitialResume();
    return () => {
      active = false;
    };
  }, []);

  const markEdited = () => {
    editedByUserRef.current = true;
    setSaveFeedback(null);
  };

  const handleSaveResume = async () => {
    if (saving || loadingInitial) return;
    setSaving(true);
    setSaveFeedback(null);
    try {
      await api("/api/resume", {
        method: "PUT",
        body: mapStateToPayload(resume),
      });
      setProfilePrefilled(false);
      setSaveFeedback({
        type: "success",
        text: "Resume saved successfully.",
      });
    } catch {
      setSaveFeedback({
        type: "error",
        text: "Unable to save resume. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = () => {
    const previousTitle = document.title;
    const candidateName = resume.personal.fullName.trim();
    document.title = candidateName
      ? `${candidateName} - Resume`
      : "Resume - CareerHub";

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restoreTitle);
    };
    window.addEventListener("afterprint", restoreTitle);

    try {
      window.print();
    } finally {
      setTimeout(restoreTitle, 300);
    }
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updatePersonal = (field, value) => {
    markEdited();
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const updateSummary = (value) => {
    markEdited();
    setResume((prev) => ({ ...prev, summary: value }));
  };

  const addItem = (section, factory) => {
    markEdited();
    setOpenSections((prev) => ({ ...prev, [section]: true }));
    setResume((prev) => ({
      ...prev,
      [section]: [...prev[section], factory()],
    }));
  };

  const updateItem = (section, id, field, value) => {
    markEdited();
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeItem = (section, id) => {
    markEdited();
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }));
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    const candidates = trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    markEdited();
    setResume((prev) => {
      const existingLower = new Set(prev.skills.map((s) => s.toLowerCase()));
      const additions = [];
      for (const skill of candidates) {
        if (!existingLower.has(skill.toLowerCase())) {
          existingLower.add(skill.toLowerCase());
          additions.push(skill);
        }
      }
      return additions.length > 0
        ? { ...prev, skills: [...prev.skills, ...additions] }
        : prev;
    });
    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    markEdited();
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  // Filtered non-empty entries for Live Preview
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

  return (
    <div className="rb-shell">
      {/* Page Header */}
      <header className="rb-header-card">
        <div className="rb-header-left">
          <button
            type="button"
            className="rb-back-btn"
            onClick={() => go("/profile")}
          >
            <ArrowLeft size={15} />
            <span>Back to Profile</span>
          </button>
          <div>
            <span className="rb-eyebrow">Prepzone · Resume Workspace</span>
            <h1 className="rb-title">Build Your Resume</h1>
            <p className="rb-subtitle">
              Create a professional, ATS-friendly resume and preview your changes
              in real time.
            </p>
          </div>
        </div>
        <div className="rb-header-badge">
          <FileText size={15} />
          <span>ATS Classic Template</span>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="rb-workspace">
        {/* LEFT COLUMN — Resume Editor */}
        <section className="rb-editor-col" aria-label="Resume Editor">
          <div className="rb-editor-bar">
            <div className="rb-editor-bar-info">
              <strong>Resume Editor</strong>
              <span>Changes appear instantly in the live preview</span>
            </div>
            <div className="rb-editor-actions">
              <button
                type="button"
                className="rb-btn-secondary"
                onClick={handleSaveResume}
                disabled={saving || loadingInitial}
              >
                <Save size={15} />
                <span>{saving ? "Saving..." : "Save Resume"}</span>
              </button>
              <button
                type="button"
                className="rb-btn-primary"
                onClick={handleDownloadPdf}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {saveFeedback && (
            <div
              className={`rb-notice ${
                saveFeedback.type === "success"
                  ? "rb-notice-success"
                  : "rb-notice-error"
              }`}
              role="status"
            >
              <span>{saveFeedback.text}</span>
            </div>
          )}

          {profilePrefilled && (
            <div className="rb-notice">
              <span>
                Relevant details from your CareerHub profile have been
                pre-filled below. You can freely edit them here.
              </span>
            </div>
          )}

          {/* 1. Personal Information */}
          <AccordionSection
            icon={<User size={18} />}
            title="Personal Information"
            subtitle="Name, role title, contact details, and profile links"
            isOpen={openSections.personal}
            onToggle={() => toggleSection("personal")}
          >
            <div className="rb-field-grid">
              <Field
                label="Full Name"
                value={resume.personal.fullName}
                onChange={(v) => updatePersonal("fullName", v)}
                placeholder="e.g. Aarav Sharma"
              />
              <Field
                label="Professional Title"
                value={resume.personal.title}
                onChange={(v) => updatePersonal("title", v)}
                placeholder="e.g. Full-Stack Developer"
              />
              <Field
                label="Email"
                type="email"
                value={resume.personal.email}
                onChange={(v) => updatePersonal("email", v)}
                placeholder="e.g. aarav@example.com"
              />
              <Field
                label="Phone"
                type="tel"
                value={resume.personal.phone}
                onChange={(v) => updatePersonal("phone", v)}
                placeholder="e.g. +91 98765 43210"
              />
              <Field
                label="Location"
                value={resume.personal.location}
                onChange={(v) => updatePersonal("location", v)}
                placeholder="e.g. Bengaluru, India"
              />
              <Field
                label="LinkedIn URL"
                value={resume.personal.linkedin}
                onChange={(v) => updatePersonal("linkedin", v)}
                placeholder="https://linkedin.com/in/username"
              />
              <Field
                label="GitHub URL"
                value={resume.personal.github}
                onChange={(v) => updatePersonal("github", v)}
                placeholder="https://github.com/username"
              />
              <Field
                label="Portfolio URL"
                value={resume.personal.portfolio}
                onChange={(v) => updatePersonal("portfolio", v)}
                placeholder="https://yourportfolio.dev"
              />
            </div>
          </AccordionSection>

          {/* 2. Professional Summary */}
          <AccordionSection
            icon={<AlignLeft size={18} />}
            title="Professional Summary"
            subtitle="A concise overview of your background and career focus"
            isOpen={openSections.summary}
            onToggle={() => toggleSection("summary")}
          >
            <div className="rb-field-grid">
              <div className="rb-field rb-full">
                <label className="rb-label" htmlFor="rb-summary-input">
                  Summary
                </label>
                <textarea
                  id="rb-summary-input"
                  className="rb-textarea"
                  maxLength={1000}
                  value={resume.summary}
                  onChange={(e) => updateSummary(e.target.value)}
                  placeholder="Write 2–4 sentences highlighting your core strengths, technical skills, and key accomplishments."
                />
                <div className="rb-helper-row">
                  <span>Keep it clear and tailored to your target role.</span>
                  <span>{resume.summary.length}/1000</span>
                </div>
              </div>
            </div>
          </AccordionSection>

          {/* 3. Education */}
          <AccordionSection
            icon={<GraduationCap size={18} />}
            title="Education"
            subtitle="Academic degrees, institutions, and grades"
            count={resume.education.length}
            isOpen={openSections.education}
            onToggle={() => toggleSection("education")}
          >
            {resume.education.length === 0 ? (
              <div className="rb-empty-hint">
                No education entries added yet. Click below to add your degree.
              </div>
            ) : (
              <div className="rb-entries-list">
                {resume.education.map((edu, index) => (
                  <div className="rb-entry-card" key={edu.id}>
                    <div className="rb-entry-head">
                      <span className="rb-entry-title">
                        Education #{index + 1}
                      </span>
                      <button
                        type="button"
                        className="rb-remove-btn"
                        onClick={() => removeItem("education", edu.id)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="rb-field-grid">
                      <Field
                        label="College / University"
                        full
                        value={edu.college}
                        onChange={(v) =>
                          updateItem("education", edu.id, "college", v)
                        }
                        placeholder="e.g. National Institute of Technology"
                      />
                      <Field
                        label="Degree"
                        value={edu.degree}
                        onChange={(v) =>
                          updateItem("education", edu.id, "degree", v)
                        }
                        placeholder="e.g. B.Tech"
                      />
                      <Field
                        label="Field of Study"
                        value={edu.fieldOfStudy}
                        onChange={(v) =>
                          updateItem("education", edu.id, "fieldOfStudy", v)
                        }
                        placeholder="e.g. Computer Science"
                      />
                      <Field
                        label="Start Year"
                        value={edu.startYear}
                        onChange={(v) =>
                          updateItem("education", edu.id, "startYear", v)
                        }
                        placeholder="e.g. 2022"
                      />
                      <Field
                        label="Graduation Year"
                        value={edu.graduationYear}
                        onChange={(v) =>
                          updateItem("education", edu.id, "graduationYear", v)
                        }
                        placeholder="e.g. 2026"
                      />
                      <Field
                        label="CGPA"
                        value={edu.cgpa}
                        onChange={(v) =>
                          updateItem("education", edu.id, "cgpa", v)
                        }
                        placeholder="e.g. 8.7 / 10"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="rb-add-btn"
              onClick={() => addItem("education", createEmptyEducation)}
            >
              <Plus size={15} />
              <span>+ Add Education</span>
            </button>
          </AccordionSection>

          {/* 4. Experience */}
          <AccordionSection
            icon={<Briefcase size={18} />}
            title="Experience"
            subtitle="Internships, full-time roles, and relevant work"
            count={resume.experience.length}
            isOpen={openSections.experience}
            onToggle={() => toggleSection("experience")}
          >
            {resume.experience.length === 0 ? (
              <div className="rb-empty-hint">
                No experience entries added yet. Add internships or jobs below.
              </div>
            ) : (
              <div className="rb-entries-list">
                {resume.experience.map((exp, index) => (
                  <div className="rb-entry-card" key={exp.id}>
                    <div className="rb-entry-head">
                      <span className="rb-entry-title">
                        Experience #{index + 1}
                      </span>
                      <button
                        type="button"
                        className="rb-remove-btn"
                        onClick={() => removeItem("experience", exp.id)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="rb-field-grid">
                      <Field
                        label="Job / Internship Title"
                        value={exp.jobTitle}
                        onChange={(v) =>
                          updateItem("experience", exp.id, "jobTitle", v)
                        }
                        placeholder="e.g. Software Engineering Intern"
                      />
                      <Field
                        label="Company"
                        value={exp.company}
                        onChange={(v) =>
                          updateItem("experience", exp.id, "company", v)
                        }
                        placeholder="e.g. Acme Tech"
                      />
                      <Field
                        label="Location"
                        value={exp.location}
                        onChange={(v) =>
                          updateItem("experience", exp.id, "location", v)
                        }
                        placeholder="e.g. Remote / Hyderabad"
                      />
                      <Field
                        label="Start Date"
                        value={exp.startDate}
                        onChange={(v) =>
                          updateItem("experience", exp.id, "startDate", v)
                        }
                        placeholder="e.g. May 2025"
                      />
                      <Field
                        label="End Date"
                        value={exp.endDate}
                        onChange={(v) =>
                          updateItem("experience", exp.id, "endDate", v)
                        }
                        placeholder="e.g. Aug 2025 or Present"
                      />
                      <div className="rb-field rb-full">
                        <label className="rb-label">Description</label>
                        <textarea
                          className="rb-textarea"
                          value={exp.description}
                          onChange={(e) =>
                            updateItem(
                              "experience",
                              exp.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Describe your impact, technologies used, and measurable results."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="rb-add-btn"
              onClick={() => addItem("experience", createEmptyExperience)}
            >
              <Plus size={15} />
              <span>+ Add Experience</span>
            </button>
          </AccordionSection>

          {/* 5. Projects */}
          <AccordionSection
            icon={<FolderGit2 size={18} />}
            title="Projects"
            subtitle="Academic, personal, or hackathon builds"
            count={resume.projects.length}
            isOpen={openSections.projects}
            onToggle={() => toggleSection("projects")}
          >
            {resume.projects.length === 0 ? (
              <div className="rb-empty-hint">
                No projects added yet. Showcase your best technical work below.
              </div>
            ) : (
              <div className="rb-entries-list">
                {resume.projects.map((proj, index) => (
                  <div className="rb-entry-card" key={proj.id}>
                    <div className="rb-entry-head">
                      <span className="rb-entry-title">
                        Project #{index + 1}
                      </span>
                      <button
                        type="button"
                        className="rb-remove-btn"
                        onClick={() => removeItem("projects", proj.id)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="rb-field-grid">
                      <Field
                        label="Project Name"
                        value={proj.name}
                        onChange={(v) =>
                          updateItem("projects", proj.id, "name", v)
                        }
                        placeholder="e.g. CareerHub Job Portal"
                      />
                      <Field
                        label="Technologies Used"
                        value={proj.technologies}
                        onChange={(v) =>
                          updateItem("projects", proj.id, "technologies", v)
                        }
                        placeholder="e.g. React, Node.js, MongoDB"
                      />
                      <Field
                        label="GitHub URL"
                        value={proj.githubUrl}
                        onChange={(v) =>
                          updateItem("projects", proj.id, "githubUrl", v)
                        }
                        placeholder="https://github.com/username/project"
                      />
                      <Field
                        label="Live Demo URL"
                        value={proj.liveUrl}
                        onChange={(v) =>
                          updateItem("projects", proj.id, "liveUrl", v)
                        }
                        placeholder="https://project-demo.vercel.app"
                      />
                      <div className="rb-field rb-full">
                        <label className="rb-label">Description</label>
                        <textarea
                          className="rb-textarea"
                          value={proj.description}
                          onChange={(e) =>
                            updateItem(
                              "projects",
                              proj.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Summarize what you built, architecture choices, and outcomes."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="rb-add-btn"
              onClick={() => addItem("projects", createEmptyProject)}
            >
              <Plus size={15} />
              <span>+ Add Project</span>
            </button>
          </AccordionSection>

          {/* 6. Skills */}
          <AccordionSection
            icon={<Wrench size={18} />}
            title="Skills"
            subtitle="Technical languages, frameworks, and tools"
            count={resume.skills.length}
            isOpen={openSections.skills}
            onToggle={() => toggleSection("skills")}
          >
            <div className="rb-skill-input-row">
              <input
                type="text"
                className="rb-input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill (or comma-separated list) and press Enter"
                aria-label="Add skill"
              />
              <button
                type="button"
                className="rb-skill-add-btn"
                onClick={addSkill}
              >
                + Add Skill
              </button>
            </div>
            {resume.skills.length === 0 ? (
              <div className="rb-empty-hint">
                No skills added yet. Add skills like React, JavaScript, Python,
                or SQL above.
              </div>
            ) : (
              <div className="rb-skills-chips">
                {resume.skills.map((skill) => (
                  <span className="rb-skill-chip" key={skill}>
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </AccordionSection>

          {/* 7. Certifications */}
          <AccordionSection
            icon={<Award size={18} />}
            title="Certifications"
            subtitle="Verified courses, credentials, and licenses"
            count={resume.certifications.length}
            isOpen={openSections.certifications}
            onToggle={() => toggleSection("certifications")}
          >
            {resume.certifications.length === 0 ? (
              <div className="rb-empty-hint">
                No certifications added yet. Click below to add a credential.
              </div>
            ) : (
              <div className="rb-entries-list">
                {resume.certifications.map((cert, index) => (
                  <div className="rb-entry-card" key={cert.id}>
                    <div className="rb-entry-head">
                      <span className="rb-entry-title">
                        Certification #{index + 1}
                      </span>
                      <button
                        type="button"
                        className="rb-remove-btn"
                        onClick={() => removeItem("certifications", cert.id)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="rb-field-grid">
                      <Field
                        label="Certification Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateItem("certifications", cert.id, "name", v)
                        }
                        placeholder="e.g. AWS Certified Cloud Practitioner"
                      />
                      <Field
                        label="Issuing Organization"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateItem("certifications", cert.id, "issuer", v)
                        }
                        placeholder="e.g. Amazon Web Services"
                      />
                      <Field
                        label="Issue Date"
                        value={cert.issueDate}
                        onChange={(v) =>
                          updateItem("certifications", cert.id, "issueDate", v)
                        }
                        placeholder="e.g. Jan 2026"
                      />
                      <Field
                        label="Credential URL"
                        value={cert.credentialUrl}
                        onChange={(v) =>
                          updateItem(
                            "certifications",
                            cert.id,
                            "credentialUrl",
                            v
                          )
                        }
                        placeholder="https://credential.example.com/id"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="rb-add-btn"
              onClick={() =>
                addItem("certifications", createEmptyCertification)
              }
            >
              <Plus size={15} />
              <span>+ Add Certification</span>
            </button>
          </AccordionSection>

          {/* 8. Achievements */}
          <AccordionSection
            icon={<Trophy size={18} />}
            title="Achievements"
            subtitle="Hackathon wins, awards, scholarships, and honors"
            count={resume.achievements.length}
            isOpen={openSections.achievements}
            onToggle={() => toggleSection("achievements")}
          >
            {resume.achievements.length === 0 ? (
              <div className="rb-empty-hint">
                No achievements added yet. Highlight awards or competition ranks
                below.
              </div>
            ) : (
              <div className="rb-entries-list">
                {resume.achievements.map((ach, index) => (
                  <div className="rb-entry-card" key={ach.id}>
                    <div className="rb-entry-head">
                      <span className="rb-entry-title">
                        Achievement #{index + 1}
                      </span>
                      <button
                        type="button"
                        className="rb-remove-btn"
                        onClick={() => removeItem("achievements", ach.id)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="rb-field-grid">
                      <div className="rb-field rb-full">
                        <label className="rb-label">Achievement Detail</label>
                        <input
                          type="text"
                          className="rb-input"
                          value={ach.text}
                          onChange={(e) =>
                            updateItem(
                              "achievements",
                              ach.id,
                              "text",
                              e.target.value
                            )
                          }
                          placeholder="e.g. Finalist at Smart India Hackathon 2025 among 500+ teams"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="rb-add-btn"
              onClick={() => addItem("achievements", createEmptyAchievement)}
            >
              <Plus size={15} />
              <span>+ Add Achievement</span>
            </button>
          </AccordionSection>
        </section>

        {/* RIGHT COLUMN — Live A4 Resume Preview */}
        <aside className="rb-preview-col" aria-label="Live Resume Preview">
          <div className="rb-preview-frame">
            <div className="rb-preview-meta">
              <span className="rb-preview-label">
                <span className="rb-live-dot" />
                Live Resume Preview
              </span>
              <span className="rb-template-tag">ATS Classic · A4</span>
            </div>

            <div className="rb-sheet">
              {!hasAnyPreviewContent ? (
                <div className="rb-sheet-empty">
                  <FileText size={32} />
                  <h3>Your resume preview is ready</h3>
                  <p>
                    Start filling out sections on the left to see your
                    ATS-friendly resume take shape in real time.
                  </p>
                </div>
              ) : (
                <>
                  {hasPersonalContent && (
                    <div className="rb-doc-header">
                      {resume.personal.fullName.trim() && (
                        <h2 className="rb-doc-name">
                          {resume.personal.fullName.trim()}
                        </h2>
                      )}
                      {resume.personal.title.trim() && (
                        <p className="rb-doc-role">
                          {resume.personal.title.trim()}
                        </p>
                      )}
                      {contactItems.length > 0 && (
                        <div className="rb-doc-contact">
                          {contactItems.map((item) => (
                            <span key={item.key}>
                              {item.href ? (
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {item.text}
                                </a>
                              ) : (
                                item.text
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {hasSummaryContent && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">
                        Professional Summary
                      </h3>
                      <p className="rb-doc-summary">{resume.summary.trim()}</p>
                    </section>
                  )}

                  {filledEducation.length > 0 && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Education</h3>
                      <div className="rb-doc-list">
                        {filledEducation.map((edu) => {
                          const degreeLine = [
                            edu.degree.trim(),
                            edu.fieldOfStudy.trim(),
                          ]
                            .filter(Boolean)
                            .join(" in ");
                          const dateLine = [
                            edu.startYear.trim(),
                            edu.graduationYear.trim(),
                          ]
                            .filter(Boolean)
                            .join(" – ");
                          return (
                            <div className="rb-doc-entry" key={edu.id}>
                              <div className="rb-doc-item-head">
                                <span className="rb-doc-item-title">
                                  {edu.college.trim() || degreeLine}
                                </span>
                                {dateLine && (
                                  <span className="rb-doc-item-date">
                                    {dateLine}
                                  </span>
                                )}
                              </div>
                              {(edu.college.trim() && degreeLine) ||
                              edu.cgpa.trim() ? (
                                <div className="rb-doc-item-sub">
                                  {[
                                    edu.college.trim() ? degreeLine : "",
                                    edu.cgpa.trim()
                                      ? `CGPA: ${edu.cgpa.trim()}`
                                      : "",
                                  ]
                                    .filter(Boolean)
                                    .join(" | ")}
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {filledExperience.length > 0 && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Experience</h3>
                      <div className="rb-doc-list">
                        {filledExperience.map((exp) => {
                          const dateLine = [
                            exp.startDate.trim(),
                            exp.endDate.trim(),
                          ]
                            .filter(Boolean)
                            .join(" – ");
                          const subLine = [
                            exp.company.trim(),
                            exp.location.trim(),
                          ]
                            .filter(Boolean)
                            .join(" • ");
                          return (
                            <div className="rb-doc-entry" key={exp.id}>
                              <div className="rb-doc-item-head">
                                <span className="rb-doc-item-title">
                                  {exp.jobTitle.trim() || exp.company.trim()}
                                </span>
                                {dateLine && (
                                  <span className="rb-doc-item-date">
                                    {dateLine}
                                  </span>
                                )}
                              </div>
                              {subLine && (
                                <div className="rb-doc-item-sub">{subLine}</div>
                              )}
                              {exp.description.trim() && (
                                <p className="rb-doc-item-desc">
                                  {exp.description.trim()}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {filledProjects.length > 0 && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Projects</h3>
                      <div className="rb-doc-list">
                        {filledProjects.map((proj) => (
                          <div className="rb-doc-entry" key={proj.id}>
                            <div className="rb-doc-item-head">
                              <span className="rb-doc-item-title">
                                {proj.name.trim() || "Project"}
                              </span>
                            </div>
                            {proj.technologies.trim() && (
                              <div className="rb-doc-item-tech">
                                Tech: {proj.technologies.trim()}
                              </div>
                            )}
                            {(proj.githubUrl.trim() ||
                              proj.liveUrl.trim()) && (
                              <div className="rb-doc-item-links">
                                {proj.githubUrl.trim() && (
                                  <a
                                    href={normalizeUrl(proj.githubUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    GitHub
                                  </a>
                                )}
                                {proj.liveUrl.trim() && (
                                  <a
                                    href={normalizeUrl(proj.liveUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    Live Demo
                                  </a>
                                )}
                              </div>
                            )}
                            {proj.description.trim() && (
                              <p className="rb-doc-item-desc">
                                {proj.description.trim()}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {hasSkillsContent && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Skills</h3>
                      <p className="rb-doc-skills">
                        {resume.skills.join(" • ")}
                      </p>
                    </section>
                  )}

                  {filledCertifications.length > 0 && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Certifications</h3>
                      <div className="rb-doc-list">
                        {filledCertifications.map((cert) => (
                          <div className="rb-doc-entry" key={cert.id}>
                            <div className="rb-doc-item-head">
                              <span className="rb-doc-item-title">
                                {cert.name.trim() || cert.issuer.trim()}
                              </span>
                              {cert.issueDate.trim() && (
                                <span className="rb-doc-item-date">
                                  {cert.issueDate.trim()}
                                </span>
                              )}
                            </div>
                            {cert.issuer.trim() && cert.name.trim() && (
                              <div className="rb-doc-item-sub">
                                {cert.issuer.trim()}
                              </div>
                            )}
                            {cert.credentialUrl.trim() && (
                              <div className="rb-doc-item-links">
                                <a
                                  href={normalizeUrl(cert.credentialUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  View Credential
                                </a>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {filledAchievements.length > 0 && (
                    <section className="rb-doc-section">
                      <h3 className="rb-doc-section-title">Achievements</h3>
                      <ul className="rb-doc-bullets">
                        {filledAchievements.map((ach) => (
                          <li key={ach.id}>{ach.text.trim()}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function AccordionSection({
  icon,
  title,
  subtitle,
  count,
  isOpen,
  onToggle,
  children,
}) {
  return (
    <div className="rb-section-card">
      <button
        type="button"
        className="rb-section-toggle"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <div className="rb-section-title-wrap">
          <span className="rb-section-icon">{icon}</span>
          <div className="rb-section-heading">
            <h2>{title}</h2>
            <span>{subtitle}</span>
          </div>
        </div>
        <div className="rb-section-right">
          {typeof count === "number" && (
            <span className="rb-count-badge">{count}</span>
          )}
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      {isOpen && <div className="rb-section-body">{children}</div>}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  full = false,
}) {
  return (
    <label className={`rb-field${full ? " rb-full" : ""}`}>
      <span className="rb-label">{label}</span>
      <input
        type={type}
        className="rb-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}
