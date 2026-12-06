import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { jobService } from '../services/jobService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { JobCard } from '../components/JobCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    workMode: searchParams.get('workMode') || '',
    location: searchParams.get('location') || '',
    skill: searchParams.get('skill') || '',
  });
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nextFilters = {
      search: searchParams.get('search') || '',
      type: searchParams.get('type') || '',
      workMode: searchParams.get('workMode') || '',
      location: searchParams.get('location') || '',
      skill: searchParams.get('skill') || '',
    };
    const nextPage = Math.max(1, Number(searchParams.get('page')) || 1);
    setFilters(nextFilters);
    setPage(nextPage);

    let active = true;
    async function loadJobs() {
      setLoading(true);
      try {
        const data = await jobService.getJobs({ ...nextFilters, page: nextPage, limit: 9 });
        if (!active) return;
        setJobs(data.jobs || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load jobs.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJobs();
    return () => {
      active = false;
    };
  }, [searchParams, showToast]);

  const applyParams = (nextFilters, nextPage = 1) => {
    const params = new URLSearchParams();
    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value && String(value).trim()) {
        params.set(key, String(value).trim());
      }
    });
    if (nextPage > 1) {
      params.set('page', String(nextPage));
    }
    setSearchParams(params);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    applyParams(filters, 1);
  };

  const handleSelectChange = (field, value) => {
    const updated = { ...filters, [field]: value };
    setFilters(updated);
    applyParams(updated, 1);
  };

  const handleReset = () => {
    const cleared = { search: '', type: '', workMode: '', location: '', skill: '' };
    setFilters(cleared);
    setSearchParams({});
  };

  const hasActiveFilters = Object.values(filters).some((v) => v.trim() !== '');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Browse Jobs &amp; Internships
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter open positions by role type, work mode, location, and required skills.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Keyword
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Title, description, skill..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Job Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => handleSelectChange('type', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All Types</option>
              <option value="Internship">Internship</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Work Mode
            </label>
            <select
              value={filters.workMode}
              onChange={(e) => handleSelectChange('workMode', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Location
            </label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              placeholder="City or Remote"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Skill
            </label>
            <input
              type="text"
              value={filters.skill}
              onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
              placeholder="e.g. React, Python"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{jobs.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.total}</span> open
            opportunities
          </p>
          <div className="flex items-center gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            ) : null}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Search className="h-4 w-4" />
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Searching opportunities..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching positions found"
          description="Try broadening your search keywords or clearing some filters."
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Clear all filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {pagination.pages > 1 ? (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => applyParams(filters, page - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <span className="px-3 text-sm font-medium text-slate-600">
                Page {pagination.page} of {pagination.pages}
              </span>

              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => applyParams(filters, page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
