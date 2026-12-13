import { ResumeBodySections, ResumeContactList } from "./ResumeSections";

export default function ModernProfessionalTemplate({ data }) {
  const { personal, contactItems, hasPersonalContent } = data;

  return (
    <div className="rb-tpl-modern">
      {hasPersonalContent && (
        <div className="rb-doc-header">
          {personal.fullName.trim() && (
            <h2 className="rb-doc-name">{personal.fullName.trim()}</h2>
          )}
          {personal.title.trim() && (
            <p className="rb-doc-role">{personal.title.trim()}</p>
          )}
          <ResumeContactList contactItems={contactItems} />
        </div>
      )}

      <ResumeBodySections data={data} variant="modern" />
    </div>
  );
}
