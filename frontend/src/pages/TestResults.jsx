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
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import {
  getTestById,
  getTestResponses,
  getTests,
} from '../services/testService';

const PROTOTYPE_LANGUAGES = ['English', 'Tamil', 'Hindi', 'Tanglish'];

export default function TestResults() {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [allTests, setAllTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [responses, setResponses] = useState([]);
  const [activeLang, setActiveLang] = useState('English');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTestData = useCallback(async () => {
    setLoading(true);
    setError(null);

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
      setLoading(false);
      return;
    }

    const targetId = testId ? Number(testId) : savedTests[0].id;

    const [testRes, respRes] = await Promise.all([
      getTestById(targetId),
      getTestResponses(targetId),
    ]);

    if (!testRes.ok) {
      setError(testRes.error);
      setSelectedTest(null);
      setResponses([]);
      setLoading(false);
      return;
    }

    setSelectedTest(testRes.data);
    setResponses(respRes.ok ? respRes.data : []);
    if (!respRes.ok) {
      setError(respRes.error);
    }

    const firstSavedLang = respRes.ok && respRes.data.length > 0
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

  const responseByLang = responses.reduce((acc, item) => {
    acc[item.language] = item;
    return acc;
  }, {});

  const activeResponse = responseByLang[activeLang];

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
            Inspect actual AI-generated responses saved in PostgreSQL.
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
          <Loading label="Loading saved test and responses..." />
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
            Create and run a new test to view saved AI responses here.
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium capitalize text-violet-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {selectedTest.status}
              </span>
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
                <span>Model: {selectedTest.model_name}</span>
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

          {/* Language Tabs & Saved AI Responses */}
          <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Saved AI Responses
                </h2>
                <p className="text-xs text-slate-400">
                  Select a language tab to view the response stored in
                  PostgreSQL.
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
                      title={hasResp ? 'Response saved' : 'No response saved'}
                    />
                  </button>
                );
              })}
            </div>

            {activeResponse ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Response Status: Saved
                  </span>
                  <span>
                    Generated:{' '}
                    {new Date(activeResponse.created_at).toLocaleString(
                      'en-US',
                      {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      }
                    )}
                  </span>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#05070e] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                    {activeResponse.generated_response}
                  </p>
                </div>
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

          {/* Evaluation Scoring Placeholder Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-[#0a0d16] px-4 py-3 text-xs text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <p>
              Semantic parity, factual accuracy, completeness, safety, and
              helpfulness scoring will appear here once the evaluation engine is
              connected.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
