import { normalizeUrl } from "./resumeTemplateUtils";

export function ResumeContactList({ contactItems }) {
  if (contactItems.length === 0) return null;

  return (
    <div className="rb-doc-contact">
      {contactItems.map((item) => (
        <span key={item.key}>
          {item.href ? (
            <a href={item.href} target="_blank" rel="noreferrer">
              {item.text}
            </a>
          ) : (
            item.text
          )}
        </span>
      ))}
    </div>
  );
}

export function ResumeBodySections({ data, variant = "classic" }) {
  const {
    summary,
    skills,
    filledEducation,
    filledExperience,
    filledProjects,
    filledCertifications,
    filledAchievements,
    hasSummaryContent,
    hasSkillsContent,
  } = data;

  return (
    <>
      {hasSummaryContent && (
        <section className="rb-doc-section">
          <h3 className="rb-doc-section-title">Professional Summary</h3>
          <p className="rb-doc-summary">{summary}</p>
        </section>
      )}

      {filledEducation.length > 0 && (
        <section className="rb-doc-section">
          <h3 className="rb-doc-section-title">Education</h3>
          <div className="rb-doc-list">
            {filledEducation.map((edu) => {
              const degreeLine = [edu.degree.trim(), edu.fieldOfStudy.trim()]
                .filter(Boolean)
                .join(" in ");
              const dateLine = [
                edu.startYear.trim(),
                edu.graduationYear.trim(),
              ]
                .filter(Boolean)
                .join(" – ");
              const cgpaText = edu.cgpa.trim()
                ? `CGPA: ${edu.cgpa.trim()}`
                : "";

              return (
                <div className="rb-doc-entry" key={edu.id}>
                  <div className="rb-doc-item-head">
                    <span className="rb-doc-item-title">
                      {variant === "compact"
                        ? [edu.college.trim(), degreeLine]
                            .filter(Boolean)
                            .join(" — ")
                        : edu.college.trim() || degreeLine}
                    </span>
                    {dateLine && (
                      <span className="rb-doc-item-date">{dateLine}</span>
                    )}
                  </div>
                  {variant === "compact" ? (
                    cgpaText ? (
                      <div className="rb-doc-item-sub">{cgpaText}</div>
                    ) : null
                  ) : (edu.college.trim() && degreeLine) || cgpaText ? (
                    <div className="rb-doc-item-sub">
                      {[edu.college.trim() ? degreeLine : "", cgpaText]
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
              const dateLine = [exp.startDate.trim(), exp.endDate.trim()]
                .filter(Boolean)
                .join(" – ");
              const subLine = [exp.company.trim(), exp.location.trim()]
                .filter(Boolean)
                .join(" • ");

              return (
                <div className="rb-doc-entry" key={exp.id}>
                  <div className="rb-doc-item-head">
                    <span className="rb-doc-item-title">
                      {variant === "compact" && exp.company.trim()
                        ? [exp.jobTitle.trim(), exp.company.trim()]
                            .filter(Boolean)
                            .join(" — ")
                        : exp.jobTitle.trim() || exp.company.trim()}
                    </span>
                    {dateLine && (
                      <span className="rb-doc-item-date">{dateLine}</span>
                    )}
                  </div>
                  {variant === "compact" ? (
                    exp.location.trim() && exp.jobTitle.trim() ? (
                      <div className="rb-doc-item-sub">
                        {exp.location.trim()}
                      </div>
                    ) : null
                  ) : (
                    subLine && <div className="rb-doc-item-sub">{subLine}</div>
                  )}
                  {exp.description.trim() && (
                    <p className="rb-doc-item-desc">{exp.description.trim()}</p>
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
                  {variant === "compact" && proj.technologies.trim() && (
                    <span className="rb-doc-item-date">
                      {proj.technologies.trim()}
                    </span>
                  )}
                </div>
                {variant !== "compact" && proj.technologies.trim() && (
                  <div className="rb-doc-item-tech">
                    Tech: {proj.technologies.trim()}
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
                  <p className="rb-doc-item-desc">{proj.description.trim()}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {hasSkillsContent && (
        <section className="rb-doc-section">
          <h3 className="rb-doc-section-title">Skills</h3>
          {variant === "modern" ? (
            <div className="rb-modern-skills">
              {skills.map((skill) => (
                <span className="rb-modern-skill-pill" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="rb-doc-skills">
              {variant === "minimal" ? skills.join(", ") : skills.join(" • ")}
            </p>
          )}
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
                  <div className="rb-doc-item-sub">{cert.issuer.trim()}</div>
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
  );
}
