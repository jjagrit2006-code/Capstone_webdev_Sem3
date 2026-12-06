import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Globe,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import { jobService } from '../services/jobService';
import { candidateService } from '../services/candidateService';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';

export function JobDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [myApplication, setMyApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeSnapshot, setResumeSnapshot] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDetails() {
      setLoading(true);
      try {
        const data = await jobService.getJobById(id);
        if (!active) return;
        setJob(data.job);
        setHasApplied(Boolean(data.hasApplied));
        setMyApplication(data.myApplication || null);

        if (user?.role === 'candidate') {
          try {
            const profileData = await candidateService.getProfile();
            if (active && profileData.profile?.resumeUrl) {
              setResumeSnapshot(profileData.profile.resumeUrl);
            }
          } catch {
            // Candidate can still enter a resume link in the modal.
          }
        }
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load job details.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetails();
    return () => {
      active = false;
    };
  }, [id, user, showToast]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeSnapshot.trim()) {
      showToast('Please provide a resume URL or upload a resume in your profile first.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await applicationService.applyToJob(job._id, {
        coverLetter,
        resumeSnapshot: resumeSnapshot.trim(),
      });
      setHasApplied(true);
      setMyApplication(res.application);
      setApplyOpen(false);
      showToast('Application submitted successfully!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not submit application.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading job details..." />;
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          title="Job not found"
          description="This job posting may have been removed or the link is invalid."
          action={
            <Link
              to="/jobs"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Browse Open Jobs
            </Link>
          }
        />
      </div>
    );
  }

  const company = job.companyId || {};
  const deadlineDate = new Date(job.deadline);
  const isExpired = deadlineDate < new Date();
  const isClosed = job.status !== 'open' || isExpired;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all jobs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={job.type} />
                  <StatusBadge status={job.workMode} />
                  <StatusBadge status={isClosed ? 'closed' : 'open'} label={isClosed ? 'Closed / Expired' : 'Open'} />
                </div>
                <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    {company.name}
                    {company.verificationStatus === 'verified' ? (
                      <BadgeCheck className="h-4 w-4 text-blue-600" />
                    ) : null}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {job.location}
                  </span>
                  {job.compensation ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <DollarSign className="h-4 w-4" />
                      {job.compensation}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span>
                Application deadline:{' '}
                <strong className={isExpired ? 'text-rose-600' : 'text-slate-900'}>
                  {deadlineDate.toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </strong>
              </span>
            </div>

            <div className="mt-8 space-y-6">
              <section>
                <h2 className="text-base font-semibold text-slate-900">Role Description</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {job.description}
                </p>
              </section>

              {job.eligibility ? (
                <section>
                  <h2 className="text-base font-semibold text-slate-900">Eligibility</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {job.eligibility}
                  </p>
                </section>
              ) : null}

              {job.skills?.length > 0 ? (
                <section>
                  <h2 className="text-base font-semibold text-slate-900">Required Skills</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Application</h2>

            <div className="mt-4">
              {!isAuthenticated ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Sign in with a candidate account to submit your application.
                  </p>
                  <Link
                    to="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Sign in to Apply
                  </Link>
                </div>
              ) : user.role !== 'candidate' ? (
                <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  Logged in as <span className="font-semibold capitalize">{user.role}</span>.
                  Only candidate accounts can submit job applications.
                </p>
              ) : hasApplied ? (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-sm font-semibold">Already Applied</span>
                  </div>
                  {myApplication?.status ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-700">
                      <span>Current status:</span>
                      <StatusBadge status={myApplication.status} />
                    </div>
                  ) : null}
                  <Link
                    to="/candidate/applications"
                    className="block text-xs font-semibold text-emerald-800 underline"
                  >
                    Track in My Applications
                  </Link>
                </div>
              ) : isClosed ? (
                <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-center text-sm font-semibold text-slate-600">
                  Closed / Expired — Applications are no longer accepted
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setApplyOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" />
                  Apply Now
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 className="h-6 w-6" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {company.name}
                  </h3>
                  {company.verificationStatus === 'verified' ? (
                    <BadgeCheck className="h-4 w-4 text-blue-600" />
                  ) : null}
                </div>
                {company.location ? (
                  <p className="text-xs text-slate-500">{company.location}</p>
                ) : null}
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {company.description}
            </p>

            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                <Globe className="h-4 w-4" />
                Visit company website
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {applyOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Apply for {job.title}
                </h2>
                <p className="text-xs text-slate-500">{company.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Resume Snapshot (URL or uploaded PDF)
                </label>
                <input
                  type="text"
                  required
                  value={resumeSnapshot}
                  onChange={(e) => setResumeSnapshot(e.target.value)}
                  placeholder="https://... or upload PDF in Candidate Profile"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>Pre-filled from your profile when available.</span>
                  {resumeSnapshot ? (
                    <a
                      href={resolveAssetUrl(resumeSnapshot)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Preview resume
                    </a>
                  ) : (
                    <Link to="/candidate/profile" className="font-medium text-blue-600 hover:underline">
                      Upload PDF in Profile
                    </Link>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Cover Letter
                </label>
                <textarea
                  rows={5}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Share why you are a great fit for this role and highlight relevant projects..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
