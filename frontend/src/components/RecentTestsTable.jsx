import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusStyles = {
  completed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  pending: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  failed: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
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
            Saved stress-test configurations from PostgreSQL
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#05070e] px-6 py-10 text-center">
          <FlaskConical className="h-8 w-8 text-violet-400" />
          <p className="mt-3 text-sm font-medium text-white">
            No saved tests yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create your first multilingual stress test to see it listed here.
          </p>
          <Link
            to="/new-test"
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            Create New Test
          </Link>
        </div>
      ) : (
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
              {rows.map((row) => {
                const normalizedStatus = (row.status || 'pending').toLowerCase();
                const formattedDate = row.created_at
                  ? new Date(row.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : '—';

                return (
                  <tr key={row.id} className="transition hover:bg-slate-900/40">
                    <td className="py-3.5 pr-4 font-medium text-white">
                      {row.test_name}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-300">
                      <span className="capitalize">
                        {row.provider_name || 'ollama'}
                      </span>{' '}
                      <span className="text-slate-500">/</span>{' '}
                      <span>{row.model_name}</span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(row.selected_languages || []).map((lang) => (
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
                      {formattedDate}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                          statusStyles[normalizedStatus] || statusStyles.pending
                        }`}
                      >
                        {row.status || 'pending'}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        to={`/results/${row.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 transition hover:text-violet-300"
                      >
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
