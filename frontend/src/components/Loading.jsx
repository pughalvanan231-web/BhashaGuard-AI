export default function Loading({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-800 border-t-violet-500" />
      <p className="text-sm font-medium text-zinc-400">{label}</p>
    </div>
  );
}
