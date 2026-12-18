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

const demoStats = [
  {
    label: 'Total Tests',
    value: '24',
    subtitle: 'Sample demonstration count',
    icon: Activity,
  },
  {
    label: 'Models Tested',
    value: '4',
    subtitle: 'Sample models benchmarked',
    icon: Cpu,
  },
  {
    label: 'Languages Evaluated',
    value: '4',
    subtitle: 'English, Tamil, Hindi, Tanglish',
    icon: Languages,
  },
  {
    label: 'Average Reliability Score',
    value: '81.5%',
    subtitle: 'Sample parity score',
    icon: ShieldCheck,
  },
];

const demoLanguagePerformance = [
  { language: 'English', score: 92 },
  { language: 'Tamil', score: 78 },
  { language: 'Hindi', score: 83 },
  { language: 'Tanglish', score: 73 },
];

const demoRecentTests = [
  {
    id: 1,
    testName: 'Healthcare Triage Parity Suite',
    model: 'Model-A (Demo)',
    languages: ['English', 'Tamil', 'Hindi'],
    date: 'Dec 18, 2026',
    status: 'Completed',
  },
  {
    id: 2,
    testName: 'Civic & Legal QA Stress Test',
    model: 'Model-B (Demo)',
    languages: ['English', 'Tanglish'],
    date: 'Dec 17, 2026',
    status: 'Completed',
  },
  {
    id: 3,
    testName: 'Safety Refusal Consistency Check',
    model: 'Model-C (Demo)',
    languages: ['English', 'Tamil', 'Hindi', 'Tanglish'],
    date: 'Dec 16, 2026',
    status: 'In Review',
  },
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
  const { status, error, recheck } = useApiStatus();

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, Developer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor multilingual GenAI reliability, parity scores, and evaluation
            issues across Indian languages.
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
              onClick={recheck}
              disabled={status === 'checking'}
              aria-label="Recheck backend connection"
              className="rounded p-1 text-slate-400 transition hover:bg-slate-900 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${status === 'checking' ? 'animate-spin' : ''}`}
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

      {/* Demonstration Data Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          <span className="font-semibold">Demonstration Data:</span> The metrics,
          charts, and test runs below use sample mock data for UI preview. Live
          AI evaluation scoring is not yet connected.
        </p>
      </div>

      {status === 'checking' ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <Loading label="Checking backend connection..." />
        </div>
      ) : (
        <>
          {status === 'disconnected' && error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-3 text-xs text-rose-300">
              Backend unreachable: {error}
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {demoStats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>

          {/* Language Performance Chart & Recent Issues */}
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <LanguagePerformanceChart data={demoLanguagePerformance} />
            </div>
            <div className="lg:col-span-2">
              <EvaluationIssuesList issues={demoIssues} />
            </div>
          </div>

          {/* Recent Testing Activity Table */}
          <RecentTestsTable rows={demoRecentTests} />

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
                  View and export full multilingual parity audit summaries.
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
