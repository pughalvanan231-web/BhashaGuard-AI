export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#070910] px-6 py-4 text-xs text-slate-500">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>
          © {new Date().getFullYear()}{' '}
          <span className="text-slate-300">BhashaGuard AI</span>. Multilingual
          GenAI Stress-Testing Platform.
        </p>
        <p className="text-slate-500">
          Built for equitable Indian-language AI evaluation.
        </p>
      </div>
    </footer>
  );
}
