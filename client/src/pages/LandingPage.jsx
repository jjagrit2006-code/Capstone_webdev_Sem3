import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  GraduationCap,
  Search,
  Sparkles,
} from 'lucide-react';
import { jobService } from '../services/jobService';
import { JobCard } from '../components/JobCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';

const QUICK_FILTERS = [
  { label: 'All Internships', query: '?type=Internship' },
  { label: 'Full-Time Roles', query: '?type=Full-Time' },
  { label: 'Remote Friendly', query: '?workMode=Remote' },
  { label: 'Hybrid Opportunities', query: '?workMode=Hybrid' },
  { label: 'React & Frontend', query: '?skill=React' },
  { label: 'Node.js & Backend', query: '?skill=Node.js' },
];

export function LandingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    openJobs: 0,
    internships: 0,
    fullTimeJobs: 0,
    verifiedCompanies: 0,
  });
  const [internships, setInternships] = useState([]);
  const [fullTimeJobs, setFullTimeJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadLandingData() {
      try {
        const [overviewRes, internRes, fullTimeRes] = await Promise.all([
          jobService.getOverview(),
          jobService.getJobs({ type: 'Internship', limit: 3 }),
          jobService.getJobs({ type: 'Full-Time', limit: 3 }),
        ]);
        if (!active) return;
        setStats(overviewRes.stats || {});
        setInternships(internRes.jobs || []);
        setFullTimeJobs(fullTimeRes.jobs || []);
      } catch {
        // Landing page still renders cleanly with fallback empty state.
      } finally {
        if (active) setLoading(false);
      }
    }
    loadLandingData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/jobs?search=${encodeURIComponent(trimmed)}` : '/jobs');
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3.5 py-1 text-xs font-semibold text-blue-200 ring-1 ring-inset ring-blue-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              Verified employers &amp; campus-ready opportunities
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Launch your career with internships and roles built for builders.
            </h1>

            <p className="mt-4 text-base text-slate-300 sm:text-lg">
              Discover curated internships, part-time engagements, and full-time engineering
              positions. Track every application in real time.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search role, skill (e.g. React, Python), or location..."
                  className="w-full rounded-xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Find Opportunities
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {QUICK_FILTERS.map((item) => (
                <Link
                  key={item.label}
                  to={`/jobs${item.query}`}
                  className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-white/20"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
              <p className="text-2xl font-bold text-white">{stats.openJobs}</p>
              <p className="mt-1 text-xs text-slate-300">Open Positions</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
              <p className="text-2xl font-bold text-blue-300">{stats.internships}</p>
              <p className="mt-1 text-xs text-slate-300">Active Internships</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
              <p className="text-2xl font-bold text-emerald-300">{stats.fullTimeJobs}</p>
              <p className="mt-1 text-xs text-slate-300">Full-Time Roles</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
              <p className="text-2xl font-bold text-amber-300">{stats.verifiedCompanies}</p>
              <p className="mt-1 text-xs text-slate-300">Verified Companies</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <GraduationCap className="h-4 w-4" />
              Featured Internships
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Kickstart with hands-on internships
            </h2>
          </div>
          <Link
            to="/jobs?type=Internship"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all internships
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <LoadingSpinner label="Loading featured internships..." />
          ) : internships.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {internships.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No internships posted yet"
              description="Check back soon or browse all available roles."
            />
          )}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
                <Briefcase className="h-4 w-4" />
                Featured Full-Time Roles
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Grow with engineering-led teams
              </h2>
            </div>
            <Link
              to="/jobs?type=Full-Time"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all full-time jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6">
            {loading ? (
              <LoadingSpinner label="Loading full-time positions..." />
            ) : fullTimeJobs.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {fullTimeJobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No full-time jobs available right now"
                description="Explore internships or check back later for full-time openings."
              />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              For Students &amp; Candidates
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Build a structured profile with education, skills, and a PDF resume. Apply
              in seconds and receive instant status updates from recruiters.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Create Candidate Profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              For Employers &amp; Recruiters
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Publish internships and full-time roles, review verified applicant
              portfolios and resumes, and manage your hiring pipeline effortlessly.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Post an Opportunity
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
