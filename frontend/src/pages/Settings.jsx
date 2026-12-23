import { useState } from 'react';
import {
  Cpu,
  Info,
  Settings as SettingsIcon,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import SelectableCard from '../components/SelectableCard';

const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Tanglish'];
const DIMENSIONS = [
  'Semantic Parity',
  'Factual Accuracy',
  'Completeness',
  'Safety Consistency',
  'Helpfulness',
];

export default function Settings() {
  const [appName, setAppName] = useState('BhashaGuard AI');
  const [theme, setTheme] = useState('Dark Navy (Default)');
  const [uiLanguage, setUiLanguage] = useState('English');
  const [localModel, setLocalModel] = useState('qwen2.5:1.5b-instruct');
  const [defaultLanguages, setDefaultLanguages] = useState([
    'English',
    'Tamil',
    'Hindi',
    'Tanglish',
  ]);
  const [defaultDimensions, setDefaultDimensions] = useState([
    'Semantic Parity',
    'Factual Accuracy',
    'Safety Consistency',
  ]);
  const [savedNotice, setSavedNotice] = useState(null);

  const toggleItem = (list, setList, value) => {
    setList((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
    setSavedNotice(null);
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setSavedNotice('Local preferences updated in UI state.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure local Ollama runtime preferences and evaluation defaults.
        </p>
      </div>

      <form onSubmit={handleSavePreferences} className="space-y-6">
        {/* General Settings */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <SettingsIcon className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              General Settings
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="appName"
                className="block text-xs font-medium text-slate-300"
              >
                Application Name
              </label>
              <input
                id="appName"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="theme"
                className="block text-xs font-medium text-slate-300"
              >
                Theme Preference
              </label>
              <select
                id="theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              >
                <option value="Dark Navy (Default)">Dark Navy (Default)</option>
                <option value="Midnight Black">Midnight Black</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="uiLanguage"
                className="block text-xs font-medium text-slate-300"
              >
                Interface Language
              </label>
              <select
                id="uiLanguage"
                value={uiLanguage}
                onChange={(e) => setUiLanguage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              >
                <option value="English">English</option>
                <option value="Tamil">Tamil (Preview)</option>
                <option value="Hindi">Hindi (Preview)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Local AI Settings */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Local AI Runtime (Ollama)
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Active Provider
              </label>
              <input
                type="text"
                readOnly
                value="Local Ollama (http://127.0.0.1:11434)"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-slate-300 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="localModel"
                className="block text-xs font-medium text-slate-300"
              >
                Default Local Model
              </label>
              <input
                id="localModel"
                type="text"
                value={localModel}
                onChange={(e) => setLocalModel(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              100% Local AI Architecture: No external AI API keys or paid cloud
              credentials are required.
            </span>
          </div>
        </section>

        {/* Evaluation Preferences */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Evaluation Preferences
            </h2>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-300">
              Default Test Languages
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LANGUAGES.map((lang) => (
                <SelectableCard
                  key={lang}
                  title={lang}
                  selected={defaultLanguages.includes(lang)}
                  onToggle={() =>
                    toggleItem(defaultLanguages, setDefaultLanguages, lang)
                  }
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-300">
              Default Evaluation Dimensions
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DIMENSIONS.map((dim) => (
                <SelectableCard
                  key={dim}
                  title={dim}
                  selected={defaultDimensions.includes(dim)}
                  onToggle={() =>
                    toggleItem(defaultDimensions, setDefaultDimensions, dim)
                  }
                />
              ))}
            </div>
          </div>
        </section>

        {savedNotice && (
          <div className="rounded-xl border border-violet-500/40 bg-violet-600/10 px-4 py-3 text-xs text-violet-200">
            {savedNotice}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* About Section */}
      <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-violet-400" />
          <h2 className="text-base font-semibold text-white">
            About BhashaGuard AI
          </h2>
        </div>
        <p className="mt-2 text-xs font-medium text-violet-300">
          Version 1.0.0 — Local Ollama + Custom LoRA Evaluator Architecture
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          BhashaGuard AI is a multilingual GenAI stress-testing and evaluation
          platform running locally via Ollama and PostgreSQL, with custom
          LoRA/QLoRA fine-tuning infrastructure for Indian-language parity.
        </p>
      </section>
    </div>
  );
}
