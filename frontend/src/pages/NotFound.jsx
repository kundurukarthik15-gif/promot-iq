import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slatebg-950 dark:text-slate-100 flex flex-col items-center justify-center p-6 text-center dots-pattern">
      <div className="max-w-md space-y-6 animate-fade">
        <div className="w-20 h-20 rounded-full bg-brand-50 dark:bg-slate-900 border border-brand-100 dark:border-slate-800 flex items-center justify-center text-brand-500 mx-auto">
          <Compass size={40} className="animate-spin-slow" />
        </div>
        
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent">
          404
        </h1>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Page Not Found</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            The page you are looking for does not exist, or has been moved to a different workspace location.
          </p>
        </div>

        <div className="flex justify-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-all shadow-md shadow-brand-600/10"
          >
            <span>Return to Dashboard</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
