import { AlertTriangle } from 'lucide-react';

export default function EvaluationIssuesList({ issues }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">
            Recent Evaluation Issues
          </h2>
          <p className="text-xs text-slate-400">
            Sample issue categories detected in demo runs
          </p>
        </div>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
          Demo Data
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {issues.map(({ category, language, count, severity, description }) => (
          <div
            key={category}
            className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#05070e] p-3.5"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-white">{category}</p>
                <p className="mt-0.5 text-xs text-slate-400">{description}</p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Affected: <span className="text-violet-300">{language}</span>
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <span className="inline-flex rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {count} cases
              </span>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-rose-400">
                {severity}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
