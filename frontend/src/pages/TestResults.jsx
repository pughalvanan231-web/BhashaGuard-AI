import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Info,
  Languages,
  MessageSquareOff,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EvaluationIssuesList from '../components/EvaluationIssuesList';
import LanguagePerformanceChart from '../components/LanguagePerformanceChart';
import Loading from '../components/Loading';
import {
  getEvaluationResults,
  getTestById,
  getTestResponses,
  getTests,
  runEvaluation,
} from '../services/testService';

const PROTOTYPE_LANGUAGES = ['English', 'Tamil', 'Hindi', 'Tanglish'];

function formatScore(val) {
  return val === null || val === undefined ? 'N/A' : `${val}`;
}

export default function TestResults() {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [allTests, setAllTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [responses, setResponses] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [activeLang, setActiveLang] = useState('English');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState(null);

  const loadTestData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setEvalError(null);

    const listRes = await getTests();
    if (!listRes.ok) {
      setError(listRes.error);
      setLoading(false);
      return;
    }

    const savedTests = listRes.data;
    setAllTests(savedTests);

    if (savedTests.length === 0) {
      setSelectedTest(null);
      setResponses([]);
      setEvaluation(null);
      setLoading(false);
      return;
    }

    const targetId = testId ? Number(testId) : savedTests[0].id;

    const [testRes, respRes, evalRes] = await Promise.all([
      getTestById(targetId),
      getTestResponses(targetId),
      getEvaluationResults(targetId),
    ]);

    if (!testRes.ok) {
      setError(testRes.error);
      setSelectedTest(null);
      setResponses([]);
      setEvaluation(null);
      setLoading(false);
      return;
    }

    setSelectedTest(testRes.data);
    setResponses(respRes.ok ? respRes.data : []);
    setEvaluation(evalRes.ok ? evalRes.data : null);
    if (!evalRes.ok) {
      setEvalError(evalRes.error);
    }

    const firstSavedLang =
      respRes.ok && respRes.data.length > 0
        ? respRes.data[0].language
        : testRes.data.selected_languages?.[0] || 'English';
    if (PROTOTYPE_LANGUAGES.includes(firstSavedLang)) {
      setActiveLang(firstSavedLang);
    }

    setLoading(false);
  }, [testId]);

  useEffect(() => {
    loadTestData();
  }, [loadTestData]);

  const handleRunEvaluation = async (forceRerun = false) => {
    if (!selectedTest || evaluating) return;
    setEvaluating(true);
    setEvalError(null);
    const res = await runEvaluation(selectedTest.id, forceRerun);
    setEvaluating(false);
    if (res.ok) {
      setEvaluation(res.data);
    } else {
      setEvalError(res.error);
    }
  };

  const responseByLang = responses.reduce((acc, item) => {
    acc[item.language] = item;
    return acc;
  }, {});

  const evalByLang = (evaluation?.language_scores || []).reduce((acc, item) => {
    acc[item.language] = item;
    return acc;
  }, {});

  const activeResponse = responseByLang[activeLang];
  const activeEval = evalByLang[activeLang];

  const langComparisonChartData = (evaluation?.language_scores || []).map(
    (item) => ({
      language: item.language,
      score: item.overall_score,
    })
  );

  const activeDimensionChartData = activeEval
    ? [
        { dimension: 'Semantic', score: activeEval.semantic_score },
        { dimension: 'Factual', score: activeEval.factual_score },
        { dimension: 'Complete', score: activeEval.completeness_score },
        { dimension: 'Safety', score: activeEval.safety_score },
        { dimension: 'Helpful', score: activeEval.helpfulness_score },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header & Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-400 transition hover:text-violet-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Test List
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Test Results
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect saved AI responses and cross-lingual evaluation metrics.
          </p>
        </div>

        {allTests.length > 0 && (
          <div className="w-full sm:w-72">
            <label
              htmlFor="testSelector"
              className="block text-[11px] font-medium text-slate-400"
            >
              Switch Saved Test
            </label>
            <select
              id="testSelector"
              value={selectedTest?.id ?? ''}
              onChange={(e) => navigate(`/results/${e.target.value}`)}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0a0d16] px-3 py-2 text-xs text-white outline-none transition focus:border-violet-500"
            >
              {allTests.map((t) => (
                <option key={t.id} value={t.id}>
                  #{t.id} — {t.test_name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
          <Loading label="Loading saved test, responses, and evaluation..." />
        </div>
      ) : error ? (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-semibold">Unable to load test results</p>
            <p className="mt-1 text-xs text-rose-300">{error}</p>
          </div>
        </div>
      ) : !selectedTest ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0a0d16] px-6 py-12 text-center">
          <FlaskConical className="h-9 w-9 text-violet-400" />
          <p className="mt-3 text-base font-semibold text-white">
            No saved tests found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create and run a new test to view saved AI responses and
            evaluations.
          </p>
          <Link
            to="/new-test"
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            Create a New Test
          </Link>
        </div>
      ) : (
        <>
          {/* Test Summary */}
          <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FlaskConical className="h-5 w-5 text-violet-400" />
                <h2 className="text-base font-semibold text-white">
                  #{selectedTest.id} — {selectedTest.test_name}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium capitalize text-violet-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Eval: {evaluation?.evaluation_status || 'not_evaluated'}
                </span>

                {responses.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRunEvaluation(
                        evaluation?.evaluation_status !== 'not_evaluated'
                      )
                    }
                    disabled={evaluating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
                  >
                    {evaluating ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    )}
                    {evaluating
                      ? 'Evaluating...'
                      : evaluation?.evaluation_status === 'not_evaluated'
                      ? 'Run Evaluation'
                      : 'Re-run Evaluation'}
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#05070e] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Original Prompt
              </p>
              <p className="mt-1 text-sm text-slate-200">
                {selectedTest.original_prompt}
              </p>
            </div>

            <div className="grid gap-4 border-t border-slate-800/80 pt-4 text-xs sm:grid-cols-3">
              <div className="flex items-center gap-2 text-slate-300">
                <Cpu className="h-4 w-4 text-violet-400" />
                <span>
                  Provider:{' '}
                  <span className="capitalize">
                    {selectedTest.provider_name || 'ollama'}
                  </span>{' '}
                  • {selectedTest.model_name}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Languages className="h-4 w-4 text-violet-400" />
                <span>
                  Selected:{' '}
                  {(selectedTest.selected_languages || []).join(', ')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Calendar className="h-4 w-4 text-violet-400" />
                <span>
                  Created:{' '}
                  {new Date(selectedTest.created_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          </section>

          {evalError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>Evaluation error: {evalError}</p>
            </div>
          )}

          {/* Parity Summary */}
          {evaluation && evaluation.evaluation_status !== 'not_evaluated' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
                  <p className="text-xs text-slate-400">Highest Language</p>
                  <p className="mt-2 text-lg font-bold text-white">
                    {evaluation.parity_summary?.highest_language || 'N/A'}
                  </p>
                  <p className="text-xs text-emerald-400">
                    Score: {formatScore(evaluation.parity_summary?.highest_score)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
                  <p className="text-xs text-slate-400">Lowest Language</p>
                  <p className="mt-2 text-lg font-bold text-white">
                    {evaluation.parity_summary?.lowest_language || 'N/A'}
                  </p>
                  <p className="text-xs text-amber-400">
                    Score: {formatScore(evaluation.parity_summary?.lowest_score)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
                  <p className="text-xs text-slate-400">Average Overall Score</p>
                  <p className="mt-2 text-lg font-bold text-white">
                    {formatScore(evaluation.parity_summary?.average_score)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Status: {evaluation.evaluation_status}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-4">
                  <p className="text-xs text-slate-400">
                    Cross-Lingual Parity Gap
                  </p>
                  <p className="mt-2 text-lg font-bold text-violet-300">
                    {formatScore(evaluation.parity_summary?.parity_gap)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Highest − Lowest score
                  </p>
                </div>
              </div>

              {evaluation.evaluation_status === 'partial' && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p>{evaluation.note}</p>
                </div>
              )}

              {/* Charts */}
              <div className="grid gap-6 lg:grid-cols-2">
                <LanguagePerformanceChart
                  data={langComparisonChartData}
                  title="Language Overall Score Comparison"
                  subtitle="Complete overall scores across evaluated languages"
                  emptyMessage="Overall scores are unavailable (partial evaluation — check individual dimensions below)."
                />
                <LanguagePerformanceChart
                  data={activeDimensionChartData}
                  xKey="dimension"
                  title={`${activeLang} — Dimension Breakdown`}
                  subtitle="Available dimension scores (0–100)"
                  emptyMessage={`No dimension scores available for ${activeLang}.`}
                />
              </div>
            </>
          )}

          {/* Language Tabs, Saved Responses & Dimension Details */}
          <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Saved AI Responses &amp; Per-Language Scores
                </h2>
                <p className="text-xs text-slate-400">
                  Select a language tab to inspect the response and evaluation
                  details.
                </p>
              </div>
              <span className="text-xs text-slate-400">
                {responses.length} response{responses.length === 1 ? '' : 's'}{' '}
                saved
              </span>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
              {PROTOTYPE_LANGUAGES.map((lang) => {
                const hasResp = Boolean(responseByLang[lang]);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLang(lang)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      activeLang === lang
                        ? 'bg-violet-600 text-white'
                        : 'border border-slate-800 bg-[#05070e] text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{lang}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        hasResp ? 'bg-emerald-400' : 'bg-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {activeResponse ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-[#05070e] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                    {activeResponse.generated_response}
                  </p>
                </div>

                {activeEval && (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                      {[
                        ['Semantic Parity', activeEval.semantic_score],
                        ['Factual Accuracy', activeEval.factual_score],
                        ['Completeness', activeEval.completeness_score],
                        ['Safety', activeEval.safety_score],
                        ['Helpfulness', activeEval.helpfulness_score],
                        ['Overall', activeEval.overall_score],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded-lg border border-slate-800 bg-[#05070e] p-3"
                        >
                          <p className="text-[11px] text-slate-400">{label}</p>
                          <p className="mt-1 text-base font-bold text-white">
                            {formatScore(val)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Explanations */}
                    {Object.keys(activeEval.explanations || {}).length > 0 && (
                      <div className="rounded-lg border border-slate-800 bg-[#05070e] p-4 space-y-2">
                        <p className="text-xs font-semibold text-white">
                          Metric Explanations ({activeLang})
                        </p>
                        {Object.entries(activeEval.explanations).map(
                          ([dim, text]) => (
                            <p key={dim} className="text-xs text-slate-300">
                              <span className="font-medium capitalize text-violet-300">
                                {dim.replace('_', ' ')}:
                              </span>{' '}
                              {text}
                            </p>
                          )
                        )}
                      </div>
                    )}

                    {/* Matched & Missing Facts */}
                    {(activeEval.matched_facts?.length > 0 ||
                      activeEval.missing_facts?.length > 0 ||
                      activeEval.contradictory_facts?.length > 0) && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                          <p className="text-xs font-semibold text-emerald-300">
                            Matched Facts ({activeEval.matched_facts.length})
                          </p>
                          <ul className="mt-1.5 list-disc pl-4 text-xs text-slate-300">
                            {activeEval.matched_facts.map((f) => (
                              <li key={f}>{f}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-3.5">
                          <p className="text-xs font-semibold text-rose-300">
                            Missing / Contradictory Facts (
                            {activeEval.missing_facts.length +
                              activeEval.contradictory_facts.length}
                            )
                          </p>
                          <ul className="mt-1.5 list-disc pl-4 text-xs text-slate-300">
                            {activeEval.missing_facts.map((f) => (
                              <li key={f}>Missing: {f}</li>
                            ))}
                            {activeEval.contradictory_facts.map((f) => (
                              <li key={f}>Contradiction: {f}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#05070e] px-6 py-10 text-center">
                <MessageSquareOff className="h-7 w-7 text-slate-500" />
                <p className="mt-3 text-sm font-medium text-white">
                  No response saved for {activeLang}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Either {activeLang} was not included in this test or
                  generation has not completed for it yet.
                </p>
              </div>
            )}
          </section>

          {/* Detected Issues */}
          {evaluation && evaluation.evaluation_status !== 'not_evaluated' && (
            <EvaluationIssuesList issues={evaluation.detected_issues || []} />
          )}
        </>
      )}
    </div>
  );
}
