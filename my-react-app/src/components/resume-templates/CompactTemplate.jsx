import { ResumeBodySections, ResumeContactList } from "./ResumeSections";

export default function CompactTemplate({ data }) {
  const { personal, contactItems, hasPersonalContent } = data;

  return (
    <div className="rb-tpl-compact">
      {hasPersonalContent && (
        <div className="rb-doc-header">
          <div className="rb-compact-title-row">
            {personal.fullName.trim() && (
              <h2 className="rb-doc-name">{personal.fullName.trim()}</h2>
            )}
            {personal.title.trim() && (
              <p className="rb-doc-role">{personal.title.trim()}</p>
            )}
          </div>
          <ResumeContactList contactItems={contactItems} />
        </div>
      )}

      <ResumeBodySections data={data} variant="compact" />
    </div>
  );
}
