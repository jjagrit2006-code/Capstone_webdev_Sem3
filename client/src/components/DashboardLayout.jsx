import { NavLink } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  FileText,
  LayoutDashboard,
  PlusCircle,
  Settings,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';

const ROLE_NAV = {
  candidate: [
    { to: '/candidate/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/candidate/applications', label: 'My Applications', icon: FileText },
    { to: '/candidate/profile', label: 'Profile & Resume', icon: UserCheck },
    { to: '/jobs', label: 'Browse Jobs', icon: Briefcase },
  ],
  employer: [
    { to: '/employer/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/employer/company', label: 'Company Profile', icon: Building2 },
    { to: '/employer/jobs/new', label: 'Post a Job', icon: PlusCircle },
  ],
  admin: [
    { to: '/admin', label: 'Admin Console', icon: ShieldCheck },
    { to: '/jobs', label: 'Public Listings', icon: Briefcase },
  ],
};

export function DashboardLayout({ title, subtitle, actions = null, children }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const roleItems = ROLE_NAV[user?.role] || [];

  const commonItems = [
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { to: '/settings', label: 'Account Settings', icon: Settings },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {user?.role} workspace
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>

            <nav className="flex flex-col gap-1">
              {roleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}

              <div className="my-2 border-t border-slate-100" />

              {commonItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-9">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
