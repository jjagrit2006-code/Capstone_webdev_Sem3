import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Building2,
  Calendar,
  DollarSign,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function JobCard({ job }) {
  const company = job.companyId || {};
  const deadlineDate = new Date(job.deadline);
  const isExpired = deadlineDate < new Date();
  const formattedDeadline = deadlineDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-11 w-11 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-medium text-slate-600">
                  {company.name || 'Partner Company'}
                </p>
                {company.verificationStatus === 'verified' ? (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-blue-600"
                    title="Verified company"
                  />
                ) : null}
              </div>
              <h3 className="mt-0.5 line-clamp-1 text-base font-semibold text-slate-900">
                <Link to={`/jobs/${job._id}`} className="hover:text-blue-600">
                  {job.title}
                </Link>
              </h3>
            </div>
          </div>
          <StatusBadge status={job.type} />
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <StatusBadge status={job.workMode} />
          {(job.skills || []).slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
          {job.skills?.length > 3 ? (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              +{job.skills.length - 3} more
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {job.location}
          </span>
          {job.compensation ? (
            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
              <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
              {job.compensation}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1 text-xs ${
              isExpired || job.status === 'closed' ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {job.status === 'closed'
              ? 'Closed'
              : isExpired
                ? `Expired ${formattedDeadline}`
                : `Apply by ${formattedDeadline}`}
          </span>

          <Link
            to={`/jobs/${job._id}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
