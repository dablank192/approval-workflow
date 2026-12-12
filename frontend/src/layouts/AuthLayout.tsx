import * as React from 'react';
import { CheckSquare } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-canvas px-4 py-8 sm:flex sm:flex-col sm:items-center sm:justify-center sm:py-12">
      <div className="mx-auto w-full max-w-[420px] space-y-6">
        <div className="flex items-center justify-center gap-2.5 text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-white">
            <CheckSquare className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Approval Workflow</span>
        </div>
        {children}
      </div>
    </div>
  );
}
