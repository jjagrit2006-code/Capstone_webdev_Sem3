import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle2,
  FileText,
  UserCheck,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { applicationService } from '../services/applicationService';
import { candidateService } from '../services/candidateService';
import { useNotifications } from '../hooks/useNotifications';
import { useToast } from '../hooks/useToast';
import { extractErrorMessage } from '../services/api';

export function CandidateDashboardPage() {
  const { showToast } = useToast();
  const { notifications, unreadCount } = useNotifications();
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [appData, profileData] = await Promise.all([
          applicationService.getMyApplications(),
          candidateService.getProfile(),
        ]);
        if (!active) return;
        setApplications(appData.applications || []);
        setProfile(profileData.profile || null);
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load dashboard.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [showToast]);

  const counts = {
    total: applications.length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    interview: applications.filter((a) => a.status === 'Interview').length,
    rejected: applications.filter((a) => a.status === 'Rejected').length,
  };

  const hasResume = Boolean(profile?.resumeUrl);
  const hasSkills = Boolean(profile?.skills?.length);
  const profileReady = hasResume && hasSkills && Boolean(profile?.headline);

  return (
    <DashboardLayout
      title="Candidate Dashboard"
      subtitle="Track your applications, keep your resume current, and monitor updates."
      actions={
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Briefcase className="h-4 w-4" />
          Browse Jobs
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading candidate dashboard..." />
      ) : (
        <div className="space-y-6">
          {!profileReady ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-amber-900">
                  Complete your candidate profile
                </h2>
                <p className="mt-0.5 text-xs text-amber-800">
                  Add a headline, key skills, and your PDF resume so you can apply to open
                  roles in one click.
                </p>
              </div>
              <Link
                to="/candidate/profile"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              >
                <UserCheck className="h-4 w-4" />
                Update Profile
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
              <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Your profile and resume are ready for applications.</span>
              </div>
              <Link
                to="/candidate/profile"
                className="text-xs font-semibold text-emerald-800 hover:underline"
              >
                Edit profile
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Applied</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{counts.total}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Shortlisted</p>
              <p className="mt-2 text-2xl font-bold text-amber-600">{counts.shortlisted}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Interviews</p>
              <p className="mt-2 text-2xl font-bold text-violet-600">{counts.interview}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
              <p className="mt-2 text-2xl font-bold text-blue-600">{unreadCount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Applications
                </h2>
                <Link
                  to="/candidate/applications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {applications.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No applications yet"
                  description="Start exploring internships and full-time openings that match your skills."
                  action={
                    <Link
                      to="/jobs"
                      className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Explore Openings
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {applications.slice(0, 5).map((app) => (
                    <div
                      key={app._id}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${app.jobId?._id}`}
                          className="truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {app.jobId?.title || 'Job Position'}
                        </Link>
                        <p className="truncate text-xs text-slate-500">
                          {app.jobId?.companyId?.name || 'Company'} &middot; Applied{' '}
                          {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Notifications
                </h2>
                <Link
                  to="/notifications"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Open inbox
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-500">
                  <Bell className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                  No notifications yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((note) => (
                    <div
                      key={note._id}
                      className={`rounded-xl border p-3 text-xs ${
                        note.readAt
                          ? 'border-slate-100 bg-slate-50 text-slate-600'
                          : 'border-blue-200 bg-blue-50 text-slate-900'
                      }`}
                    >
                      <p className="font-medium leading-snug">{note.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
