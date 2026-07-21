import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { Sun, Moon, Type } from 'lucide-react';

export const Layout = ({ children }) => {
  const { isDark, toggleTheme, fontSize, setFontSize } = useTheme();

  const cycleFontSize = () => {
    if (fontSize === 'normal') setFontSize('large');
    else if (fontSize === 'large') setFontSize('xl');
    else setFontSize('normal');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-200 dark:bg-slatebg-950 dark:text-slate-100 flex flex-col">
      {/* TOP HEADER BAR */}
      <header className="h-16 px-6 bg-white dark:bg-slatebg-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-brand-600 dark:text-brand-accent select-none">
            PromptIQ
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-brand-accent border border-slate-200 dark:border-slate-700 capitalize hidden sm:inline-block">
            Analyzer Engine
          </span>
        </div>

        {/* Theme & Sizing Switcher */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            aria-label="Toggle Theme"
            title="Toggle Light/Dark Mode"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Font size switcher */}
          <button
            onClick={cycleFontSize}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5"
            title={`Text Size: ${fontSize}`}
            aria-label="Adjust Text Size"
          >
            <Type size={18} />
            <span className="text-[10px] font-bold uppercase tracking-wider hidden md:inline">
              {fontSize === 'normal' ? 'A' : fontSize === 'large' ? 'A+' : 'A++'}
            </span>
          </button>
        </div>
      </header>

      {/* MAIN BODY WINDOW */}
      <main className="flex-1 p-6 md:p-8 animate-fade w-full max-w-6xl mx-auto">
        {children}
      </main>
    </div>
  );
};
