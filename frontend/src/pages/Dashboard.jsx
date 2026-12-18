import {
  Activity,
  CheckCircle2,
  Languages,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import Loading from '../components/Loading';
import { useApiStatus } from '../hooks/useApiStatus';

const metrics = [
  { label: 'Total Evaluations', value: '—', icon: Activity },
  { label: 'Languages Covered', value: '—', icon: Languages },
  { label: 'Avg. Parity Score', value: '—', icon: CheckCircle2 },
  { label: 'Safety Pass Rate', value: '—', icon: ShieldCheck },
];

export default function Dashboard() {
  const { status, error, recheck } = useApiStatus();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Overview of multilingual GenAI stress-test runs and parity metrics.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-medium sm:self-auto">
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
            className="ml-1 rounded p-1 text-zinc-400 transition hover:bg-zinc-900 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${status === 'checking' ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {status === 'checking' ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
          <Loading label="Checking backend connection..." />
        </div>
      ) : (
        <>
          {status === 'disconnected' && error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-3 text-xs text-rose-300">
              Backend unreachable: {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">
                    {label}
                  </span>
                  <Icon className="h-4 w-4 text-violet-400" />
                </div>
                <p className="mt-3 text-2xl font-bold text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
            <h2 className="text-base font-semibold text-white">
              Recent Stress Tests
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              No stress tests have been executed yet. Start a new test to
              populate dashboard analytics.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
