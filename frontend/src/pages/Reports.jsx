import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  FileText,
  FlaskConical,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import {
  downloadEvaluationReport,
  getEvaluationResults,
  getTests,
} from '../services/testService';

export default function Reports() {
  const [tests, setTests] = useState([]);
  const [evalMap, setEvalMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadingKey, setDownloadingKey] = useState(null);
  const [exportError, setExportError] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await getTests();
    if (result.ok) {
      const saved = result.data;
      setTests(saved);
      const evalResults = await Promise.all(
        saved.map((t) => getEvaluationResults(t.id))
      );
      const nextMap = {};
      saved.forEach((t, idx) => {
        if (evalResults[idx]?.ok) {
          nextMap[t.id] = evalResults[idx].data;
        }
      });
      setEvalMap(nextMap);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleDownload = async (testId, format) => {
    const key = `${testId}-${format}`;
    setDownloadingKey(key);
    setExportError(null);
    const res = await downloadEvaluationReport(testId, format);
    setDownloadingKey(null);
    if (!res.ok) {
      setExportError(res.error);
    }
  };

  const evaluatedCount = Object.values(evalMap).filter(
    (ev) => ev?.evaluation_status !== 'not_evaluated'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Review saved test history, evaluation status, and download PDF or
            CSV reports.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-800 bg-[#0a0d16] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-violet-500/60 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <Loading label="Loading saved test history and evaluations..." />
        </div>
      ) : (
        <>
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-3 text-xs text-rose-300">
              Unable to load saved test history: {error}
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total Saved Tests"
              value={error ? '—' : String(tests.length)}
              subtitle="Saved in PostgreSQL"
              icon={FileText}
            />
            <StatCard
              label="Evaluated Reports"
              value={error ? '—' : String(evaluatedCount)}
              subtitle="Ready for PDF / CSV export"
              icon={FlaskConical}
            />
          </div>

          {exportError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>Export error: {exportError}</p>
            </div>
          )}

          {/* Saved Reports Table */}
          <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
            <h2 className="text-base font-semibold text-white">
              Saved Evaluation History
            </h2>
            <p className="text-xs text-slate-400">
              Download PDF or CSV reports for completed and partial evaluations
            </p>

            {tests.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#05070e] px-6 py-10 text-center">
                <FlaskConical className="h-8 w-8 text-violet-400" />
                <p className="mt-3 text-sm font-medium text-white">
                  No saved test reports yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Run a new test configuration to see it appear here.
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
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-3 pr-4 font-medium">Test Name</th>
                      <th className="py-3 pr-4 font-medium">Provider / Model</th>
                      <th className="py-3 pr-4 font-medium">Languages</th>
                      <th className="py-3 pr-4 font-medium">Eval Status</th>
                      <th className="py-3 pr-4 font-medium">Parity Gap</th>
                      <th className="py-3 pr-4 font-medium">Created</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {tests.map((test) => {
                      const ev = evalMap[test.id];
                      const evalStatus =
                        ev?.evaluation_status || 'not_evaluated';
                      const canExport = evalStatus !== 'not_evaluated';
                      const parityGap = ev?.parity_summary?.parity_gap;
                      const formattedDate = test.created_at
                        ? new Date(test.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '—';

                      return (
                        <tr
                          key={test.id}
                          className="transition hover:bg-slate-900/40"
                        >
                          <td className="py-3.5 pr-4 font-medium text-white">
                            {test.test_name}
                          </td>
                          <td className="py-3.5 pr-4 text-slate-300">
                            <span className="capitalize">
                              {test.provider_name || 'ollama'}
                            </span>{' '}
                            <span className="text-slate-500">/</span>{' '}
                            <span>{test.model_name}</span>
                          </td>
                          <td className="py-3.5 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              {(test.selected_languages || []).map((lang) => (
                                <span
                                  key={lang}
                                  className="rounded-md border border-slate-800 bg-[#05070e] px-2 py-0.5 text-[11px] text-slate-300"
                                >
                                  {lang}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span className="inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium capitalize text-violet-300">
                              {evalStatus.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-xs font-medium text-slate-300">
                            {parityGap !== null && parityGap !== undefined
                              ? parityGap
                              : 'N/A'}
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-slate-400">
                            {formattedDate}
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                to={`/results/${test.id}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-500/60 hover:text-white"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View
                              </Link>
                              <button
                                type="button"
                                disabled={
                                  !canExport ||
                                  downloadingKey === `${test.id}-pdf`
                                }
                                onClick={() => handleDownload(test.id, 'pdf')}
                                title={
                                  canExport
                                    ? 'Download PDF report'
                                    : 'Run evaluation first'
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-600/15 px-2.5 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-600/25 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Download className="h-3.5 w-3.5" />
                                {downloadingKey === `${test.id}-pdf`
                                  ? '...'
                                  : 'PDF'}
                              </button>
                              <button
                                type="button"
                                disabled={
                                  !canExport ||
                                  downloadingKey === `${test.id}-csv`
                                }
                                onClick={() => handleDownload(test.id, 'csv')}
                                title={
                                  canExport
                                    ? 'Download CSV report'
                                    : 'Run evaluation first'
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-500/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Download className="h-3.5 w-3.5" />
                                {downloadingKey === `${test.id}-csv`
                                  ? '...'
                                  : 'CSV'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
