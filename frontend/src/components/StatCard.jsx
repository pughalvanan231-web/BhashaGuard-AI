export default function StatCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0a0d16] p-5 transition hover:border-violet-500/40">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      {subtitle && (
        <p className="mt-1 text-[11px] text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
