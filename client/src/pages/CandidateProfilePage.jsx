import { useEffect, useState } from 'react';
import {
  ExternalLink,
  FileUp,
  Link2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { candidateService } from '../services/candidateService';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import { useToast } from '../hooks/useToast';

const EMPTY_EDUCATION = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startYear: '',
  endYear: '',
  grade: '',
};

const EMPTY_EXPERIENCE = {
  title: '',
  company: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
};

function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function CandidateProfilePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [headline, setHeadline] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [resumeUrl, setResumeUrl] = useState('');
  const [links, setLinks] = useState({ github: '', linkedin: '', portfolio: '' });

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const data = await candidateService.getProfile();
        if (!active) return;
        const p = data.profile;
        setHeadline(p.headline || '');
        setSkills(p.skills || []);
        setEducation(
          (p.education || []).map((item) => ({
            ...EMPTY_EDUCATION,
            ...item,
            startYear: item.startYear || '',
            endYear: item.endYear || '',
          }))
        );
        setExperience(
          (p.experience || []).map((item) => ({
            ...EMPTY_EXPERIENCE,
            ...item,
            startDate: formatDateInput(item.startDate),
            endDate: formatDateInput(item.endDate),
          }))
        );
        setResumeUrl(p.resumeUrl || '');
        setLinks({
          github: p.links?.github || '',
          linkedin: p.links?.linkedin || '',
          portfolio: p.links?.portfolio || '',
        });
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load profile.'), 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [showToast]);

  const addSkill = () => {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkills((prev) => [...prev, cleaned]);
    }
    setSkillInput('');
  };

  const removeSkill = (target) => {
    setSkills((prev) => prev.filter((s) => s !== target));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Only PDF files (.pdf) are allowed.', 'error');
      return;
    }

    setUploadingResume(true);
    try {
      const data = await candidateService.uploadResumeFile(file);
      setResumeUrl(data.resumeUrl);
      showToast('Resume PDF uploaded successfully!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Resume upload failed.'), 'error');
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    for (const entry of education) {
      if (!entry.institution.trim() || !entry.degree.trim()) {
        showToast('Each education entry must include institution and degree.', 'error');
        return;
      }
    }
    for (const entry of experience) {
      if (!entry.title.trim() || !entry.company.trim()) {
        showToast('Each experience entry must include job title and company.', 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        headline,
        skills,
        education: education.map((item) => ({
          ...item,
          startYear: item.startYear ? Number(item.startYear) : undefined,
          endYear: item.endYear ? Number(item.endYear) : undefined,
        })),
        experience,
        resumeUrl,
        links,
      };
      await candidateService.updateProfile(payload);
      showToast('Candidate profile saved!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Candidate Profile & Resume"
      subtitle="Keep your skills, education, experience, and resume up to date."
    >
      {loading ? (
        <LoadingSpinner label="Loading your profile..." />
      ) : (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Summary &amp; Links</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Computer Science Junior | React, Node.js & Cloud Enthusiast"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={links.github}
                    onChange={(e) => setLinks({ ...links, github: e.target.value })}
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={links.linkedin}
                    onChange={(e) => setLinks({ ...links, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={links.portfolio}
                    onChange={(e) => setLinks({ ...links, portfolio: e.target.value })}
                    placeholder="https://yourportfolio.dev"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Resume (PDF Upload or URL)</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 text-center">
                  <FileUp className="h-6 w-6 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-800">
                    {uploadingResume ? 'Uploading PDF...' : 'Upload PDF Resume'}
                  </span>
                  <span className="text-xs text-slate-500">
                    PDF only, maximum 5 MB
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleResumeUpload}
                    disabled={uploadingResume}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-col justify-between space-y-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Link2 className="h-3.5 w-3.5" />
                    Or Direct Resume Link
                  </label>
                  <input
                    type="text"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://example.com/my-resume.pdf"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                {resumeUrl ? (
                  <a
                    href={resolveAssetUrl(resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
                  >
                    View current resume
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">No resume attached yet.</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Skills</h2>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill (e.g. React) and press Add"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.length === 0 ? (
                <p className="text-xs text-slate-500">No skills added yet.</p>
              ) : (
                skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="rounded-full p-0.5 hover:bg-blue-100"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Education</h2>
              <button
                type="button"
                onClick={() => setEducation((prev) => [...prev, { ...EMPTY_EDUCATION }])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Education
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {education.length === 0 ? (
                <p className="text-sm text-slate-500">No education entries added yet.</p>
              ) : (
                education.map((edu, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Education #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEducation((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={edu.institution}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, institution: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="Institution / University *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, degree: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="Degree (e.g. B.Tech, B.S.) *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={edu.fieldOfStudy}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, fieldOfStudy: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="Field of Study"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={edu.grade}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, grade: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="Grade / CGPA"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        value={edu.startYear}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, startYear: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="Start Year (e.g. 2023)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        value={edu.endYear}
                        onChange={(e) => {
                          const next = [...education];
                          next[index] = { ...edu, endYear: e.target.value };
                          setEducation(next);
                        }}
                        placeholder="End Year (e.g. 2027)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Experience</h2>
              <button
                type="button"
                onClick={() => setExperience((prev) => [...prev, { ...EMPTY_EXPERIENCE }])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Experience
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {experience.length === 0 ? (
                <p className="text-sm text-slate-500">No experience entries added yet.</p>
              ) : (
                experience.map((exp, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Experience #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExperience((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={exp.title}
                        onChange={(e) => {
                          const next = [...experience];
                          next[index] = { ...exp, title: e.target.value };
                          setExperience(next);
                        }}
                        placeholder="Role Title *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...experience];
                          next[index] = { ...exp, company: e.target.value };
                          setExperience(next);
                        }}
                        placeholder="Company / Organization *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">Start Date</label>
                        <input
                          type="date"
                          value={exp.startDate}
                          onChange={(e) => {
                            const next = [...experience];
                            next[index] = { ...exp, startDate: e.target.value };
                            setExperience(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">End Date</label>
                        <input
                          type="date"
                          disabled={exp.current}
                          value={exp.current ? '' : exp.endDate}
                          onChange={(e) => {
                            const next = [...experience];
                            next[index] = { ...exp, endDate: e.target.value };
                            setExperience(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                    <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => {
                          const next = [...experience];
                          next[index] = { ...exp, current: e.target.checked };
                          setExperience(next);
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      I currently work here
                    </label>

                    <textarea
                      rows={3}
                      value={exp.description}
                      onChange={(e) => {
                        const next = [...experience];
                        next[index] = { ...exp, description: e.target.value };
                        setExperience(next);
                      }}
                      placeholder="Describe your responsibilities and achievements..."
                      className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                ))
              )}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving profile...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
