import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Info,
  Languages,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Loading from '../components/Loading';
import SelectableCard from '../components/SelectableCard';
import {
  createTest,
  generateAIResponse,
  getAvailableModels,
  getLocalAIStatus,
  runEvaluation,
} from '../services/testService';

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
  { id: 'Tanglish', subtitle: 'Tamil + English (Latin script)' },
];

const PROVIDERS = [
  { id: 'ollama', label: 'Local Ollama' },
  { id: 'gemini', label: 'Google Gemini' },
  { id: 'groq', label: 'Groq Cloud' },
];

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
  languages: ['English', 'Tamil', 'Hindi'],
  providerName: 'ollama',
  modelName: 'qwen2.5:1.5b-instruct',
  dimensions: ['Semantic Parity', 'Factual Accuracy', 'Safety Consistency'],
};

export default function NewTest() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSavingTest, setIsSavingTest] = useState(false);
  const [savedTestId, setSavedTestId] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [languageResults, setLanguageResults] = useState({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState(null);

  const [providerStatuses, setProviderStatuses] = useState(null);
  const [allModels, setAllModels] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [providerLoadError, setProviderLoadError] = useState(null);

  const loadProvidersAndModels = useCallback(async () => {
    setLoadingProviders(true);
    setProviderLoadError(null);

    const [statusRes, modelsRes] = await Promise.all([
      getLocalAIStatus(),
      getAvailableModels(),
    ]);

    if (statusRes.ok) {
      setProviderStatuses(statusRes.data?.providers || null);
    } else {
      setProviderLoadError(statusRes.error);
    }

    if (modelsRes.ok) {
      setAllModels(modelsRes.data);
    } else if (!statusRes.ok) {
      setProviderLoadError(modelsRes.error);
    }

    setLoadingProviders(false);
  }, []);

  useEffect(() => {
    loadProvidersAndModels();
  }, [loadProvidersAndModels]);

  const providerModels = useMemo(
    () => allModels.filter((m) => m.provider === form.providerName),
    [allModels, form.providerName]
  );

  const selectedProviderInfo = providerStatuses?.[form.providerName] || null;

  const isProviderReady = useMemo(() => {
    if (!selectedProviderInfo) return false;
    if (form.providerName === 'ollama') {
      return Boolean(
        selectedProviderInfo.ollama_available &&
          selectedProviderInfo.model_available
      );
    }
    return Boolean(selectedProviderInfo.available);
  }, [form.providerName, selectedProviderInfo]);

  const getProviderStatusBadge = (providerId) => {
    const info = providerStatuses?.[providerId];
    if (!info) return { label: 'Unknown', tone: 'neutral' };
    if (providerId === 'ollama') {
      if (info.ollama_available && info.model_available) {
        return { label: 'Available', tone: 'ok' };
      }
      if (info.ollama_available) {
        return { label: 'Model Missing', tone: 'warn' };
      }
      return { label: 'Offline', tone: 'warn' };
    }
    if (info.available) return { label: 'Available', tone: 'ok' };
    if (info.api_key_configured) {
      return { label: 'Configured (Unavailable)', tone: 'warn' };
    }
    return { label: 'API Key Not Configured', tone: 'warn' };
  };

  const handleProviderChange = (nextProvider) => {
    const matching = allModels.filter((m) => m.provider === nextProvider);
    const firstAvailable = matching.find((m) => m.status === 'available');
    const nextModel = firstAvailable?.id || matching[0]?.id || '';

    setForm((prev) => ({
      ...prev,
      providerName: nextProvider,
      modelName: nextModel,
    }));
    setErrors((prev) => ({ ...prev, modelName: undefined }));
    setSubmitError(null);
  };

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const updated = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: updated };
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError(null);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.testName.trim() || form.testName.trim().length < 2) {
      nextErrors.testName = 'Test name must be at least 2 characters.';
    }
    if (!form.question.trim() || form.question.trim().length < 5) {
      nextErrors.question = 'Original question must be at least 5 characters.';
    }
    if (form.languages.length === 0) {
      nextErrors.languages = 'Select at least one language.';
    }
    if (!form.modelName.trim() || form.modelName.trim().length < 2) {
      nextErrors.modelName = 'Select a valid model for the chosen provider.';
    }
    if (form.dimensions.length === 0) {
      nextErrors.dimensions = 'Select at least one evaluation dimension.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const runLanguageGeneration = async (
    testId,
    language,
    prompt,
    providerName,
    modelName
  ) => {
    setLanguageResults((prev) => ({
      ...prev,
      [language]: { status: 'loading', response: null, error: null },
    }));

    const res = await generateAIResponse({
      test_id: testId,
      prompt,
      language,
      provider_name: providerName,
      model_name: modelName,
    });

    if (res.ok) {
      setLanguageResults((prev) => ({
        ...prev,
        [language]: {
          status: 'success',
          response: res.data.generated_response,
          error: null,
        },
      }));
    } else {
      setLanguageResults((prev) => ({
        ...prev,
        [language]: {
          status: 'error',
          response: null,
          error: res.error,
        },
      }));
    }
  };

  const handleRunTest = async (e) => {
    e.preventDefault();
    if (isSavingTest || isAnyGenerating) return;

    setSubmitError(null);
    setLanguageResults({});
    setSavedTestId(null);

    if (!validate()) return;

    if (!isProviderReady) {
      setSubmitError(
        selectedProviderInfo?.detail ||
          `Selected provider '${form.providerName}' is currently unavailable.`
      );
      return;
    }

    setIsSavingTest(true);
    const created = await createTest({
      test_name: form.testName.trim(),
      original_prompt: form.question.trim(),
      category: form.domain,
      selected_languages: form.languages,
      provider_name: form.providerName,
      model_name: form.modelName.trim(),
    });
    setIsSavingTest(false);

    if (!created.ok) {
      setSubmitError(created.error);
      return;
    }

    const testId = created.data.id;
    setSavedTestId(testId);

    const prompt = form.question.trim();
    const providerName = form.providerName;
    const modelName = form.modelName.trim();

    await Promise.all(
      form.languages.map((lang) =>
        runLanguageGeneration(testId, lang, prompt, providerName, modelName)
      )
    );
  };

  const handleRetryLanguage = (language) => {
    if (!savedTestId) return;
    runLanguageGeneration(
      savedTestId,
      language,
      form.question.trim(),
      form.providerName,
      form.modelName.trim()
    );
  };

  const handleRunEvaluation = async () => {
    if (!savedTestId || isEvaluating) return;
    setIsEvaluating(true);
    setEvalError(null);
    const res = await runEvaluation(savedTestId, false);
    setIsEvaluating(false);
    if (res.ok) {
      navigate(`/results/${savedTestId}`);
    } else {
      setEvalError(res.error);
    }
  };

  const handleReset = () => {
    setForm(initialFormState);
    setErrors({});
    setSubmitError(null);
    setSavedTestId(null);
    setLanguageResults({});
    setIsEvaluating(false);
    setEvalError(null);
    setIsSavingTest(false);
  };

  const isAnyGenerating = Object.values(languageResults).some(
    (item) => item.status === 'loading'
  );
  const hasSuccessfulResponse = Object.values(languageResults).some(
    (item) => item.status === 'success'
  );
  const hasResults = Object.keys(languageResults).length > 0;
  const activeBadge = getProviderStatusBadge(form.providerName);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Create a New Test
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Select a local or cloud AI provider and evaluate multilingual parity.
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
                placeholder="e.g., Photosynthesis Multilingual Parity"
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

        {/* Hybrid AI Provider & Model Selection */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-semibold text-white">
                AI Provider &amp; Model Selection
              </h2>
            </div>

            <button
              type="button"
              onClick={loadProvidersAndModels}
              disabled={loadingProviders}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#05070e] px-3 py-1.5 text-xs text-slate-300 transition hover:border-violet-500/60 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingProviders ? 'animate-spin' : ''}`}
              />
              Refresh Providers
            </button>
          </div>

          {loadingProviders ? (
            <Loading label="Checking provider availability and models..." />
          ) : providerLoadError ? (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {providerLoadError}
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="providerName"
                    className="block text-xs font-medium text-slate-300"
                  >
                    AI Provider
                  </label>
                  <select
                    id="providerName"
                    value={form.providerName}
                    onChange={(e) => handleProviderChange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
                  >
                    {PROVIDERS.map(({ id, label }) => {
                      const badge = getProviderStatusBadge(id);
                      return (
                        <option key={id} value={id}>
                          {label} ({badge.label})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modelName"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Model <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="modelName"
                    value={form.modelName}
                    onChange={(e) => {
                      setForm({ ...form, modelName: e.target.value });
                      setErrors({ ...errors, modelName: undefined });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
                  >
                    {providerModels.length === 0 ? (
                      <option value="">No models available</option>
                    ) : (
                      providerModels.map((m) => (
                        <option
                          key={m.id}
                          value={m.id}
                          disabled={m.status !== 'available'}
                        >
                          {m.name}
                          {m.status !== 'available' ? ` (${m.status})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                  {errors.modelName && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.modelName}
                    </p>
                  )}
                </div>
              </div>

              {selectedProviderInfo && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                    activeBadge.tone === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 shrink-0" />
                    <span>{selectedProviderInfo.detail}</span>
                  </div>
                  <span className="font-medium">{activeBadge.label}</span>
                </div>
              )}
            </>
          )}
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

        {isSavingTest && (
          <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
            <Loading label="Saving test configuration to PostgreSQL..." />
          </div>
        )}

        {submitError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p>{submitError}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={isSavingTest || isAnyGenerating}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>

          <button
            type="submit"
            disabled={
              isSavingTest || isAnyGenerating || loadingProviders || !isProviderReady
            }
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
          >
            <FlaskConical className="h-4 w-4" />
            {isSavingTest || isAnyGenerating ? 'Running Test...' : 'Run Test'}
          </button>
        </div>
      </form>

      {/* Per-Language AI Generation Results */}
      {hasResults && (
        <section className="space-y-4 rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Generated AI Responses
              </h2>
              <p className="text-xs text-slate-400">
                Test ID #{savedTestId} — Provider:{' '}
                <span className="capitalize">{form.providerName}</span> (
                {form.modelName})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {hasSuccessfulResponse && (
                <button
                  type="button"
                  onClick={handleRunEvaluation}
                  disabled={isAnyGenerating || isEvaluating}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {isEvaluating ? 'Evaluating...' : 'Run Evaluation'}
                </button>
              )}
              <Link
                to={`/results/${savedTestId}`}
                className="w-fit rounded-lg border border-violet-500/40 bg-violet-600/15 px-3.5 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-600/25"
              >
                View Saved Results
              </Link>
            </div>
          </div>

          {isEvaluating && (
            <Loading label="Running cross-lingual parity evaluation..." />
          )}

          {evalError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>Evaluation failed: {evalError}</p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {form.languages.map((lang) => {
              const item = languageResults[lang];
              if (!item) return null;

              return (
                <div
                  key={lang}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#05070e] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                      <span className="text-sm font-semibold text-white">
                        {lang}
                      </span>

                      {item.status === 'loading' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-300">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                          Generating...
                        </span>
                      )}
                      {item.status === 'success' && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Success
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                          <AlertCircle className="h-3 w-3" />
                          Failed
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      {item.status === 'loading' && (
                        <Loading label={`Generating ${lang} response...`} />
                      )}
                      {item.status === 'success' && (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                          {item.response}
                        </p>
                      )}
                      {item.status === 'error' && (
                        <div className="space-y-3">
                          <p className="text-xs text-rose-300">{item.error}</p>
                          <button
                            type="button"
                            onClick={() => handleRetryLanguage(lang)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Retry {lang}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
