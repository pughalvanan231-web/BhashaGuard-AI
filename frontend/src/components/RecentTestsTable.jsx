import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusStyles = {
  Completed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  'In Review': 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Queued: 'border-slate-600/40 bg-slate-800/60 text-slate-300',
};

export default function RecentTestsTable({ rows }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Recent Testing Activity
          </h2>
          <p className="text-xs text-slate-400">
            Sample stress-test runs for demonstration purposes
          </p>
        </div>
        <span className="w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
          Demo Data
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
              <th className="py-3 pr-4 font-medium">Test Name</th>
              <th className="py-3 pr-4 font-medium">AI Model</th>
              <th className="py-3 pr-4 font-medium">Languages</th>
              <th className="py-3 pr-4 font-medium">Date</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((row) => (
              <tr key={row.id} className="transition hover:bg-slate-900/40">
                <td className="py-3.5 pr-4 font-medium text-white">
                  {row.testName}
                </td>
                <td className="py-3.5 pr-4 text-slate-300">{row.model}</td>
                <td className="py-3.5 pr-4">
                  <div className="flex flex-wrap gap-1.5">
                    {row.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-md border border-slate-800 bg-[#05070e] px-2 py-0.5 text-[11px] text-slate-300"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-xs text-slate-400">
                  {row.date}
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      statusStyles[row.status] || statusStyles.Queued
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <Link
                    to="/results"
                    className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 transition hover:text-violet-300"
                  >
                    View
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
