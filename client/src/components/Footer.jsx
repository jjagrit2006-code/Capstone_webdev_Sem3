import { Link } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-7 w-7" />
          <span className="text-sm font-semibold text-slate-900">
            LaunchPad Job &amp; Internship Portal
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-500">
          <Link to="/jobs" className="hover:text-slate-900">
            Explore Jobs
          </Link>
          <Link to="/jobs?type=Internship" className="hover:text-slate-900">
            Internships
          </Link>
          <Link to="/register" className="hover:text-slate-900">
            For Employers
          </Link>
          <Link to="/login" className="hover:text-slate-900">
            Sign In
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} LaunchPad Portal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
