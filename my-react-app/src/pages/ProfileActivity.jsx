import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { jobService } from "../integrated/services/jobService";

const STATUS_CLASS = {
  Applied: "applied",
  "Under Review": "review",
  Shortlisted: "shortlisted",
  Interview: "interview",
  Rejected: "rejected",
  Accepted: "accepted",
};

function StatusBadge({ status }) {
  const key = STATUS_CLASS[status] || "applied";
  return (
    <span className={`profile-status profile-status-${key}`}>
      {status || "Applied"}
    </span>
  );
}

function EmptyState({ title, text, to, action }) {
  return (
    <div className="profile-activity-empty">
      <p>{title}</p>
      <span>{text}</span>
      <Link to={to}>{action} →</Link>
    </div>
  );
}

function JobRow({ job, appliedStatus }) {
  const initials = (job.companyName || "?").trim().charAt(0).toUpperCase();
  return (
    <li className="profile-activity-row">
      <div className="profile-activity-mark">{initials}</div>
      <div className="profile-activity-copy">
        <h3>{job.title || "Untitled role"}</h3>
        <p>
          {job.companyName || "Company"}
          {job.location ? ` • ${job.location}` : ""}
        </p>
        <div className="profile-activity-tags">
          {job.employmentType && <span>{job.employmentType}</span>}
          {job.workMode && <span>{job.workMode}</span>}
        </div>
      </div>
      {appliedStatus ? (
        <StatusBadge status={appliedStatus} />
      ) : (
        <span className="profile-status profile-status-saved">Saved</span>
      )}
    </li>
  );
}

function ApplicationRow({ application }) {
  const job = application.jobId;
  const initials = (job?.companyName || "?").trim().charAt(0).toUpperCase();
  const appliedOn = application.appliedAt
    ? new Date(application.appliedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <li className="profile-activity-row">
      <div className="profile-activity-mark">{initials}</div>
      <div className="profile-activity-copy">
        <h3>{job?.title || "Applied position"}</h3>
        <p>
          {job?.companyName || "Company"}
          {appliedOn ? ` • Applied ${appliedOn}` : ""}
        </p>
        {job?.employmentType && (
          <div className="profile-activity-tags">
            <span>{job.employmentType}</span>
            {job.workMode && <span>{job.workMode}</span>}
          </div>
        )}
      </div>
      <StatusBadge status={application.status} />
    </li>
  );
}

export default function ProfileActivity() {
  const [saved, setSaved] = useState([]);
  const [applications, setApplications] = useState([]);
  const [tab, setTab] = useState("jobs");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([jobService.getSavedJobs(), jobService.getMyApplications()])
      .then(([savedRes, applicationsRes]) => {
        if (!active) return;
        setSaved(savedRes?.data || []);
        setApplications(applicationsRes?.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load your activity.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const savedJobs = useMemo(
    () => saved.filter((job) => job.employmentType !== "Internship"),
    [saved]
  );
  const savedInternships = useMemo(
    () => saved.filter((job) => job.employmentType === "Internship"),
    [saved]
  );

  const appliedStatusByJob = useMemo(() => {
    const map = {};
    applications.forEach((application) => {
      const jobId = application.jobId?._id || application.jobId;
      if (jobId) map[jobId] = application.status;
    });
    return map;
  }, [applications]);

  const tabs = [
    { id: "jobs", label: "Saved Jobs", count: savedJobs.length },
    { id: "internships", label: "Saved Internships", count: savedInternships.length },
    { id: "applications", label: "Applications", count: applications.length },
  ];

  return (
    <section className="profile-activity">
      <div className="profile-activity-head">
        <div>
          <span>MY ACTIVITY</span>
          <h2>Saved jobs &amp; applications</h2>
          <p>Track what you have saved and the live status of every job you applied to.</p>
        </div>
        <Link to="/jobs">Browse more roles →</Link>
      </div>

      <div className="profile-activity-tabs" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            <b>{item.count}</b>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="profile-activity-state">Loading your saved jobs and applications…</div>
      ) : error ? (
        <div className="profile-activity-state error">{error}</div>
      ) : tab === "jobs" ? (
        savedJobs.length ? (
          <ul className="profile-activity-list">
            {savedJobs.map((job) => (
              <JobRow key={job._id} job={job} appliedStatus={appliedStatusByJob[job._id]} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No saved jobs yet"
            text="Tap the bookmark on any job listing and it will show up here."
            to="/jobs"
            action="Explore jobs"
          />
        )
      ) : tab === "internships" ? (
        savedInternships.length ? (
          <ul className="profile-activity-list">
            {savedInternships.map((job) => (
              <JobRow key={job._id} job={job} appliedStatus={appliedStatusByJob[job._id]} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No saved internships yet"
            text="Save internships you like and come back to them from your profile."
            to="/internships"
            action="Explore internships"
          />
        )
      ) : applications.length ? (
        <ul className="profile-activity-list">
          {applications.map((application) => (
            <ApplicationRow key={application._id} application={application} />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No applications yet"
          text="Apply to a role and you can follow its status right here."
          to="/jobs"
          action="Find your next role"
        />
      )}
    </section>
  );
}
