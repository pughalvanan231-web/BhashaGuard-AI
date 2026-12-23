import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  FileText,
  FlaskConical,
  Languages,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import EvaluationIssuesList from '../components/EvaluationIssuesList';
import LanguagePerformanceChart from '../components/LanguagePerformanceChart';
import Loading from '../components/Loading';
import RecentTestsTable from '../components/RecentTestsTable';
import StatCard from '../components/StatCard';
import { useApiStatus } from '../hooks/useApiStatus';
import {
  getEvaluationResults,
  getEvaluatorStatus,
  getLocalAIStatus,
  getTests,
} from '../services/testService';

export default function Dashboard() {
  const { status, error: healthError, recheck } = useApiStatus();
  const [tests, setTests] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [testsLoading, setTestsLoading] = useState(true);
  const [testsError, setTestsError] = useState(null);
  const [localAI, setLocalAI] = useState(null);
  const [evaluator, setEvaluator] = useState(null);

  const loadDashboardData = useCallback(async () => {
    setTestsLoading(true);
    setTestsError(null);
    const [testsRes, aiRes, evalRes] = await Promise.all([
      getTests(),
      getLocalAIStatus(),
      getEvaluatorStatus(),
    ]);

    if (testsRes.ok) {
      const saved = testsRes.data;
      setTests(saved);
      const evalResults = await Promise.all(
        saved.slice(0, 20).map((t) => getEvaluationResults(t.id))
      );
      setEvaluations(
        evalResults
          .filter((r) => r.ok && r.data?.evaluation_status !== 'not_evaluated')
          .map((r) => r.data)
      );
    } else {
      setTestsError(testsRes.error);
      setEvaluations([]);
    }

    if (aiRes.ok) setLocalAI(aiRes.data);
    if (evalRes.ok) setEvaluator(evalRes.data);
    setTestsLoading(false);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleRefreshAll = () => {
    recheck();
    loadDashboardData();
  };

  const uniqueModelsCount = new Set(tests.map((t) => t.model_name)).size;
  const uniqueLanguagesCount = new Set(
    tests.flatMap((t) => t.selected_languages || [])
  ).size;

  const completeOverallScores = evaluations
    .flatMap((ev) => ev.language_scores || [])
    .map((ls) => ls.overall_score)
    .filter((s) => s !== null && s !== undefined);

  const avgCompleteScore =
    completeOverallScores.length > 0
      ? `${(
          completeOverallScores.reduce((a, b) => a + b, 0) /
          completeOverallScores.length
        ).toFixed(1)}%`
      : 'N/A';

  // Aggregate per-language complete overall scores from real PostgreSQL evaluations
  const langTotals = {};
  for (const ev of evaluations) {
    for (const ls of ev.language_scores || []) {
      if (ls.overall_score !== null && ls.overall_score !== undefined) {
        if (!langTotals[ls.language]) {
          langTotals[ls.language] = { sum: 0, count: 0 };
        }
        langTotals[ls.language].sum += ls.overall_score;
        langTotals[ls.language].count += 1;
      }
    }
  }
  const realLanguageChartData = Object.entries(langTotals).map(
    ([language, { sum, count }]) => ({
      language,
      score: Number((sum / count).toFixed(2)),
    })
  );

  const recentIssues = evaluations
    .flatMap((ev) => ev.detected_issues || [])
    .slice(0, 8);

  const stats = [
    {
      label: 'Total Tests',
      value: testsError ? '—' : String(tests.length),
      subtitle: 'Saved in PostgreSQL',
      icon: Activity,
    },
    {
      label: 'Evaluated Runs',
      value: testsError ? '—' : String(evaluations.length),
      subtitle: `${uniqueModelsCount} model(s) • ${uniqueLanguagesCount} lang(s)`,
      icon: Cpu,
    },
    {
      label: 'Avg. Complete Score',
      value: avgCompleteScore,
      subtitle:
        completeOverallScores.length > 0
          ? `Across ${completeOverallScores.length} complete result(s)`
          : 'No complete overall scores yet',
      icon: Languages,
    },
    {
      label: 'Evaluator Engine',
      value: evaluator?.embeddings_available ? 'Full' : 'Partial',
      subtitle: `Version: ${evaluator?.evaluator_version || 'v1.0.0-engine'}`,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, Developer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor hybrid AI providers, saved stress tests, and real
            PostgreSQL evaluation metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0a0d16] px-3 py-2 text-xs font-medium">
            {status === 'checking' && (
              <span className="flex items-center gap-2 text-violet-300">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-violet-400" />
                Checking backend
              </span>
            )}
            {status === 'connected' && (
              <span className="flex items-center gap-2 text-emerald-400">
                <Wifi className="h-3.5 w-3.5" />
                Backend Connected
              </span>
            )}
            {status === 'disconnected' && (
              <span className="flex items-center gap-2 text-rose-400">
                <WifiOff className="h-3.5 w-3.5" />
                Backend Disconnected
              </span>
            )}
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={status === 'checking' || testsLoading}
              aria-label="Refresh backend status and tests"
              className="rounded p-1 text-slate-400 transition hover:bg-slate-900 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  status === 'checking' || testsLoading ? 'animate-spin' : ''
                }`}
              />
            </button>
          </div>

          <Link
            to="/new-test"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 sm:text-sm"
          >
            <FlaskConical className="h-4 w-4" />
            New Test
          </Link>
        </div>
      </div>

      {/* Local AI & Evaluator Runtime Status */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Cpu className="h-4 w-4 text-violet-400" />
              Base Generator: Local Ollama
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                localAI?.ollama_available
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {localAI?.ollama_available ? 'Ollama Online' : 'Ollama Offline'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Model:{' '}
            <span className="text-slate-200">
              {localAI?.configured_model || 'qwen2.5:1.5b-instruct'}
            </span>{' '}
            •{' '}
            {localAI?.model_available
              ? 'Model Available'
              : 'Model Not Installed'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-400" />
              Evaluation Engine
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                evaluator?.embeddings_available
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {evaluator?.embeddings_available
                ? 'Embeddings Ready'
                : 'Partial Mode'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Version: {evaluator?.evaluator_version || 'v1.0.0-engine'} •{' '}
            {evaluator?.fine_tuning_status === 'trained'
              ? 'LoRA Adapter Active'
              : 'Rule/Rubric Mode'}
          </p>
        </div>
      </div>

      {status === 'checking' || testsLoading ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <Loading label="Loading dashboard data from PostgreSQL..." />
        </div>
      ) : (
        <>
          {(status === 'disconnected' || testsError) && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-3 text-xs text-rose-300">
              Backend connection issue: {testsError || healthError}
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>

          {/* Recent Testing Activity Table (Real DB) */}
          <RecentTestsTable rows={tests} />

          {/* Language Performance Chart & Recent Issues (Real DB Evaluations) */}
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <LanguagePerformanceChart
                data={realLanguageChartData}
                title="Average Complete Language Score"
                subtitle="Aggregated from completed PostgreSQL evaluations (partial runs excluded)"
                emptyMessage="No complete overall evaluation scores persisted yet. Run an evaluation with all 5 dimensions available to populate this chart."
              />
            </div>
            <div className="lg:col-span-2">
              <EvaluationIssuesList issues={recentIssues} />
            </div>
          </div>

          {/* Navigate to Reports */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-800/80 bg-[#0a0d16] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Detailed Evaluation Reports
                </h2>
                <p className="text-xs text-slate-400">
                  View saved test history, evaluation statuses, and parity gaps.
                </p>
              </div>
            </div>

            <Link
              to="/reports"
              className="inline-flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-600/15 px-4 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-600/25 sm:text-sm"
            >
              Go to Reports
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
