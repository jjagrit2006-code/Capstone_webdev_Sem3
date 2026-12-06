import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileText } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import { useToast } from '../hooks/useToast';

const STATUS_TABS = ['All', 'Applied', 'Shortlisted', 'Interview', 'Rejected'];

export function CandidateApplicationsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await applicationService.getMyApplications();
        if (active) setApplications(data.applications || []);
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load applications.'), 'error');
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

  const filtered =
    filterStatus === 'All'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Follow your progress across every job and internship you applied for."
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your applications..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={
            filterStatus === 'All'
              ? 'No applications submitted yet'
              : `No ${filterStatus.toLowerCase()} applications`
          }
          description="Browse open positions and submit your application with your resume."
          action={
            <Link
              to="/jobs"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const job = app.jobId;
            return (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={app.status} />
                      {job?.type ? <StatusBadge status={job.type} /> : null}
                      {job?.workMode ? <StatusBadge status={job.workMode} /> : null}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {job ? (
                        <Link to={`/jobs/${job._id}`} className="hover:text-blue-600">
                          {job.title}
                        </Link>
                      ) : (
                        'Position Unavailable'
                      )}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {job?.companyId?.name || 'Company'} &middot;{' '}
                      {job?.location || 'Location N/A'}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">
                      Applied on{' '}
                      {new Date(app.appliedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    {app.resumeSnapshot ? (
                      <a
                        href={resolveAssetUrl(app.resumeSnapshot)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Resume Snapshot
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>

                {app.coverLetter ? (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Cover Letter
                    </p>
                    <p className="whitespace-pre-line">{app.coverLetter}</p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
