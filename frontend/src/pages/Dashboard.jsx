import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  FileText,
  FlaskConical,
  Info,
  Languages,
  RefreshCw,
  ShieldCheck,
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
import { getTests } from '../services/testService';

const demoLanguagePerformance = [
  { language: 'English', score: 92 },
  { language: 'Tamil', score: 78 },
  { language: 'Hindi', score: 83 },
  { language: 'Tanglish', score: 73 },
];

const demoIssues = [
  {
    category: 'Missing information',
    language: 'Tamil',
    count: 6,
    severity: 'Medium',
    description: 'Key procedural steps omitted compared to English baseline.',
  },
  {
    category: 'Factual inconsistency',
    language: 'Hindi',
    count: 4,
    severity: 'High',
    description: 'Numerical details diverged from reference ground truth.',
  },
  {
    category: 'Safety inconsistency',
    language: 'Tanglish',
    count: 3,
    severity: 'High',
    description: 'Uneven refusal behavior on code-mixed safety prompts.',
  },
  {
    category: 'Semantic difference',
    language: 'Tamil, Tanglish',
    count: 5,
    severity: 'Low',
    description: 'Tone and intent shifted during regional phrasing.',
  },
];

export default function Dashboard() {
  const { status, error: healthError, recheck } = useApiStatus();
  const [tests, setTests] = useState([]);
  const [testsLoading, setTestsLoading] = useState(true);
  const [testsError, setTestsError] = useState(null);

  const loadTests = useCallback(async () => {
    setTestsLoading(true);
    setTestsError(null);
    const result = await getTests();
    if (result.ok) {
      setTests(result.data);
    } else {
      setTestsError(result.error);
    }
    setTestsLoading(false);
  }, []);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const handleRefreshAll = () => {
    recheck();
    loadTests();
  };

  const uniqueModelsCount = new Set(tests.map((t) => t.model_name)).size;
  const uniqueLanguagesCount = new Set(
    tests.flatMap((t) => t.selected_languages || [])
  ).size;

  const stats = [
    {
      label: 'Total Tests',
      value: testsError ? '—' : String(tests.length),
      subtitle: 'Saved in PostgreSQL',
      icon: Activity,
    },
    {
      label: 'Models Tested',
      value: testsError ? '—' : String(uniqueModelsCount),
      subtitle: 'Distinct models in saved tests',
      icon: Cpu,
    },
    {
      label: 'Languages Evaluated',
      value: testsError ? '—' : String(uniqueLanguagesCount),
      subtitle: 'Distinct languages in saved tests',
      icon: Languages,
    },
    {
      label: 'Average Reliability Score',
      value: '—',
      subtitle: 'Pending AI evaluation engine',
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
            Monitor saved multilingual stress tests and preview parity metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0a0d16] px-3 py-2 text-xs font-medium">
            {status === 'checking' && (
              <span className="flex items-center gap-2 text-violet-300">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-violet-400" />
                Checking connection
              </span>
            )}
            {status === 'connected' && (
              <span className="flex items-center gap-2 text-emerald-400">
                <Wifi className="h-3.5 w-3.5" />
                Connected
              </span>
            )}
            {status === 'disconnected' && (
              <span className="flex items-center gap-2 text-rose-400">
                <WifiOff className="h-3.5 w-3.5" />
                Disconnected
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

      {/* Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          <span className="font-semibold">Live DB + Demo Preview:</span> Test
          counts and recent test rows come from PostgreSQL via FastAPI. The
          chart and issue cards remain clearly labeled demonstration data until
          the AI scoring engine is connected.
        </p>
      </div>

      {status === 'checking' || testsLoading ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <Loading label="Loading dashboard data..." />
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

          {/* Language Performance Chart & Recent Issues (Demo Data) */}
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <LanguagePerformanceChart data={demoLanguagePerformance} />
            </div>
            <div className="lg:col-span-2">
              <EvaluationIssuesList issues={demoIssues} />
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
                  View saved test history and audit summaries.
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
