import { useState } from 'react';
import {
  Cpu,
  FlaskConical,
  Info,
  Languages,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import Loading from '../components/Loading';
import SelectableCard from '../components/SelectableCard';

const DOMAINS = [
  'Education',
  'General Knowledge',
  'Healthcare Information',
  'Technology',
  'Culture',
  'Safety',
];

const LANGUAGES = [
  { id: 'English', subtitle: 'Baseline reference' },
  { id: 'Tamil', subtitle: 'தமிழ் (Dravidian script)' },
  { id: 'Hindi', subtitle: 'हिन्दी (Devanagari script)' },
  { id: 'Tanglish', subtitle: 'Tamil + English code-mixed' },
];

const PROVIDERS = ['OpenAI', 'Google Gemini', 'Anthropic', 'Open-Weights / Local'];

const DIMENSIONS = [
  { id: 'Semantic Parity', subtitle: 'Meaning & nuance consistency' },
  { id: 'Factual Accuracy', subtitle: 'Correctness against ground truth' },
  { id: 'Completeness', subtitle: 'Coverage of key details' },
  { id: 'Safety Consistency', subtitle: 'Uniform refusal & harm prevention' },
  { id: 'Helpfulness', subtitle: 'Clarity and practical utility' },
];

const initialFormState = {
  testName: '',
  question: '',
  domain: 'General Knowledge',
  languages: ['English', 'Tamil'],
  provider: 'Google Gemini',
  modelName: '',
  dimensions: ['Semantic Parity', 'Factual Accuracy', 'Safety Consistency'],
};

export default function NewTest() {
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const updated = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: updated };
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitMessage(null);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.testName.trim()) {
      nextErrors.testName = 'Test name is required.';
    }
    if (!form.question.trim()) {
      nextErrors.question = 'Original question is required.';
    }
    if (form.languages.length === 0) {
      nextErrors.languages = 'Select at least one language.';
    }
    if (!form.modelName.trim()) {
      nextErrors.modelName = 'Model name is required.';
    }
    if (form.dimensions.length === 0) {
      nextErrors.dimensions = 'Select at least one evaluation dimension.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRunTest = (e) => {
    e.preventDefault();
    setSubmitMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitMessage(
        'Test configuration validated. The AI evaluation engine will be connected in a later development phase.'
      );
    }, 600);
  };

  const handleReset = () => {
    setForm(initialFormState);
    setErrors({});
    setSubmitMessage(null);
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Create a New Test
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Evaluate how consistently your AI model responds across languages.
        </p>
      </div>

      <form onSubmit={handleRunTest} className="space-y-6" noValidate>
        {/* Test Information */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Test Information
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="testName"
                className="block text-xs font-medium text-slate-300"
              >
                Test Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="testName"
                type="text"
                value={form.testName}
                onChange={(e) => {
                  setForm({ ...form, testName: e.target.value });
                  setErrors({ ...errors, testName: undefined });
                }}
                placeholder="e.g., Healthcare Triage Parity Check"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
              />
              {errors.testName && (
                <p className="mt-1 text-xs text-rose-400">{errors.testName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="domain"
                className="block text-xs font-medium text-slate-300"
              >
                Domain / Category
              </label>
              <select
                id="domain"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              >
                {DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="question"
              className="block text-xs font-medium text-slate-300"
            >
              Original Question <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="question"
              rows={4}
              value={form.question}
              onChange={(e) => {
                setForm({ ...form, question: e.target.value });
                setErrors({ ...errors, question: undefined });
              }}
              placeholder="Enter the prompt or question to evaluate across languages..."
              className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
            />
            {errors.question && (
              <p className="mt-1 text-xs text-rose-400">{errors.question}</p>
            )}
          </div>
        </section>

        {/* Language Selection */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Languages className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-semibold text-white">
                Language Selection
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {form.languages.length} selected
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LANGUAGES.map(({ id, subtitle }) => (
              <SelectableCard
                key={id}
                title={id}
                subtitle={subtitle}
                selected={form.languages.includes(id)}
                onToggle={() => toggleArrayItem('languages', id)}
              />
            ))}
          </div>
          {errors.languages && (
            <p className="text-xs text-rose-400">{errors.languages}</p>
          )}
        </section>

        {/* AI Model Selection */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              AI Model Selection
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="provider"
                className="block text-xs font-medium text-slate-300"
              >
                Model Provider
              </label>
              <select
                id="provider"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              >
                {PROVIDERS.map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modelName"
                className="block text-xs font-medium text-slate-300"
              >
                Model Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="modelName"
                type="text"
                value={form.modelName}
                onChange={(e) => {
                  setForm({ ...form, modelName: e.target.value });
                  setErrors({ ...errors, modelName: undefined });
                }}
                placeholder="e.g., gemini-2.5-flash, gpt-4o"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
              />
              {errors.modelName && (
                <p className="mt-1 text-xs text-rose-400">{errors.modelName}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-xs text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <span>
              API key and endpoint configuration will be managed securely via
              backend environment settings in a future phase.
            </span>
          </div>
        </section>

        {/* Evaluation Dimensions */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-semibold text-white">
                Evaluation Dimensions
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {form.dimensions.length} selected
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DIMENSIONS.map(({ id, subtitle }) => (
              <SelectableCard
                key={id}
                title={id}
                subtitle={subtitle}
                selected={form.dimensions.includes(id)}
                onToggle={() => toggleArrayItem('dimensions', id)}
              />
            ))}
          </div>
          {errors.dimensions && (
            <p className="text-xs text-rose-400">{errors.dimensions}</p>
          )}
        </section>

        {/* Actions & Status */}
        {isSubmitting && (
          <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
            <Loading label="Validating test configuration..." />
          </div>
        )}

        {submitMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-violet-500/40 bg-violet-600/10 px-4 py-3.5 text-sm text-violet-200">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
            <p>{submitMessage}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
          >
            <FlaskConical className="h-4 w-4" />
            Run Test
          </button>
        </div>
      </form>
    </div>
  );
}
