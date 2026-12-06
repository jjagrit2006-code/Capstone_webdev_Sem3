import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Edit3,
  PlusCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { companyService } from '../services/companyService';
import { jobService } from '../services/jobService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';

export function EmployerDashboardPage() {
  const { showToast } = useToast();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [companyRes, jobsRes] = await Promise.all([
          companyService.getMyCompany(),
          jobService.getMyJobs(),
        ]);
        if (!active) return;
        setCompany(companyRes.company || null);
        setJobs(jobsRes.jobs || []);
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load employer dashboard.'), 'error');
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

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    setTogglingId(job._id);
    try {
      const res = await jobService.updateJob(job._id, { status: nextStatus });
      setJobs((prev) =>
        prev.map((item) =>
          item._id === job._id ? { ...item, status: res.job.status } : item
        )
      );
      showToast(`Job marked as ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update job status.'), 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await jobService.deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast('Job posting deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete job.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantCount || 0), 0);
  const openCount = jobs.filter((j) => j.status === 'open').length;

  return (
    <DashboardLayout
      title="Employer Dashboard"
      subtitle="Manage your company profile, open roles, and candidate pipelines."
      actions={
        company ? (
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <PlusCircle className="h-4 w-4" />
            Post New Job
          </Link>
        ) : (
          <Link
            to="/employer/company"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Building2 className="h-4 w-4" />
            Create Company Profile
          </Link>
        )
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading employer workspace..." />
      ) : (
        <div className="space-y-6">
          {!company ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-amber-900">
                  Company profile required
                </h2>
                <p className="mt-0.5 text-xs text-amber-800">
                  Set up your company profile before publishing internships or full-time
                  job listings.
                </p>
              </div>
              <Link
                to="/employer/company"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              >
                <Building2 className="h-4 w-4" />
                Create Company
              </Link>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-slate-900">{company.name}</h2>
                  <StatusBadge status={company.verificationStatus} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {company.location || 'Location not set'}
                </p>
              </div>
              <Link
                to="/employer/company"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Company Profile
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Postings</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{jobs.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Open Positions</p>
              <p className="mt-2 text-2xl font-bold text-emerald-600">{openCount}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Applicants</p>
              <p className="mt-2 text-2xl font-bold text-blue-600">{totalApplicants}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Your Job Postings</h2>
            </div>

            {jobs.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Briefcase}
                  title="No jobs posted yet"
                  description="Create your first job or internship listing to start receiving applications."
                  action={
                    company ? (
                      <Link
                        to="/employer/jobs/new"
                        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        Post a Job
                      </Link>
                    ) : null
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Role</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Deadline</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Applicants</th>
                      <th className="px-6 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {jobs.map((job) => (
                      <tr key={job._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <Link
                            to={`/jobs/${job._id}`}
                            className="font-semibold text-slate-900 hover:text-blue-600"
                          >
                            {job.title}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {job.workMode} &middot; {job.location}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={job.type} />
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-600">
                          {new Date(job.deadline).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={job.status} />
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            to={`/employer/jobs/${job._id}/applicants`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Users className="h-3.5 w-3.5" />
                            {job.applicantCount || 0}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={togglingId === job._id}
                              onClick={() => handleToggleStatus(job)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                            >
                              {job.status === 'open' ? 'Close' : 'Reopen'}
                            </button>
                            <Link
                              to={`/employer/jobs/${job._id}/edit`}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                              title="Edit job"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(job)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete job"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete job posting?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}" and all of its submitted applications?`}
        confirmLabel="Delete Job"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
