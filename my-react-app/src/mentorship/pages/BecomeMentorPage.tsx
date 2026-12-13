import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { applyAsMentor, type Expert } from "../services/api";
import { useAuth } from "../../context/AuthContext";

const DOMAIN_OPTIONS = [
  { label: "Software Engineering (Development)", value: "Software Engineering" },
  { label: "AI & Machine Learning (AI/ML)", value: "AI & Machine Learning" },
  { label: "Product Management", value: "Product Management" },
  { label: "Cloud & DevOps", value: "Cloud & DevOps" },
  { label: "Data Science & Analytics", value: "Data Science & Analytics" },
  { label: "UI/UX Design", value: "UI/UX Design" },
];

const SESSION_TYPE_OPTIONS = [
  {
    name: "Mock Interview",
    duration: "60 mins",
    description: "Live technical, coding, or behavioral interview simulation with rubric feedback.",
  },
  {
    name: "Career Guidance",
    duration: "45 mins",
    description: "1-on-1 roadmap planning, role transition advice, and career strategy.",
  },
  {
    name: "Resume Review",
    duration: "30 mins",
    description: "Line-by-line resume teardown and ATS optimization tips.",
  },
  {
    name: "Advanced Technical Interview",
    duration: "60 mins",
    description: "Deep-dive architecture, system design, or ML design round.",
  },
];

export default function BecomeMentorPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [company, setCompany] = useState(user?.currentOrganization || "");
  const [designation, setDesignation] = useState(user?.currentTitle || "");
  const [experienceYears, setExperienceYears] = useState(user?.yearsExperience || "");
  const [domain, setDomain] = useState("Software Engineering");
  const [skillsText, setSkillsText] = useState("");
  const [bio, setBio] = useState(user?.professionalSummary || "");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    "Mock Interview",
    "Career Guidance",
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdMentor, setCreatedMentor] = useState<Expert | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name || "");
      setEmail((prev) => prev || user.email || "");
      setCompany((prev) => prev || user.currentOrganization || "");
      setDesignation((prev) => prev || user.currentTitle || "");
      setExperienceYears((prev) => prev || user.yearsExperience || "");
      setBio((prev) => prev || user.professionalSummary || "");
    }
  }, [user]);

  const parsedSkills = skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const toggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!company.trim()) nextErrors.company = "Current company is required.";
    if (!designation.trim()) nextErrors.designation = "Designation is required.";
    if (experienceYears === "" || Number.isNaN(Number(experienceYears)) || Number(experienceYears) < 0) {
      nextErrors.experienceYears = "Enter valid years of experience.";
    }
    if (!domain) nextErrors.domain = "Select a domain.";
    if (parsedSkills.length === 0) {
      nextErrors.skills = "Enter at least one skill (comma-separated).";
    }
    if (!bio.trim() || bio.trim().length < 20) {
      nextErrors.bio = "Please provide a short professional introduction (at least 20 characters).";
    }
    if (!linkedinUrl.trim()) {
      nextErrors.linkedinUrl = "LinkedIn profile URL is required for verification.";
    } else if (!/^https?:\/\/.+/i.test(linkedinUrl.trim())) {
      nextErrors.linkedinUrl = "Enter a valid URL starting with https:// or http://.";
    }
    if (!resumeFile) {
      nextErrors.resume = "Please upload your resume (PDF, DOC, or DOCX).";
    }
    if (selectedServices.length === 0) {
      nextErrors.servicesOffered = "Select at least one session type.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || !resumeFile) return;

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("company", company.trim());
      formData.append("designation", designation.trim());
      formData.append("experienceYears", String(Number(experienceYears)));
      formData.append("domain", domain);
      formData.append("skills", JSON.stringify(parsedSkills));
      formData.append("bio", bio.trim());
      formData.append("linkedinUrl", linkedinUrl.trim());
      formData.append("servicesOffered", JSON.stringify(selectedServices));
      formData.append("resume", resumeFile);

      const res = await applyAsMentor(formData);
      setCreatedMentor(res.expert);
    } catch (err: any) {
      setSubmitError(err.message || "Could not submit your mentor application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdMentor) {
    return (
      <div className="become-mentor-shell">
        <div className="become-mentor-card text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl shadow-sm">
            ✓
          </div>
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
              Mentor Profile Published
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 mt-3">
              Welcome to CareerHub Mentors, {createdMentor.name}!
            </h1>
            <p className="text-sm text-gray-600 mt-2 max-w-xl mx-auto">
              Your free 1-on-1 mentorship profile ({createdMentor.designation} at{" "}
              {createdMentor.company}) is now live in the Mentorship directory. Any sessions candidates book with you will appear in your My Activity page.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/mentorship")}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#FF7A00] hover:bg-[#e66e00] transition-colors cursor-pointer shadow-sm"
            >
              Browse Mentorship Directory →
            </button>
            <button
              type="button"
              onClick={() => navigate("/applications")}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-gray-800 bg-white border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Go to My Activity
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="become-mentor-shell">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-gray-500 bg-white/70 backdrop-blur-md px-4 py-2 rounded-full border border-white/80 w-fit">
        <Link to="/mentorship" className="hover:text-[#FF7A00] transition-colors">
          Mentorship
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-semibold">Become a Mentor</span>
      </div>

      {/* Hero Intro Card */}
      <section className="become-mentor-card relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7F0] border border-orange-200/80 text-xs font-bold text-[#FF7A00] mb-4">
          <span className="w-2 h-2 rounded-full bg-[#FF7A00]"></span>
          Mentor Onboarding
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
          Become a <span className="text-[#FF7A00]">Mentor</span> on CareerHub
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-2xl leading-relaxed">
          Share your industry experience through free 1-on-1 mock interviews, resume reviews, and career guidance. Complete the mentor profile details below to get listed.
        </p>
      </section>

      {/* Application Form */}
      <form onSubmit={handleSubmit} className="become-mentor-card space-y-6">
        <div className="mentor-form-grid">
          {/* 1. Full Name */}
          <div className="mentor-field">
            <label htmlFor="mentor-fullName">
              <span>Full Name *</span>
              <small>Mentor&apos;s name</small>
            </label>
            <input
              id="mentor-fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aman Sharma"
              className="mentor-input"
            />
            {errors.fullName && <p className="text-xs text-red-600 font-medium">{errors.fullName}</p>}
          </div>

          {/* 2. Email */}
          <div className="mentor-field">
            <label htmlFor="mentor-email">
              <span>Email *</span>
              <small>Contact information</small>
            </label>
            <input
              id="mentor-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. aman.sharma@company.com"
              className="mentor-input"
            />
            {errors.email && <p className="text-xs text-red-600 font-medium">{errors.email}</p>}
          </div>

          {/* 3. Current Company */}
          <div className="mentor-field">
            <label htmlFor="mentor-company">
              <span>Current Company *</span>
              <small>Google, Microsoft, etc.</small>
            </label>
            <input
              id="mentor-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Google, Microsoft, Swiggy"
              className="mentor-input"
            />
            {errors.company && <p className="text-xs text-red-600 font-medium">{errors.company}</p>}
          </div>

          {/* 4. Designation */}
          <div className="mentor-field">
            <label htmlFor="mentor-designation">
              <span>Designation *</span>
              <small>Current professional role</small>
            </label>
            <input
              id="mentor-designation"
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Senior Software Engineer, Lead PM"
              className="mentor-input"
            />
            {errors.designation && <p className="text-xs text-red-600 font-medium">{errors.designation}</p>}
          </div>

          {/* 5. Experience */}
          <div className="mentor-field">
            <label htmlFor="mentor-experience">
              <span>Experience (Years) *</span>
              <small>Years of experience</small>
            </label>
            <input
              id="mentor-experience"
              type="number"
              min="0"
              max="50"
              step="1"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              placeholder="e.g. 5"
              className="mentor-input"
            />
            {errors.experienceYears && (
              <p className="text-xs text-red-600 font-medium">{errors.experienceYears}</p>
            )}
          </div>

          {/* 6. Domain */}
          <div className="mentor-field">
            <label htmlFor="mentor-domain">
              <span>Domain *</span>
              <small>AI/ML, Development, Product, etc.</small>
            </label>
            <select
              id="mentor-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mentor-select"
            >
              {DOMAIN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.domain && <p className="text-xs text-red-600 font-medium">{errors.domain}</p>}
          </div>

          {/* 7. Skills */}
          <div className="mentor-field full">
            <label htmlFor="mentor-skills">
              <span>Skills *</span>
              <small>Areas of expertise (comma-separated)</small>
            </label>
            <input
              id="mentor-skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. System Design, React, Node.js, DSA, Distributed Systems"
              className="mentor-input"
            />
            {parsedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {parsedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFF7F0] text-[#FF7A00] border border-orange-200/70"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            {errors.skills && <p className="text-xs text-red-600 font-medium">{errors.skills}</p>}
          </div>

          {/* 8. Bio */}
          <div className="mentor-field full">
            <label htmlFor="mentor-bio">
              <span>Bio *</span>
              <small>Professional introduction</small>
            </label>
            <textarea
              id="mentor-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Introduce your background, key achievements, and how you help mentees succeed..."
              className="mentor-textarea"
            />
            {errors.bio && <p className="text-xs text-red-600 font-medium">{errors.bio}</p>}
          </div>

          {/* 9. LinkedIn Profile */}
          <div className="mentor-field full">
            <label htmlFor="mentor-linkedin">
              <span>LinkedIn Profile *</span>
              <small>Professional verification</small>
            </label>
            <input
              id="mentor-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://www.linkedin.com/in/your-profile"
              className="mentor-input"
            />
            {errors.linkedinUrl && (
              <p className="text-xs text-red-600 font-medium">{errors.linkedinUrl}</p>
            )}
          </div>

          {/* 10. Resume */}
          <div className="mentor-field full">
            <label htmlFor="mentor-resume">
              <span>Resume *</span>
              <small>Upload resume (PDF, DOC, DOCX)</small>
            </label>
            <label htmlFor="mentor-resume" className="mentor-upload-box">
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-900 truncate">
                  {resumeFile ? resumeFile.name : "Click to upload your resume"}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {resumeFile
                    ? `${(resumeFile.size / 1024).toFixed(1)} KB • Ready to upload`
                    : "Accepted formats: PDF, DOC, DOCX (max 15 MB)"}
                </div>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-orange-200 text-[#FF7A00] shrink-0">
                {resumeFile ? "Change File" : "Browse File"}
              </span>
              <input
                id="mentor-resume"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            {errors.resume && <p className="text-xs text-red-600 font-medium">{errors.resume}</p>}
          </div>

          {/* 11. Session Types */}
          <div className="mentor-field full">
            <label>
              <span>Session Types *</span>
              <small>Mock interview, career guidance, etc.</small>
            </label>
            <div className="mentor-session-grid">
              {SESSION_TYPE_OPTIONS.map((srv) => {
                const isSelected = selectedServices.includes(srv.name);
                return (
                  <button
                    key={srv.name}
                    type="button"
                    onClick={() => toggleService(srv.name)}
                    className={`mentor-session-chip ${isSelected ? "selected" : ""}`}
                  >
                    <div>
                      <div className="text-xs font-bold text-gray-900">{srv.name}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">{srv.description}</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        isSelected
                          ? "bg-[#FF7A00] text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {isSelected ? "Selected" : srv.duration}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.servicesOffered && (
              <p className="text-xs text-red-600 font-medium">{errors.servicesOffered}</p>
            )}
          </div>

          {/* 12. Session Pricing (Free of Cost) */}
          <div className="mentor-field full">
            <label>
              <span>Session Pricing</span>
              <small>Price per session</small>
            </label>
            <div className="mentor-pricing-free">
              <div>
                <div className="font-bold text-emerald-900">
                  Free of Cost (No charges)
                </div>
                <div className="text-[11px] text-emerald-700 mt-0.5">
                  Payment is not enabled on CareerHub, so all mentorship sessions are offered completely free to candidates.
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200 text-xs font-extrabold shrink-0">
                FREE
              </span>
            </div>
          </div>
        </div>

        {submitError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {submitError}
          </div>
        )}

        <button type="submit" disabled={submitting} className="mentor-submit-btn">
          {submitting ? "Submitting Mentor Profile..." : "Submit & Become a Mentor →"}
        </button>
      </form>
    </div>
  );
}
