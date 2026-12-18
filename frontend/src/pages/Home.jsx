import { ArrowRight, Globe2, ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const highlights = [
  {
    title: 'Multilingual Parity',
    description:
      'Compare model quality across Hindi, Tamil, Telugu, Bengali, Marathi, and more.',
    icon: Globe2,
  },
  {
    title: 'Safety & Bias Checks',
    description:
      'Detect disparities in refusal rates, hallucinations, and harmful outputs.',
    icon: ShieldAlert,
  },
  {
    title: 'Actionable Benchmarks',
    description:
      'Measure accuracy, completeness, safety, and helpfulness in one place.',
    icon: Sparkles,
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-black to-violet-950/30 p-6 sm:p-10">
        <span className="inline-flex items-center rounded-full border border-violet-500/40 bg-violet-600/10 px-3 py-1 text-xs font-medium text-violet-300">
          BhashaGuard AI Platform
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Stress-Testing GenAI Equity Across Indian Languages
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Evaluate whether AI models deliver equally accurate, complete, safe,
          and helpful answers across diverse Indian languages.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/new-test"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Run a Stress Test
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/70 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-violet-500/60 hover:text-white"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map(({ title, description, icon: Icon }) => (
          <div
            key={title}
            className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 transition hover:border-violet-500/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-white">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              {description}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
