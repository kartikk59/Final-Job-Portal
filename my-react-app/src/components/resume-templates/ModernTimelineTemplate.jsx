import { Globe, Github, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { normalizeUrl } from "./resumeTemplateUtils";

const CONTACT_ICONS = {
  email: Mail,
  phone: Phone,
  location: MapPin,
  linkedin: Linkedin,
  github: Github,
  portfolio: Globe,
};

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ModernTimelineTemplate({ data }) {
  const {
    personal,
    summary,
    skills,
    contactItems,
    filledEducation,
    filledExperience,
    filledProjects,
    filledCertifications,
    filledAchievements,
    hasPersonalContent,
    hasSummaryContent,
    hasSkillsContent,
  } = data;

  const initials = getInitials(personal.fullName);
  const hasLeftColumn =
    filledExperience.length > 0 || filledAchievements.length > 0;
  const hasRightColumn =
    hasSkillsContent ||
    filledCertifications.length > 0 ||
    filledProjects.length > 0 ||
    filledEducation.length > 0;

  return (
    <div className="rb-tpl-timeline">
      {hasPersonalContent && (
        <header className="rb-tl-header">
          <div className="rb-tl-identity">
            {initials && (
              <div className="rb-tl-avatar" aria-hidden="true">
                {initials}
              </div>
            )}
            <div className="rb-tl-name-block">
              {personal.fullName.trim() && (
                <h2 className="rb-tl-name">{personal.fullName.trim()}</h2>
              )}
              {personal.title.trim() && (
                <p className="rb-tl-role">{personal.title.trim()}</p>
              )}
            </div>
          </div>

          {contactItems.length > 0 && (
            <ul className="rb-tl-contacts">
              {contactItems.map((item) => {
                const Icon = CONTACT_ICONS[item.key] || Globe;
                return (
                  <li key={item.key}>
                    <Icon size={12} className="rb-tl-contact-icon" />
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {item.text}
                      </a>
                    ) : (
                      <span>{item.text}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </header>
      )}

      {hasSummaryContent && (
        <section className="rb-tl-summary-wrap">
          <p className="rb-doc-summary">{summary}</p>
        </section>
      )}

      {(hasLeftColumn || hasRightColumn) && (
        <div
          className={`rb-tl-columns${
            hasLeftColumn && hasRightColumn ? "" : " single-col"
          }`}
        >
          {hasLeftColumn && (
            <div className="rb-tl-col">
              {filledExperience.length > 0 && (
                <section className="rb-doc-section">
                  <h3 className="rb-doc-section-title">Work Experience</h3>
                  <div className="rb-tl-timeline">
                    {filledExperience.map((exp) => {
                      const dateLoc = [
                        [exp.startDate.trim(), exp.endDate.trim()]
                          .filter(Boolean)
                          .join(" – "),
                        exp.location.trim(),
                      ]
                        .filter(Boolean)
                        .join(" | ");

                      return (
                        <div
                          className="rb-doc-entry rb-tl-timeline-item"
                          key={exp.id}
                        >
                          <span className="rb-tl-node" aria-hidden="true" />
                          <div className="rb-tl-entry-content">
                            <div className="rb-doc-item-title">
                              {exp.jobTitle.trim() || exp.company.trim()}
                            </div>
                            {exp.company.trim() && exp.jobTitle.trim() && (
                              <div className="rb-tl-company">
                                {exp.company.trim()}
                              </div>
                            )}
                            {dateLoc && (
                              <div className="rb-tl-meta">{dateLoc}</div>
                            )}
                            {exp.description.trim() && (
                              <p className="rb-doc-item-desc">
                                {exp.description.trim()}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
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
            </div>
          )}

          {hasRightColumn && (
            <div className="rb-tl-col">
              {hasSkillsContent && (
                <section className="rb-doc-section">
                  <h3 className="rb-doc-section-title">Technical Skills</h3>
                  <div className="rb-tl-skills-grid">
                    {skills.map((skill) => (
                      <span className="rb-tl-skill-item" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {filledCertifications.length > 0 && (
                <section className="rb-doc-section">
                  <h3 className="rb-doc-section-title">Certifications</h3>
                  <div className="rb-doc-list">
                    {filledCertifications.map((cert) => (
                      <div className="rb-doc-entry" key={cert.id}>
                        <div className="rb-doc-item-title">
                          {cert.name.trim() || cert.issuer.trim()}
                        </div>
                        {(cert.issuer.trim() || cert.issueDate.trim()) && (
                          <div className="rb-tl-meta">
                            {[
                              cert.name.trim() ? cert.issuer.trim() : "",
                              cert.issueDate.trim(),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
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

              {filledProjects.length > 0 && (
                <section className="rb-doc-section">
                  <h3 className="rb-doc-section-title">Projects</h3>
                  <div className="rb-doc-list">
                    {filledProjects.map((proj) => (
                      <div className="rb-doc-entry" key={proj.id}>
                        <div className="rb-doc-item-title">
                          {proj.name.trim() || "Project"}
                        </div>
                        {proj.technologies.trim() && (
                          <div className="rb-tl-meta">
                            {proj.technologies.trim()}
                          </div>
                        )}
                        {(proj.githubUrl.trim() || proj.liveUrl.trim()) && (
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

              {filledEducation.length > 0 && (
                <section className="rb-doc-section">
                  <h3 className="rb-doc-section-title">Education</h3>
                  <div className="rb-tl-timeline">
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
                      const extraLine = [
                        dateLine,
                        edu.cgpa.trim() ? `CGPA: ${edu.cgpa.trim()}` : "",
                      ]
                        .filter(Boolean)
                        .join(" | ");

                      return (
                        <div
                          className="rb-doc-entry rb-tl-timeline-item"
                          key={edu.id}
                        >
                          <span className="rb-tl-node" aria-hidden="true" />
                          <div className="rb-tl-entry-content">
                            <div className="rb-doc-item-title">
                              {degreeLine || edu.college.trim()}
                            </div>
                            {edu.college.trim() && degreeLine && (
                              <div className="rb-tl-company">
                                {edu.college.trim()}
                              </div>
                            )}
                            {extraLine && (
                              <div className="rb-tl-meta">{extraLine}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
