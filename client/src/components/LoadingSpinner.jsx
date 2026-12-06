import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${
        fullScreen ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
