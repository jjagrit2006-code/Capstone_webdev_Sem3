import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Search,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { adminService } from '../services/adminService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userSearch, setUserSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [jobSearch, setJobSearch] = useState('');

  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    target: null,
    loading: false,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, companiesRes, jobsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
        adminService.getCompanies(),
        adminService.getJobs(),
      ]);
      setStats(statsRes.stats);
      setUsers(usersRes.users || []);
      setCompanies(companiesRes.companies || []);
      setJobs(jobsRes.jobs || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load admin console.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerifyCompany = async (companyId, verificationStatus) => {
    try {
      const res = await adminService.verifyCompany(companyId, verificationStatus);
      setCompanies((prev) =>
        prev.map((c) => (c._id === companyId ? res.company : c))
      );
      const statsRes = await adminService.getStats();
      setStats(statsRes.stats);
      showToast(`Company marked as ${verificationStatus}.`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update company status.'), 'error');
    }
  };

  const executeConfirmAction = async () => {
    const { type, target } = confirmState;
    if (!target) return;

    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (type === 'toggleUser') {
        const res = await adminService.toggleUserStatus(target._id, !target.isActive);
        setUsers((prev) => prev.map((u) => (u._id === target._id ? res.user : u)));
        showToast(
          `User ${res.user.isActive ? 'activated' : 'suspended'} successfully.`,
          'success'
        );
      } else if (type === 'deleteJob') {
        await adminService.deleteJob(target._id);
        setJobs((prev) => prev.filter((j) => j._id !== target._id));
        showToast('Job listing removed.', 'success');
      }
      const statsRes = await adminService.getStats();
      setStats(statsRes.stats);
      setConfirmState({ open: false, type: null, target: null, loading: false });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Action failed.'), 'error');
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const filteredCompanies = companies.filter((c) =>
    companyFilter ? c.verificationStatus === companyFilter : true
  );

  const filteredJobs = jobs.filter((j) => {
    const q = jobSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      j.title.toLowerCase().includes(q) ||
      (j.companyId?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout
      title="Admin Console"
      subtitle="Monitor platform health, manage user access, verify employers, and moderate listings."
    >
      {loading ? (
        <LoadingSpinner label="Loading platform administration data..." />
      ) : (
        <div className="space-y-6">
          {stats ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Total Users</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.users.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.users.suspended} suspended
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Companies</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.companies.total}
                </p>
                <p className="mt-1 text-xs text-amber-600">
                  {stats.companies.pending} pending review
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Job Postings</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.jobs.total}
                </p>
                <p className="mt-1 text-xs text-emerald-600">
                  {stats.jobs.open} open
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Applications</p>
                <p className="mt-2 text-2xl font-bold text-blue-600">
                  {stats.applications.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">Across all roles</p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === 'users'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="h-4 w-4" />
              Users ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('companies')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === 'companies'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Companies ({companies.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('jobs')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === 'jobs'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Jobs Moderation ({jobs.length})
            </button>
          </div>

          {tab === 'users' ? (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                <h2 className="text-base font-semibold text-slate-900">User Accounts</h2>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
                  />
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-6">
                  <EmptyState title="No matching users" description="Adjust your search term." />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-semibold">User</th>
                        <th className="px-4 py-3 font-semibold">Role</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-6 py-3 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => {
                        const isSelf = u._id === currentUser?._id;
                        return (
                          <tr key={u._id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-3.5">
                              <p className="font-semibold text-slate-900">{u.name}</p>
                              <p className="text-xs text-slate-500">{u.email}</p>
                            </td>
                            <td className="px-4 py-3.5 capitalize text-slate-700">
                              {u.role}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge
                                status={u.isActive ? 'active' : 'suspended'}
                                label={u.isActive ? 'Active' : 'Suspended'}
                              />
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              {isSelf ? (
                                <span className="text-xs text-slate-400">Current Admin</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({
                                      open: true,
                                      type: 'toggleUser',
                                      target: u,
                                      loading: false,
                                    })
                                  }
                                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                    u.isActive
                                      ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                                      : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                  }`}
                                >
                                  {u.isActive ? 'Suspend' : 'Activate'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {tab === 'companies' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Company Verification Queue
                </h2>
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {filteredCompanies.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="No companies match this filter"
                  description="Try switching the status filter above."
                />
              ) : (
                <div className="space-y-3">
                  {filteredCompanies.map((company) => (
                    <div
                      key={company._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900">
                            {company.name}
                          </h3>
                          <StatusBadge status={company.verificationStatus} />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Owner: {company.ownerId?.name} ({company.ownerId?.email})
                          {company.location ? ` · ${company.location}` : ''}
                        </p>
                        <p className="mt-2 text-sm text-slate-600">{company.description}</p>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={company.verificationStatus === 'verified'}
                          onClick={() => handleVerifyCompany(company._id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={company.verificationStatus === 'rejected'}
                          onClick={() => handleVerifyCompany(company._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-40"
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {tab === 'jobs' ? (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                <h2 className="text-base font-semibold text-slate-900">
                  All Platform Listings
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder="Filter title or company..."
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
                  />
                </div>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Briefcase}
                    title="No job listings found"
                    description="No postings match your search filter."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Posting</th>
                        <th className="px-4 py-3 font-semibold">Company</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-6 py-3 text-right font-semibold">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredJobs.map((job) => (
                        <tr key={job._id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5">
                            <Link
                              to={`/jobs/${job._id}`}
                              className="font-semibold text-slate-900 hover:text-blue-600"
                            >
                              {job.title}
                            </Link>
                            <p className="text-xs text-slate-500">
                              {job.type} &middot; {job.workMode} &middot; {job.location}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {job.companyId?.name || 'Unknown'}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={job.status} />
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  type: 'deleteJob',
                                  target: job,
                                  loading: false,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={
          confirmState.type === 'deleteJob'
            ? 'Remove job listing?'
            : confirmState.target?.isActive
              ? 'Suspend user account?'
              : 'Activate user account?'
        }
        message={
          confirmState.type === 'deleteJob'
            ? `Remove "${confirmState.target?.title}" from the platform? This also deletes its applications and notifies the employer.`
            : confirmState.target?.isActive
              ? `Suspend ${confirmState.target?.name}? They will be blocked from signing in until reactivated.`
              : `Restore active access for ${confirmState.target?.name}?`
        }
        confirmLabel={
          confirmState.type === 'deleteJob'
            ? 'Remove Listing'
            : confirmState.target?.isActive
              ? 'Suspend User'
              : 'Activate User'
        }
        variant={
          confirmState.type === 'toggleUser' && !confirmState.target?.isActive
            ? 'primary'
            : 'danger'
        }
        loading={confirmState.loading}
        onConfirm={executeConfirmAction}
        onCancel={() =>
          setConfirmState({ open: false, type: null, target: null, loading: false })
        }
      />
    </DashboardLayout>
  );
}
