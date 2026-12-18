import { Check } from 'lucide-react';

export default function SelectableCard({
  title,
  subtitle,
  selected,
  onToggle,
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
        selected
          ? 'border-violet-500/60 bg-violet-600/15 text-white ring-1 ring-inset ring-violet-500/30'
          : 'border-slate-800 bg-[#05070e] text-slate-300 hover:border-slate-700 hover:text-white'
      }`}
    >
      <div>
        <p className="text-sm font-medium">{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        )}
      </div>

      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
          selected
            ? 'border-violet-500 bg-violet-600 text-white'
            : 'border-slate-700 bg-slate-900 text-transparent'
        }`}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
