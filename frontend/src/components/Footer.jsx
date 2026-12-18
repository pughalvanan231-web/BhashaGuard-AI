export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-black px-6 py-4 text-xs text-zinc-500">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>
          © {new Date().getFullYear()} <span className="text-zinc-300">BhashaGuard AI</span>. Multilingual GenAI Stress-Testing Platform.
        </p>
        <p className="text-zinc-500">
          Built for equitable Indian-language AI evaluation.
        </p>
      </div>
    </footer>
  );
}
