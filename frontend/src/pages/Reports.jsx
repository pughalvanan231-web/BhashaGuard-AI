import { FileText } from 'lucide-react';

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Reports
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Export and review generated multilingual stress-testing reports.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">
              Generated Reports
            </h2>
            <p className="text-xs text-zinc-400">
              Downloadable audit summaries will appear here once tests complete.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
