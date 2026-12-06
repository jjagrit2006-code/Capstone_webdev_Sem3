import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { companyService } from '../services/companyService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';

export function EmployerCompanyPage() {
  const { showToast } = useToast();
  const [companyId, setCompanyId] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [form, setForm] = useState({
    name: '',
    description: '',
    website: '',
    logoUrl: '',
    location: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await companyService.getMyCompany();
        if (!active) return;
        if (data.company) {
          setCompanyId(data.company._id);
          setVerificationStatus(data.company.verificationStatus);
          setForm({
            name: data.company.name || '',
            description: data.company.description || '',
            website: data.company.website || '',
            logoUrl: data.company.logoUrl || '',
            location: data.company.location || '',
          });
        }
      } catch (err) {
        if (active) {
          showToast(extractErrorMessage(err, 'Failed to load company profile.'), 'error');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      showToast('Company name must be at least 2 characters.', 'error');
      return;
    }
    if (form.description.trim().length < 10) {
      showToast('Company description must be at least 10 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = companyId
        ? await companyService.updateCompany(companyId, form)
        : await companyService.createCompany(form);
      setCompanyId(res.company._id);
      setVerificationStatus(res.company.verificationStatus);
      showToast(
        companyId ? 'Company profile updated!' : 'Company profile created!',
        'success'
      );
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save company profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Company Profile"
      subtitle="Present your organization to candidates and track verification status."
    >
      {loading ? (
        <LoadingSpinner label="Loading company details..." />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {companyId ? (
            <div className="mb-6 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-700">
                Verification Status
              </span>
              <StatusBadge status={verificationStatus} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="TechCorp Labs"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell candidates about your mission, products, and engineering culture..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Bengaluru, India / Remote"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Website URL
                </label>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://company.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Logo URL (optional)
              </label>
              <input
                type="url"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="https://company.com/logo.png"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving
                  ? 'Saving...'
                  : companyId
                    ? 'Update Company'
                    : 'Create Company'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
