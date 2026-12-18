import { FlaskConical } from 'lucide-react';

export default function NewTest() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          New Stress Test
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Configure a multilingual evaluation across Indian languages.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">
              Test Configuration
            </h2>
            <p className="text-xs text-zinc-400">
              Model, language selection, and prompt suite setup will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
