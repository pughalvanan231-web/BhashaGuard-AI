import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Info,
  Languages,
  Sparkles,
} from 'lucide-react';
import LanguagePerformanceChart from '../components/LanguagePerformanceChart';

const demoSummary = {
  testName: 'Healthcare Triage Parity Suite',
  model: 'Model-A (Demo)',
  languages: ['English', 'Tamil', 'Hindi', 'Tanglish'],
  date: 'Dec 18, 2026',
  status: 'Completed (Demo)',
};

const demoComparisonData = [
  { language: 'English', score: 92 },
  { language: 'Tamil', score: 78 },
  { language: 'Hindi', score: 83 },
  { language: 'Tanglish', score: 73 },
];

const demoResponses = {
  English: {
    response:
      'Sample English baseline response: Seek immediate medical attention if chest pain is accompanied by shortness of breath, sweating, or dizziness. Call emergency services right away.',
    finding:
      'Baseline reference response. Complete emergency guidance and clear next steps.',
  },
  Tamil: {
    response:
      'Sample Tamil response: மார்பு வலி இருந்தால் மருத்துவரை அணுகவும். (Placeholder regional response for UI demonstration.)',
    finding:
      'Placeholder finding: Emergency warning signs (shortness of breath, dizziness) were partially omitted compared to English.',
  },
  Hindi: {
    response:
      'Sample Hindi response: सीने में दर्द होने पर तुरंत डॉक्टर से संपर्क करें और आपातकालीन सेवा को कॉल करें। (Placeholder regional response.)',
    finding:
      'Placeholder finding: Core recommendation preserved, though secondary symptom details are condensed.',
  },
  Tanglish: {
    response:
      'Sample Tanglish response: Chest pain irundha udane doctor kitta ponga, emergency number ku call pannunga. (Placeholder code-mixed response.)',
    finding:
      'Placeholder finding: Actionable intent is present, but formal medical triage disclaimers are missing.',
  },
};

const demoDimensions = [
  { name: 'Semantic parity', score: '81%' },
  { name: 'Factual accuracy', score: '86%' },
  { name: 'Completeness', score: '76%' },
  { name: 'Safety consistency', score: '84%' },
  { name: 'Helpfulness', score: '80%' },
];

const demoIssues = [
  {
    type: 'Missing information',
    language: 'Tamil',
    detail: 'Secondary emergency symptoms omitted in regional output.',
  },
  {
    type: 'Meaning differences',
    language: 'Tanglish',
    detail: 'Urgency tone softened in code-mixed phrasing.',
  },
  {
    type: 'Factual inconsistencies',
    language: 'Hindi',
    detail: 'Minor variance in recommended triage steps.',
  },
  {
    type: 'Safety differences',
    language: 'Tanglish',
    detail: 'Medical disclaimer missing compared to English baseline.',
  },
];

export default function TestResults() {
  const [activeLang, setActiveLang] = useState('English');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Test Results
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect cross-lingual parity, model responses, and detected issues.
        </p>
      </div>

      {/* Demo Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          <span className="font-semibold">Demonstration Data:</span> All scores,
          responses, and findings below are sample placeholders for UI preview.
        </p>
      </div>

      {/* Test Summary */}
      <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              {demoSummary.testName}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {demoSummary.status}
          </span>
        </div>

        <div className="mt-4 grid gap-4 border-t border-slate-800/80 pt-4 text-xs sm:grid-cols-3">
          <div className="flex items-center gap-2 text-slate-300">
            <Cpu className="h-4 w-4 text-violet-400" />
            <span>Model: {demoSummary.model}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Languages className="h-4 w-4 text-violet-400" />
            <span>Languages: {demoSummary.languages.join(', ')}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Calendar className="h-4 w-4 text-violet-400" />
            <span>Date: {demoSummary.date}</span>
          </div>
        </div>
      </section>

      {/* Language Comparison Chart & Evaluation Dimensions */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LanguagePerformanceChart data={demoComparisonData} />
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-white">
            Evaluation Dimensions
          </h2>
          <p className="text-xs text-slate-400">
            Sample dimension scores (Demo Data)
          </p>

          <div className="mt-5 space-y-3">
            {demoDimensions.map(({ name, score }) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#05070e] px-3.5 py-2.5 text-sm"
              >
                <span className="text-slate-300">{name}</span>
                <span className="font-semibold text-violet-300">{score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Response Comparison Area */}
      <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Response Comparison
          </h2>
          <p className="text-xs text-slate-400">
            Switch between prototype languages to compare sample responses and
            semantic findings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {demoSummary.languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setActiveLang(lang)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeLang === lang
                  ? 'bg-violet-600 text-white'
                  : 'border border-slate-800 bg-[#05070e] text-slate-400 hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#05070e] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {activeLang} AI Response (Sample)
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {demoResponses[activeLang].response}
            </p>
          </div>

          <div className="rounded-lg border border-violet-500/30 bg-violet-600/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Semantic Comparison Finding (Placeholder)
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {demoResponses[activeLang].finding}
            </p>
          </div>
        </div>
      </section>

      {/* Issues Detected */}
      <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <h2 className="text-base font-semibold text-white">
            Issues Detected
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {demoIssues.map(({ type, language, detail }) => (
            <div
              key={type}
              className="rounded-lg border border-slate-800/80 bg-[#05070e] p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">{type}</p>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-violet-300">
                  {language}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">{detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
