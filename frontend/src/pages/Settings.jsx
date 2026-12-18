import { useState } from 'react';
import {
  Cpu,
  Eye,
  EyeOff,
  Info,
  KeyRound,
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
const PROVIDERS = ['Google Gemini', 'OpenAI', 'Anthropic', 'Open-Weights / Local'];

export default function Settings() {
  const [appName, setAppName] = useState('BhashaGuard AI');
  const [theme, setTheme] = useState('Dark Navy (Default)');
  const [uiLanguage, setUiLanguage] = useState('English');
  const [provider, setProvider] = useState('Google Gemini');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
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
    setSavedNotice(
      'Preferences updated in local UI state. Backend persistence and API key storage will be added in a later phase.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure workspace preferences, model providers, and evaluation
          defaults.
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

        {/* AI Model Settings */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              AI Model Settings
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="provider"
                className="block text-xs font-medium text-slate-300"
              >
                Default Model Provider
              </label>
              <select
                id="provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="apiKey"
                className="block text-xs font-medium text-slate-300"
              >
                API Key (UI Placeholder)
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <KeyRound className="h-4 w-4" />
                </span>
                <input
                  id="apiKey"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter API key (not saved or transmitted)"
                  autoComplete="off"
                  className="w-full rounded-lg border border-slate-800 bg-[#05070e] py-2.5 pl-9 pr-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-white"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-xs text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <span>
              API configuration is a UI placeholder. Real keys are never stored
              in the browser or transmitted in this phase.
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
          Version 1.0.0
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          BhashaGuard AI is a multilingual GenAI stress-testing and evaluation
          platform that helps developers measure whether AI models deliver
          equally accurate, complete, safe, and helpful answers across Indian
          languages.
        </p>
      </section>
    </div>
  );
}
