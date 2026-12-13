import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Send,
  Building2,
  MapPin,
  Clock,
  Link as LinkIcon,
  User,
  Mail,
  Phone,
  GraduationCap,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  Loader2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import { jobService } from '../../services/jobService';
import './apply-modal.css';

const DEGREE_SUGGESTIONS = [
  'B.Tech / B.E.',
  'B.Sc',
  'BCA',
  'B.Com',
  'BBA',
  'BA',
  'B.Des',
  'B.Arch',
  'Other bachelor’s degree',
];

const EMAIL_RE = /\S+@\S+\.\S+/;
const URL_RE = /^https?:\/\/\S+\.\S+/i;

function Field({ id, label, required, error, hint, icon: Icon, className = '', children }) {
  return (
    <div className={`apply-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {required && <em aria-hidden="true">*</em>}
      </label>
      <div className={`apply-input-wrap ${Icon ? 'has-icon' : ''}`.trim()}>
        {Icon && <Icon className="apply-input-icon" aria-hidden="true" />}
        {children}
      </div>
      {error ? (
        <p className="apply-error" role="alert">
          <AlertCircle aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p className="apply-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default function ApplyModal({ job, onClose, onAppliedSuccess }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const yearOptions = useMemo(
    () => Array.from({ length: 42 }, (_, index) => currentYear + 8 - index),
    [currentYear]
  );

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    collegeName: user?.college || '',
    degree: user?.degree || '',
    startYear: '',
    endYear: '',
    resumeUrl: '',
    portfolioUrl: '',
    coverLetter: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose, submitting]);

  if (!job) return null;

  const update = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: '' } : current));
  };

  const validate = () => {
    const next = {};
    const start = Number(formData.startYear);
    const end = Number(formData.endYear);

    if (formData.fullName.trim().length < 2) {
      next.fullName = 'Enter your full name as it appears on your resume.';
    }
    if (!EMAIL_RE.test(formData.email.trim())) {
      next.email = 'Enter a valid email address, e.g. name@college.edu.';
    }
    const digits = formData.phone.replace(/[^0-9]/g, '');
    if (digits.length < 8 || digits.length > 15) {
      next.phone = 'Enter a valid phone number with 8–15 digits.';
    }
    if (!formData.collegeName.trim()) {
      next.collegeName = 'Enter your college or university name.';
    }
    if (!formData.degree.trim()) {
      next.degree = 'Select or type your bachelor’s degree.';
    }
    if (!formData.startYear) {
      next.startYear = 'Select your start year.';
    } else if (start < 1980 || start > currentYear + 8) {
      next.startYear = 'Choose a valid start year.';
    }
    if (!formData.endYear) {
      next.endYear = 'Select your expected end year.';
    } else if (formData.startYear && end < start) {
      next.endYear = 'End year cannot be before the start year.';
    }
    if (!formData.resumeUrl.trim()) {
      next.resumeUrl = 'Add a shareable link to your resume.';
    } else if (!URL_RE.test(formData.resumeUrl.trim())) {
      next.resumeUrl = 'Enter a full URL starting with https://.';
    }
    if (formData.portfolioUrl.trim() && !URL_RE.test(formData.portfolioUrl.trim())) {
      next.portfolioUrl = 'Enter a full URL starting with https://.';
    }

    setErrors(next);
    setAttempted(true);
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      requestAnimationFrame(() => document.getElementById(firstError)?.focus());
      return;
    }

    setSubmitting(true);
    try {
      const response = await jobService.applyForJob(job._id, {
        ...formData,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        collegeName: formData.collegeName.trim(),
        degree: formData.degree.trim(),
        startYear: Number(formData.startYear),
        endYear: Number(formData.endYear),
        resumeUrl: formData.resumeUrl.trim(),
        portfolioUrl: formData.portfolioUrl.trim(),
        coverLetter: formData.coverLetter.trim(),
      });
      showToast(response.message || 'Application submitted successfully!', 'success');
      if (onAppliedSuccess) onAppliedSuccess(job._id);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="apply-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="apply-dialog" role="dialog" aria-modal="true" aria-labelledby="apply-title">
        <header className="apply-header">
          <div className="apply-head-main">
            <div className="apply-logo" aria-hidden="true">
              {(job.companyName || 'C').trim().charAt(0).toUpperCase()}
            </div>
            <div className="apply-head-copy">
              <p className="apply-eyebrow">
                <Sparkles aria-hidden="true" /> Application
              </p>
              <h2 id="apply-title">{job.title}</h2>
              <p className="apply-company">
                <Building2 aria-hidden="true" />
                {job.companyName}
              </p>
            </div>
          </div>

          <div className="apply-head-meta">
            {job.location && (
              <span>
                <MapPin aria-hidden="true" />
                {job.location}
              </span>
            )}
            {job.employmentType && (
              <span>
                <Clock aria-hidden="true" />
                {job.employmentType}
              </span>
            )}
          </div>

          <button
            type="button"
            className="apply-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close application form"
          >
            <X aria-hidden="true" />
          </button>
        </header>

        <form className="apply-form" onSubmit={handleSubmit} noValidate>
          <div className="apply-body">
            <div className="apply-note">
              <Sparkles aria-hidden="true" />
              <span>
                We prefilled what we know from your profile. Give it a quick review before
                submitting.
              </span>
            </div>

            <section className="apply-section" aria-labelledby="apply-personal">
              <div className="apply-section-head">
                <span className="apply-step">1</span>
                <div>
                  <h3 id="apply-personal">Personal details</h3>
                  <p>So the recruiter can reach you about this role.</p>
                </div>
              </div>

              <div className="apply-grid">
                <Field
                  id="fullName"
                  label="Full name"
                  required
                  icon={User}
                  error={errors.fullName}
                >
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(event) => update('fullName', event.target.value)}
                    placeholder="e.g. Alex Johnson"
                    aria-invalid={Boolean(errors.fullName)}
                  />
                </Field>

                <Field id="phone" label="Phone number" required icon={Phone} error={errors.phone}>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(event) => update('phone', event.target.value)}
                    placeholder="+91 98765 43210"
                    aria-invalid={Boolean(errors.phone)}
                  />
                </Field>

                <Field
                  id="email"
                  label="Email address"
                  required
                  icon={Mail}
                  error={errors.email}
                  className="span-2"
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(event) => update('email', event.target.value)}
                    placeholder="name@college.edu"
                    aria-invalid={Boolean(errors.email)}
                  />
                </Field>
              </div>
            </section>

            <section className="apply-section" aria-labelledby="apply-education">
              <div className="apply-section-head">
                <span className="apply-step">2</span>
                <div>
                  <h3 id="apply-education">Education</h3>
                  <p>Your bachelor’s degree and study timeline.</p>
                </div>
              </div>

              <div className="apply-grid">
                <Field
                  id="collegeName"
                  label="College / university"
                  required
                  icon={GraduationCap}
                  error={errors.collegeName}
                  className="span-2"
                >
                  <input
                    id="collegeName"
                    type="text"
                    autoComplete="organization"
                    value={formData.collegeName}
                    onChange={(event) => update('collegeName', event.target.value)}
                    placeholder="e.g. Delhi Technological University"
                    aria-invalid={Boolean(errors.collegeName)}
                  />
                </Field>

                <Field
                  id="degree"
                  label="Bachelor’s degree"
                  required
                  icon={BookOpen}
                  error={errors.degree}
                  className="span-2"
                  hint="Pick a suggestion or type the full name of your degree."
                >
                  <input
                    id="degree"
                    type="text"
                    list="degree-options"
                    value={formData.degree}
                    onChange={(event) => update('degree', event.target.value)}
                    placeholder="e.g. B.Tech in Computer Science"
                    aria-invalid={Boolean(errors.degree)}
                  />
                  <datalist id="degree-options">
                    {DEGREE_SUGGESTIONS.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </Field>

                <Field
                  id="startYear"
                  label="Start year"
                  required
                  error={errors.startYear}
                >
                  <select
                    id="startYear"
                    value={formData.startYear}
                    onChange={(event) => update('startYear', event.target.value)}
                    aria-invalid={Boolean(errors.startYear)}
                  >
                    <option value="">Select year</option>
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id="endYear"
                  label="End year"
                  required
                  error={errors.endYear}
                  hint="Expected graduation year if you are still studying."
                >
                  <select
                    id="endYear"
                    value={formData.endYear}
                    onChange={(event) => update('endYear', event.target.value)}
                    aria-invalid={Boolean(errors.endYear)}
                  >
                    <option value="">Select year</option>
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <section className="apply-section" aria-labelledby="apply-resume">
              <div className="apply-section-head">
                <span className="apply-step">3</span>
                <div>
                  <h3 id="apply-resume">Resume</h3>
                  <p>Share a link the recruiter can open.</p>
                </div>
              </div>

              <div className="apply-grid">
                <Field
                  id="resumeUrl"
                  label="Resume link (Google Drive / PDF / GitHub)"
                  required
                  icon={LinkIcon}
                  error={errors.resumeUrl}
                  className="span-2"
                  hint="Google Drive tip: set link sharing to “Anyone with the link can view”."
                >
                  <input
                    id="resumeUrl"
                    type="url"
                    inputMode="url"
                    value={formData.resumeUrl}
                    onChange={(event) => update('resumeUrl', event.target.value)}
                    placeholder="https://drive.google.com/file/d/…"
                    aria-invalid={Boolean(errors.resumeUrl)}
                  />
                </Field>
              </div>
            </section>

            <div className="apply-optional">
              <button
                type="button"
                className="apply-optional-toggle"
                onClick={() => setShowOptional((current) => !current)}
                aria-expanded={showOptional}
                aria-controls="apply-optional-fields"
              >
                <span>
                  <strong>Add optional details</strong>
                  <small>Portfolio link and a short cover note</small>
                </span>
                <ChevronDown
                  className={`apply-chevron ${showOptional ? 'is-open' : ''}`.trim()}
                  aria-hidden="true"
                />
              </button>

              {showOptional && (
                <div className="apply-optional-body" id="apply-optional-fields">
                  <Field
                    id="portfolioUrl"
                    label="Portfolio / GitHub (optional)"
                    icon={LinkIcon}
                    error={errors.portfolioUrl}
                    className="span-2"
                  >
                    <input
                      id="portfolioUrl"
                      type="url"
                      inputMode="url"
                      value={formData.portfolioUrl}
                      onChange={(event) => update('portfolioUrl', event.target.value)}
                      placeholder="https://github.com/yourhandle"
                      aria-invalid={Boolean(errors.portfolioUrl)}
                    />
                  </Field>

                  <div className="apply-field span-2">
                    <label htmlFor="coverLetter">Why are you a great fit? (optional)</label>
                    <textarea
                      id="coverLetter"
                      rows={3}
                      maxLength={1000}
                      value={formData.coverLetter}
                      onChange={(event) => update('coverLetter', event.target.value)}
                      placeholder="Highlight a project, coursework, or achievement that is relevant to this role."
                    />
                    <p className="apply-hint apply-counter">
                      {formData.coverLetter.length}/1000 characters
                    </p>
                  </div>
                </div>
              )}
            </div>

            {attempted && Object.keys(errors).some((key) => errors[key]) && (
              <p className="apply-summary" role="alert">
                <AlertCircle aria-hidden="true" />
                Please fix the highlighted fields before submitting.
              </p>
            )}
          </div>

          <footer className="apply-footer">
            <p className="apply-privacy">
              <ShieldCheck aria-hidden="true" />
              Shared only with this recruiter.
            </p>
            <div className="apply-actions">
              <button
                type="button"
                className="apply-btn apply-btn-ghost"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="apply-btn apply-btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="apply-spinner" aria-hidden="true" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" />
                    Submit application
                  </>
                )}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
