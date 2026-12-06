import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { companyService } from '../services/companyService';
import { jobService } from '../services/jobService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';

function defaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

export function EmployerJobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [hasCompany, setHasCompany] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'Internship',
    workMode: 'Remote',
    location: '',
    compensation: '',
    skillsText: '',
    eligibility: '',
    deadline: defaultDeadline(),
    status: 'open',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const companyRes = await companyService.getMyCompany();
        if (!active) return;
        setHasCompany(Boolean(companyRes.company));

        if (isEdit) {
          const jobRes = await jobService.getJobById(id);
          if (!active) return;
          const j = jobRes.job;
          setForm({
            title: j.title || '',
            description: j.description || '',
            type: j.type || 'Internship',
            workMode: j.workMode || 'Remote',
            location: j.location || '',
            compensation: j.compensation || '',
            skillsText: (j.skills || []).join(', '),
            eligibility: j.eligibility || '',
            deadline: j.deadline ? new Date(j.deadline).toISOString().slice(0, 10) : defaultDeadline(),
            status: j.status || 'open',
          });
        }
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load form data.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit, showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      showToast('Job title must be at least 3 characters.', 'error');
      return;
    }
    if (form.description.trim().length < 20) {
      showToast('Description must be at least 20 characters.', 'error');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type,
      workMode: form.workMode,
      location: form.location.trim(),
      compensation: form.compensation.trim(),
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      eligibility: form.eligibility.trim(),
      deadline: form.deadline,
      ...(isEdit ? { status: form.status } : {}),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await jobService.updateJob(id, payload);
        showToast('Job posting updated!', 'success');
      } else {
        await jobService.createJob(payload);
        showToast('Job posting published!', 'success');
      }
      navigate('/employer/dashboard');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save job posting.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Job Posting' : 'Post a Job or Internship'}
      subtitle="Provide clear role expectations, required skills, and application deadline."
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
        <LoadingSpinner label="Preparing job editor..." />
      ) : !hasCompany && !isEdit ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-base font-semibold text-amber-900">
            Create your company profile first
          </h2>
          <p className="mt-1 text-sm text-amber-800">
            You must set up a company profile before posting jobs or internships.
          </p>
          <Link
            to="/employer/company"
            className="mt-4 inline-block rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Go to Company Profile
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Frontend Engineering Intern (React)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Role Type *
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="Internship">Internship</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Work Mode *
              </label>
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Application Deadline *
              </label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Location *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Bengaluru, India or Remote"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Compensation / Stipend
              </label>
              <input
                type="text"
                value={form.compensation}
                onChange={(e) => setForm({ ...form, compensation: e.target.value })}
                placeholder="e.g. $1,200 / month or $85,000 / year"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="React, Node.js, MongoDB, Tailwind CSS"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Role Description *
            </label>
            <textarea
              rows={5}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe responsibilities, tech stack, and what the candidate will learn or build..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Eligibility Criteria
            </label>
            <textarea
              rows={2}
              value={form.eligibility}
              onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
              placeholder="e.g. Final-year CS/IT students or graduates with 0-1 years experience"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {isEdit ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Listing Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/employer/dashboard"
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Posting'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
