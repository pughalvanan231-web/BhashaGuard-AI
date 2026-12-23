import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function EvaluationIssuesList({ issues = [] }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
      <div>
        <h2 className="text-base font-semibold text-white">
          Detected Evaluation Issues
        </h2>
        <p className="text-xs text-slate-400">
          Issues flagged by the cross-lingual evaluation engine
        </p>
      </div>

      {issues.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#05070e] px-4 py-10 text-center">
          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          <p className="mt-2 text-xs text-slate-400">
            No evaluation issues detected or no evaluations run yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {issues.map((item, idx) => (
            <div
              key={`${item.language}-${idx}`}
              className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#05070e] p-3.5"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <span className="inline-flex rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                  {item.language}
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {item.issue}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
