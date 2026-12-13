import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Home,
  ChevronRight,
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  ArrowRight,
  Calendar,
  Video,
  UserCheck,
  Users,
} from 'lucide-react';
import { jobService } from '../services/jobService';
import {
  fetchMyBookings,
  cancelBooking,
  completeBooking,
} from '../../mentorship/services/api';
import { useToast } from '../components/common/Toast';

export default function ApplicationsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [candidateBookings, setCandidateBookings] = useState([]);
  const [mentorBookings, setMentorBookings] = useState([]);
  const [isMentor, setIsMentor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [busyBookingId, setBusyBookingId] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      jobService.getMyApplications().catch(() => ({ data: [] })),
      fetchMyBookings().catch(() => ({
        candidateBookings: [],
        mentorBookings: [],
        isMentor: false,
      })),
    ])
      .then(([appsRes, bookingsRes]) => {
        if (!active) return;
        setApplications(appsRes?.data || []);
        setCandidateBookings(bookingsRes?.candidateBookings || []);
        setMentorBookings(bookingsRes?.mentorBookings || []);
        setIsMentor(Boolean(bookingsRes?.isMentor));
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCancelBooking = async (bookingId) => {
    try {
      setBusyBookingId(bookingId);
      const updated = await cancelBooking(bookingId);
      setCandidateBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === bookingId ? { ...b, ...updated } : b))
      );
      setMentorBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === bookingId ? { ...b, ...updated } : b))
      );
      showToast('Session cancelled successfully.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not cancel session.', 'error');
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleCompleteBooking = async (bookingId) => {
    try {
      setBusyBookingId(bookingId);
      const updated = await completeBooking(bookingId);
      setMentorBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === bookingId ? { ...b, ...updated } : b))
      );
      setCandidateBookings((prev) =>
        prev.map((b) => ((b._id || b.id) === bookingId ? { ...b, ...updated } : b))
      );
      showToast('Session marked as completed!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update session.', 'error');
    } finally {
      setBusyBookingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Under Review':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            Under Review
          </span>
        );
      case 'Shortlisted':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Shortlisted
          </span>
        );
      case 'Interview':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <CheckCircle2 className="w-3 h-3" />
            Interview Scheduled
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3" />
            Not Selected
          </span>
        );
      case 'Accepted':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Accepted
          </span>
        );
      case 'Applied':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <FileCheck2 className="w-3 h-3" />
            Application Submitted
          </span>
        );
    }
  };

  const getSessionStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <CheckCircle2 className="w-3 h-3" />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3" />
            Cancelled
          </span>
        );
      case 'rescheduled':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            Rescheduled
          </span>
        );
      case 'confirmed':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Confirmed
          </span>
        );
    }
  };

  const renderSessionCard = (booking, roleView) => {
    const id = booking._id || booking.id;
    const isActive = booking.status === 'confirmed' || booking.status === 'rescheduled';
    const isBusy = busyBookingId === id;

    return (
      <div
        key={`${roleView}-${id}`}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 overflow-hidden shrink-0 flex items-center justify-center font-extrabold text-[#FF7A00]">
            {roleView === 'candidate' && booking.expertAvatarUrl ? (
              <img
                src={booking.expertAvatarUrl}
                alt={booking.expertName}
                className="w-full h-full object-cover"
              />
            ) : (
              (roleView === 'candidate' ? booking.expertName : booking.studentName)
                ?.charAt(0)
                ?.toUpperCase() || 'M'
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {booking.serviceType}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Free
              </span>
              {booking.bookingReference && (
                <span className="text-[11px] font-mono text-slate-400">
                  #{booking.bookingReference}
                </span>
              )}
            </div>

            {roleView === 'candidate' ? (
              <p className="text-xs font-semibold text-slate-600 mt-1">
                Mentor: <span className="text-slate-900">{booking.expertName}</span> (
                {booking.expertDesignation} at {booking.expertCompany})
              </p>
            ) : (
              <p className="text-xs font-semibold text-slate-600 mt-1">
                Candidate: <span className="text-slate-900">{booking.studentName}</span> •{' '}
                {booking.studentEmail}
                {booking.studentPhone ? ` • ${booking.studentPhone}` : ''}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-[#FF7A00]" />
                {booking.date} at {booking.time} ({booking.durationMinutes} mins)
              </span>
              {booking.targetRole && (
                <>
                  <span>•</span>
                  <span>
                    Target Role: <strong className="text-slate-700">{booking.targetRole}</strong>
                  </span>
                </>
              )}
            </div>

            {booking.notes && (
              <p className="text-xs text-slate-500 mt-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                Notes: {booking.notes}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-3">
              {isActive && booking.meetingLink && (
                <a
                  href={booking.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FFF7F0] text-[#FF7A00] border border-orange-200 hover:bg-orange-100 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Google Meet</span>
                </a>
              )}

              {roleView === 'mentor' && isActive && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleCompleteBooking(id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Completed</span>
                </button>
              )}

              {isActive && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleCancelBooking(id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel Session</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center sm:self-center shrink-0">
          {getSessionStatusBadge(booking.status)}
        </div>
      </div>
    );
  };

  const tabs = [
    {
      id: 'all',
      label: 'All Activity',
      count: candidateBookings.length + mentorBookings.length + applications.length,
    },
    {
      id: 'candidate-sessions',
      label: 'Booked Sessions (Candidate)',
      count: candidateBookings.length,
    },
    {
      id: 'mentor-sessions',
      label: 'Mentor Sessions (Mentor)',
      count: mentorBookings.length,
    },
    {
      id: 'applications',
      label: 'Job Applications',
      count: applications.length,
    },
  ];

  const showCandidateSessions = activeTab === 'all' || activeTab === 'candidate-sessions';
  const showMentorSessions = activeTab === 'all' || activeTab === 'mentor-sessions';
  const showApplications = activeTab === 'all' || activeTab === 'applications';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Frosted Glass Header & Tabs */}
      <div className="activity-glass-panel mb-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-4">
          <Link to="/" className="flex items-center gap-1 hover:text-slate-900 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-900">My Activity</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-orange-100">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Calendar className="w-6 h-6 text-[#FF7A00]" />
              <span>My Activity</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
              Track your booked mentorship sessions (as candidate &amp; mentor) and job application updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/mentorship"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-800 hover:border-orange-300 hover:text-[#c2410c] transition-colors shadow-xs"
            >
              <span>Browse Mentors</span>
            </Link>
            <Link
              to="/become-a-mentor"
              className="btn-orange-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold"
            >
              <span>Become a Mentor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Activity Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive ? 'pill-solid-active' : 'pill-solid'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-white/25 text-white' : 'bg-orange-50 text-[#c2410c]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="activity-glass-section py-20 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-2" />
          <p className="text-xs font-medium">Loading your activity...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Candidate Booked Sessions */}
          {showCandidateSessions && (
            <section className="activity-glass-section space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#FF7A00]" />
                  <span>Booked Sessions as Candidate ({candidateBookings.length})</span>
                </h2>
                <Link
                  to="/mentorship"
                  className="activity-section-pill-link"
                >
                  Book a Free Session →
                </Link>
              </div>

              {candidateBookings.length === 0 ? (
                <div className="bg-white/95 rounded-2xl border border-orange-100/80 p-8 text-center shadow-xs">
                  <p className="font-bold text-base text-slate-900">
                    No booked mentorship sessions yet
                  </p>
                  <p className="text-xs text-slate-600 mt-1 mb-4">
                    Book a free 1-on-1 mock interview, resume review, or career guidance session with an industry mentor.
                  </p>
                  <Link
                    to="/mentorship"
                    className="btn-orange-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold"
                  >
                    <span>Explore Mentors</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {candidateBookings.map((booking) => renderSessionCard(booking, 'candidate'))}
                </div>
              )}
            </section>
          )}

          {/* 2. Mentor Sessions */}
          {showMentorSessions && (
            <section className="activity-glass-section space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#FF7A00]" />
                  <span>Booked Sessions as Mentor ({mentorBookings.length})</span>
                </h2>
                {!isMentor && (
                  <Link
                    to="/become-a-mentor"
                    className="activity-section-pill-link"
                  >
                    Become a Mentor →
                  </Link>
                )}
              </div>

              {mentorBookings.length === 0 ? (
                <div className="bg-white/95 rounded-2xl border border-orange-100/80 p-8 text-center shadow-xs">
                  <p className="font-bold text-base text-slate-900">
                    {isMentor
                      ? 'No candidate sessions booked with you yet'
                      : 'You are not registered as a mentor yet'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 mb-4">
                    {isMentor
                      ? 'Whenever a candidate books a free 1-on-1 session with your mentor profile, it will appear right here.'
                      : 'Join our mentor network to help candidates with mock interviews and career guidance.'}
                  </p>
                  {!isMentor && (
                    <Link
                      to="/become-a-mentor"
                      className="btn-orange-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold"
                    >
                      <span>Become a Mentor</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {mentorBookings.map((booking) => renderSessionCard(booking, 'mentor'))}
                </div>
              )}
            </section>
          )}

          {/* 3. Job Applications */}
          {showApplications && (
            <section className="activity-glass-section space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-brand-500" />
                <span>Job &amp; Internship Applications ({applications.length})</span>
              </h2>

              {applications.length === 0 ? (
                <div className="bg-white/95 rounded-2xl border border-orange-100/80 p-10 text-center shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                    <FileCheck2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">No applications yet</h3>
                  <p className="text-xs text-slate-600 mt-1 mb-5">
                    You haven&apos;t submitted any job or internship applications yet. Browse the portal and apply directly.
                  </p>
                  <Link
                    to="/internships"
                    className="btn-orange-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold"
                  >
                    <span>Browse Internships</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                          {app.jobId?.companyLogo ? (
                            <img src={app.jobId.companyLogo} alt="" className="w-full h-full object-contain rounded" />
                          ) : (
                            <Building2 className="w-6 h-6 text-slate-400" />
                          )}
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {app.jobId?.title || 'Applied Position'}
                          </h3>
                          <p className="text-xs font-semibold text-slate-500 mt-0.5">
                            {app.jobId?.companyName || 'Verified Employer'} • Applied on{' '}
                            {new Date(app.appliedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>

                          {(app.degree || app.collegeName) && (
                            <p className="text-xs text-slate-500 mt-1">
                              {[app.degree, app.collegeName].filter(Boolean).join(' • ')}
                              {app.startYear && app.endYear ? ` (${app.startYear}–${app.endYear})` : ''}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-600">
                            <span>
                              Applicant: <strong className="text-slate-800">{app.fullName}</strong>
                            </span>
                            {app.resumeUrl && (
                              <>
                                <span>•</span>
                                <a
                                  href={app.resumeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-brand-600 hover:underline font-semibold"
                                >
                                  <span>View Submitted Resume</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center sm:self-center shrink-0">
                        {getStatusBadge(app.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
