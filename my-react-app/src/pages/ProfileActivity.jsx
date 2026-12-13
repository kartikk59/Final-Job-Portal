import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { jobService } from "../integrated/services/jobService";
import {
  fetchMyBookings,
  cancelBooking,
  completeBooking,
} from "../mentorship/services/api";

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

function SessionStatusBadge({ status }) {
  const key = ["confirmed", "completed", "rescheduled", "cancelled"].includes(status)
    ? status
    : "confirmed";
  const label = key.charAt(0).toUpperCase() + key.slice(1);
  return (
    <span className={`profile-status profile-status-${key}`}>
      {label}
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

function BookingRow({ booking, roleView, busyId, onCancel, onComplete }) {
  const id = booking._id || booking.id;
  const counterparty = roleView === "candidate" ? booking.expertName : booking.studentName;
  const initials = (counterparty || "M").trim().charAt(0).toUpperCase();
  const isActive = booking.status === "confirmed" || booking.status === "rescheduled";

  return (
    <li className="profile-activity-row">
      <div className="profile-activity-mark">{initials}</div>
      <div className="profile-activity-copy">
        <h3>
          {booking.serviceType} with {counterparty}
        </h3>
        <p>
          {roleView === "candidate"
            ? `${booking.expertDesignation} at ${booking.expertCompany}`
            : `Candidate: ${booking.studentEmail}${booking.studentPhone ? ` • ${booking.studentPhone}` : ""}`}
          {` • ${booking.date} at ${booking.time}`}
        </p>
        <div className="profile-activity-tags">
          <span>Free</span>
          <span>{booking.durationMinutes} mins</span>
          {booking.targetRole && <span>Goal: {booking.targetRole}</span>}
          {booking.bookingReference && <span>#{booking.bookingReference}</span>}
        </div>
        <div className="profile-session-actions">
          {isActive && booking.meetingLink && (
            <a
              href={booking.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="profile-session-link"
            >
              Join Google Meet →
            </a>
          )}
          {roleView === "mentor" && isActive && (
            <button
              type="button"
              disabled={busyId === id}
              onClick={() => onComplete(id)}
              className="profile-session-btn complete"
            >
              Mark Completed
            </button>
          )}
          {isActive && (
            <button
              type="button"
              disabled={busyId === id}
              onClick={() => onCancel(id)}
              className="profile-session-btn cancel"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      <SessionStatusBadge status={booking.status} />
    </li>
  );
}

export default function ProfileActivity() {
  const [saved, setSaved] = useState([]);
  const [applications, setApplications] = useState([]);
  const [candidateBookings, setCandidateBookings] = useState([]);
  const [mentorBookings, setMentorBookings] = useState([]);
  const [isMentor, setIsMentor] = useState(false);
  const [tab, setTab] = useState("candidate-sessions");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      jobService.getSavedJobs().catch(() => ({ data: [] })),
      jobService.getMyApplications().catch(() => ({ data: [] })),
      fetchMyBookings().catch(() => ({
        candidateBookings: [],
        mentorBookings: [],
        isMentor: false,
      })),
    ])
      .then(([savedRes, applicationsRes, bookingsRes]) => {
        if (!active) return;
        setSaved(savedRes?.data || []);
        setApplications(applicationsRes?.data || []);
        setCandidateBookings(bookingsRes?.candidateBookings || []);
        setMentorBookings(bookingsRes?.mentorBookings || []);
        setIsMentor(Boolean(bookingsRes?.isMentor));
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

  const handleCancel = async (id) => {
    try {
      setBusyId(id);
      const updated = await cancelBooking(id);
      setCandidateBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === id ? { ...b, ...updated } : b))
      );
      setMentorBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === id ? { ...b, ...updated } : b))
      );
    } catch (err) {
      setError(err.message || "Could not cancel booking.");
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (id) => {
    try {
      setBusyId(id);
      const updated = await completeBooking(id);
      setMentorBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === id ? { ...b, ...updated } : b))
      );
      setCandidateBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === id ? { ...b, ...updated } : b))
      );
    } catch (err) {
      setError(err.message || "Could not complete booking.");
    } finally {
      setBusyId(null);
    }
  };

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
    { id: "candidate-sessions", label: "Booked Sessions (Candidate)", count: candidateBookings.length },
    { id: "mentor-sessions", label: "Mentor Sessions (Mentor)", count: mentorBookings.length },
    { id: "jobs", label: "Saved Jobs", count: savedJobs.length },
    { id: "internships", label: "Saved Internships", count: savedInternships.length },
    { id: "applications", label: "Applications", count: applications.length },
  ];

  return (
    <section className="profile-activity">
      <div className="profile-activity-head">
        <div>
          <span>MY ACTIVITY</span>
          <h2>Mentorship sessions, saved jobs &amp; applications</h2>
          <p>Track your booked mentorship sessions (as candidate and mentor), saved roles, and applications.</p>
        </div>
        <Link to="/applications">Open full My Activity →</Link>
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
        <div className="profile-activity-state">Loading your activity…</div>
      ) : error ? (
        <div className="profile-activity-state error">{error}</div>
      ) : tab === "candidate-sessions" ? (
        candidateBookings.length ? (
          <ul className="profile-activity-list">
            {candidateBookings.map((booking) => (
              <BookingRow
                key={booking._id || booking.id}
                booking={booking}
                roleView="candidate"
                busyId={busyId}
                onCancel={handleCancel}
                onComplete={handleComplete}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No booked mentorship sessions yet"
            text="Book a free 1-on-1 mock interview or career guidance session with an industry mentor."
            to="/mentorship"
            action="Explore mentors"
          />
        )
      ) : tab === "mentor-sessions" ? (
        mentorBookings.length ? (
          <ul className="profile-activity-list">
            {mentorBookings.map((booking) => (
              <BookingRow
                key={booking._id || booking.id}
                booking={booking}
                roleView="mentor"
                busyId={busyId}
                onCancel={handleCancel}
                onComplete={handleComplete}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            title={isMentor ? "No candidate sessions booked yet" : "Not registered as a mentor yet"}
            text={
              isMentor
                ? "When candidates book a free 1-on-1 session with you, it will appear here."
                : "Apply as a mentor to host free mock interviews and career guidance sessions."
            }
            to={isMentor ? "/mentorship" : "/become-a-mentor"}
            action={isMentor ? "View mentor directory" : "Become a Mentor"}
          />
        )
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
