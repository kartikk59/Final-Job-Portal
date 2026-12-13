import { ResumeBodySections, ResumeContactList } from "./ResumeSections";

export default function MinimalTemplate({ data }) {
  const { personal, contactItems, hasPersonalContent } = data;

  return (
    <div className="rb-tpl-minimal">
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

      <ResumeBodySections data={data} variant="minimal" />
    </div>
  );
}
