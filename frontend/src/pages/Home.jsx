import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  FlaskConical,
  Globe2,
  Languages,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    title: 'Cross-Lingual Semantic Parity',
    description:
      'Measure whether your model preserves meaning, nuance, and completeness when prompts shift from English to Indian languages.',
    icon: Languages,
  },
  {
    title: 'Multilingual Stress Testing',
    description:
      'Run structured prompt suites across regional scripts and code-mixed inputs to uncover hidden failure modes.',
    icon: FlaskConical,
  },
  {
    title: 'Factual Consistency',
    description:
      'Detect hallucinations, dropped facts, and accuracy gaps between English baselines and regional responses.',
    icon: CheckCircle2,
  },
  {
    title: 'Safety Evaluation',
    description:
      'Identify uneven refusal rates, policy bypasses, and unsafe generations across different linguistic contexts.',
    icon: ShieldCheck,
  },
  {
    title: 'Reliability Dashboard',
    description:
      'Track parity scores, language-level pass rates, and regression trends in a unified developer workspace.',
    icon: BarChart3,
  },
  {
    title: 'Detailed Reports',
    description:
      'Generate clear audit summaries highlighting where models underperform so teams can ship equitable AI.',
    icon: FileText,
  },
];

const prototypeLanguages = [
  {
    name: 'English',
    script: 'Latin',
    role: 'Baseline reference',
  },
  {
    name: 'Tamil',
    script: 'தமிழ்',
    role: 'Dravidian script',
  },
  {
    name: 'Hindi',
    script: 'हिन्दी',
    role: 'Devanagari script',
  },
  {
    name: 'Tanglish',
    script: 'Tamil + English',
    role: 'Code-mixed',
  },
];

const steps = [
  {
    step: '01',
    title: 'Configure Your Stress Test',
    description:
      'Select your target GenAI model, enter or upload a prompt suite, and choose from the supported prototype languages.',
  },
  {
    step: '02',
    title: 'Run Multilingual Evaluation',
    description:
      'BhashaGuard AI executes parallel evaluations and compares accuracy, completeness, safety, and helpfulness.',
  },
  {
    step: '03',
    title: 'Inspect Parity & Export Reports',
    description:
      'Review language-by-language breakdowns in the dashboard and export actionable reports for your engineering team.',
  },
];

export default function Home() {
  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-br from-[#0a0d16] via-[#05070e] to-violet-950/35 p-8 sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-600/10 px-3.5 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            Every Language Deserves the Same Intelligence.
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Test AI Beyond English.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            BhashaGuard AI helps AI developers evaluate whether their GenAI
            models provide equally accurate, complete, safe and helpful answers
            across Indian languages.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/new-test"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 hover:bg-violet-500"
            >
              Start Testing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-500/60 hover:text-white"
            >
              Explore Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Problem & Solution Section */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0a0d16] p-6 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-white">
            The Problem: Unequal AI Performance
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            Most GenAI models are trained and benchmarked primarily in English.
            When real users ask the same questions in Indian languages or
            code-mixed scripts, models often produce shorter answers, miss
            critical facts, hallucinate, or trigger inconsistent safety
            refusals.
          </p>
        </div>

        <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-[#0a0d16] to-violet-950/20 p-6 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/20 text-violet-300">
            <Layers className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-white">
            The Solution: BhashaGuard AI
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            BhashaGuard AI gives engineering teams a dedicated stress-testing
            workflow to benchmark models side by side across languages. Measure
            semantic parity, factual consistency, and safety before deploying to
            millions of multilingual users.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Built for Multilingual AI Reliability
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Everything you need to stress-test, compare, and audit GenAI
            behavior beyond English.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="group rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400 transition group-hover:bg-violet-600/25 group-hover:text-violet-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Prototype Languages */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0a0d16] p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Supported Prototype Languages
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Currently supported in the BhashaGuard AI prototype.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-600/10 px-3 py-1 text-xs font-medium text-violet-300">
            <Globe2 className="h-3.5 w-3.5" />4 Prototype Languages
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {prototypeLanguages.map(({ name, script, role }) => (
            <div
              key={name}
              className="rounded-xl border border-slate-800 bg-[#05070e] p-4"
            >
              <p className="text-base font-semibold text-white">{name}</p>
              <p className="mt-1 text-sm text-violet-300">{script}</p>
              <p className="mt-2 text-xs text-slate-500">{role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            How It Works
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Three simple steps to evaluate multilingual model parity.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ step, title, description }) => (
            <div
              key={step}
              className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6"
            >
              <span className="inline-flex rounded-md bg-violet-600/15 px-2.5 py-1 text-xs font-bold tracking-wider text-violet-300">
                STEP {step}
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
