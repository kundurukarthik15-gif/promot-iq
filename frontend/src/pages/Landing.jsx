import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mic, FileText, CheckCircle2, ArrowRight, ShieldAlert, Cpu, Share2 } from 'lucide-react';

export const Landing = () => {
  return (
    <div className="bg-slate-50 text-slate-800 dark:bg-slatebg-950 dark:text-slate-100 transition-colors duration-200">
      {/* NAVBAR */}
      <nav className="max-w-7xl mx-auto h-20 px-6 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-brand-600 to-brand-accent bg-clip-text text-transparent">
            💡 PromptIntel
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all">
            Sign In
          </Link>
          <Link to="/register" className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-all shadow-md shadow-brand-600/10">
            Start Free
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 dots-pattern">
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-accent border border-brand-100 dark:border-brand-800/60 mb-6">
            <Sparkles size={12} /> Optimize Prompts, Reduce Hallucinations
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-white max-w-4xl mx-auto leading-tight md:leading-tight mb-8">
            Write Prompts Like an Engineer. <br />
            <span className="bg-gradient-to-r from-brand-600 via-indigo-500 to-brand-accent bg-clip-text text-transparent">
              No Automated Rewrites.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Pasting prompts shouldn't be guesswork. Combine your written prompts with spoken ideas. Detect security, database, and structure gaps, and learn how to perfect them before running models.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20">
              <span>Get Started for Free</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold transition-all">
              Try Interactive Demo
            </Link>
          </div>
        </div>

        {/* Decorative ambient light circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-500/10 blur-[100px] rounded-full -z-10" />
      </section>

      {/* CORE VALUE PROPOSITIONS */}
      <section className="py-24 max-w-7xl mx-auto px-6 border-t border-slate-200 dark:border-slate-800">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-950 dark:text-white mb-4">
            Why Prompt Intelligence Matters
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Automated prompt enhancers rewrite your queries, hiding the details and inflating tokens. PromptIntel keeps your input intact while guiding you on exactly what context LLMs need to generate flawless output.
          </p>
        </div>

        <div className="grid md:grid-grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slatebg-900 hover:scale-[1.02] transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-indigo-950/40 flex items-center justify-center text-brand-600 dark:text-brand-500 mb-6 border border-brand-100 dark:border-brand-900">
              <Mic size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-950 dark:text-white">Voice & Explanation Audio</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Speak naturally about your goals. We transcribe your description and combine it with your raw prompt to understand your business domain and project targets.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slatebg-900 hover:scale-[1.02] transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-indigo-950/40 flex items-center justify-center text-brand-600 dark:text-brand-500 mb-6 border border-brand-100 dark:border-brand-900">
              <ShieldAlert size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-950 dark:text-white">Security & DB Gap Detection</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Identify missing authorization rules, validation guards, and indexing requirements that usually lead to poor code templates or prompt injections.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slatebg-900 hover:scale-[1.02] transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-indigo-950/40 flex items-center justify-center text-brand-600 dark:text-brand-500 mb-6 border border-brand-100 dark:border-brand-900">
              <Cpu size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3 text-slate-950 dark:text-white">Architecture & Stack Blueprint</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Receive a proposed folder layout, database models, recommended tools, and clean REST APIs suited perfectly to your project intention.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS INTERACTIVE DEMO GRAPHIC */}
      <section className="py-20 bg-slate-100 dark:bg-slatebg-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 items-center gap-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-950 dark:text-white mb-6">
                Interactive Suggestions and Education Layout
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-1">1</div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Input Prompt and Talk</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Write your raw drafts. Explain details you can't type out by talking.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-1">2</div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Grade Readiness Metrics</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Receive overall scores along with clarity, safety, and technical quality insights.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-1">3</div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Export blueprinted outlines</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Download analysis reports as PDF/Markdown files to keep track of architectures.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Panel Mockup */}
            <div className="bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden glowing-indigo">
              <div className="bg-slate-50 dark:bg-slatebg-800 h-10 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs font-semibold text-slate-400">Analysis Workspace</span>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-400">Original Prompt:</span>
                  <div className="p-3 bg-slate-50 dark:bg-slatebg-950 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800/60">
                    "Write a react task list app with user authentication."
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Analysis Output:</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                      Overall Score: 52/100
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-xl border-l-4 border-red-500 bg-red-50/40 dark:bg-red-950/10 text-xs">
                      <p className="font-bold text-slate-800 dark:text-slate-200">Security Gap Detected</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">Prompt doesn't specify if user data is restricted to owner users.</p>
                      <p className="text-brand-600 dark:text-brand-accent font-semibold mt-1">Example concept: 'Add Row Level Security rules matching user_id'.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-slatebg-950 py-12 px-6 border-t border-slate-200 dark:border-slate-800 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-lg font-bold text-slate-800 dark:text-slate-200">💡 PromptIntel</span>
          <p className="text-xs text-slate-500">© 2026 PromptIntel Platform Inc. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link to="/docs" className="hover:text-slate-700 dark:hover:text-white">Documentation</Link>
            <Link to="/login" className="hover:text-slate-700 dark:hover:text-white">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
