import { Menu, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800 bg-black/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="inline-flex items-center justify-center rounded-lg border border-zinc-800 p-2 text-zinc-300 transition hover:border-violet-500/60 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white shadow-sm shadow-violet-600/40">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-white">
              BhashaGuard <span className="text-violet-400">AI</span>
            </span>
            <span className="hidden text-[11px] text-zinc-400 sm:block">
              Multilingual GenAI Stress-Testing
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden rounded-full border border-violet-500/30 bg-violet-950/40 px-3 py-1 text-xs font-medium text-violet-300 sm:inline-flex">
          Indian Languages Eval
        </span>
        <Link
          to="/new-test"
          className="rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 sm:text-sm"
        >
          New Stress Test
        </Link>
      </div>
    </header>
  );
}
