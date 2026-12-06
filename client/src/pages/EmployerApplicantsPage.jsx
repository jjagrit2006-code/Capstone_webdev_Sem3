import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Mail,
  Save,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import { useToast } from '../hooks/useToast';

const STATUS_OPTIONS = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];

export function EmployerApplicantsPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await applicationService.getJobApplicants(id);
        if (!active) return;
        setJob(data.job);
        const list = data.applicants || [];
        setApplicants(list);
        const initialDrafts = {};
        list.forEach((app) => {
          initialDrafts[app._id] = {
            status: app.status,
            recruiterNotes: app.recruiterNotes || '',
          };
        });
        setDrafts(initialDrafts);
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load applicants.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, showToast]);

  const handleSaveApplicant = async (applicationId) => {
    const draft = drafts[applicationId];
    if (!draft) return;

    setSavingId(applicationId);
    try {
      const res = await applicationService.updateApplicationStatus(applicationId, {
        status: draft.status,
        recruiterNotes: draft.recruiterNotes,
      });
      setApplicants((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? {
                ...app,
                status: res.application.status,
                recruiterNotes: res.application.recruiterNotes,
              }
            : app
        )
      );
      showToast('Applicant status and notes updated.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update applicant.'), 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout
      title={job ? `Applicants: ${job.title}` : 'Job Applicants'}
      subtitle="Inspect candidate profiles, review resumes, and update application statuses."
      actions={
        <Link
          to="/employer/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants yet"
          description="When candidates apply to this posting, their profiles and resumes will appear here."
        />
      ) : (
        <div className="space-y-5">
          {applicants.map((app) => {
            const candidate = app.candidateId || {};
            const profile = app.candidateProfile || {};
            const draft = drafts[app._id] || {
              status: app.status,
              recruiterNotes: app.recruiterNotes || '',
            };

            return (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900">
                        {candidate.name || 'Candidate'}
                      </h2>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                      <Mail className="h-4 w-4 text-slate-400" />
                      {candidate.email}
                    </p>
                    {profile.headline ? (
                      <p className="mt-1.5 text-sm font-medium text-slate-700">
                        {profile.headline}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <span className="text-xs text-slate-500">
                      Applied {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                    {app.resumeSnapshot ? (
                      <a
                        href={resolveAssetUrl(app.resumeSnapshot)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        Open Resume PDF
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div className="space-y-4">
                    {profile.skills?.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Skills
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {profile.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {profile.education?.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Education
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                          {profile.education.map((edu, idx) => (
                            <li key={idx}>
                              <strong className="text-slate-800">{edu.degree}</strong>{' '}
                              {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''} &mdash;{' '}
                              {edu.institution}
                              {edu.grade ? ` (${edu.grade})` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {profile.experience?.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Experience
                        </p>
                        <ul className="mt-1.5 space-y-1.5 text-xs text-slate-600">
                          {profile.experience.map((exp, idx) => (
                            <li key={idx}>
                              <strong className="text-slate-800">{exp.title}</strong> at{' '}
                              {exp.company}
                              {exp.description ? (
                                <p className="mt-0.5 text-slate-500">{exp.description}</p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {(profile.links?.github ||
                      profile.links?.linkedin ||
                      profile.links?.portfolio) ? (
                      <div className="flex flex-wrap gap-3 text-xs font-medium text-blue-600">
                        {profile.links.github ? (
                          <a
                            href={profile.links.github}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            GitHub
                          </a>
                        ) : null}
                        {profile.links.linkedin ? (
                          <a
                            href={profile.links.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            LinkedIn
                          </a>
                        ) : null}
                        {profile.links.portfolio ? (
                          <a
                            href={profile.links.portfolio}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            Portfolio
                          </a>
                        ) : null}
                      </div>
                    ) : null}

                    {app.coverLetter ? (
                      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                        <p className="mb-1 font-semibold uppercase tracking-wide text-slate-400">
                          Cover Letter
                        </p>
                        <p className="whitespace-pre-line">{app.coverLetter}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Review Decision &amp; Notes
                    </h3>
                    <div className="mt-3 space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Application Status
                        </label>
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [app._id]: { ...draft, status: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Recruiter Notes (internal)
                        </label>
                        <textarea
                          rows={3}
                          value={draft.recruiterNotes}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [app._id]: { ...draft, recruiterNotes: e.target.value },
                            }))
                          }
                          placeholder="Add interview feedback or screening notes..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={savingId === app._id}
                        onClick={() => handleSaveApplicant(app._id)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                      >
                        <Save className="h-4 w-4" />
                        {savingId === app._id ? 'Saving...' : 'Save Review'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
