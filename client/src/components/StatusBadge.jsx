const STATUS_STYLES = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Shortlisted: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Interview: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',

  open: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  closed: 'bg-slate-100 text-slate-600 ring-slate-500/20',

  verified: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',

  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  suspended: 'bg-rose-50 text-rose-700 ring-rose-600/20',

  Internship: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  'Full-Time': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'Part-Time': 'bg-teal-50 text-teal-700 ring-teal-600/20',

  Remote: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'On-site': 'bg-slate-100 text-slate-700 ring-slate-500/20',
  Hybrid: 'bg-purple-50 text-purple-700 ring-purple-600/20',
};

export function StatusBadge({ status, label }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const text = label || String(status || '');
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${style}`}
    >
      {text}
    </span>
  );
}
