import { Menu, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#0a0d16]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-slate-300 transition hover:border-violet-500/60 hover:text-white lg:hidden"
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
            <span className="hidden text-[11px] text-slate-400 sm:block">
              Multilingual GenAI Stress-Testing
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          to="/new-test"
          className="hidden rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 sm:inline-flex"
        >
          New Test
        </Link>

        <div className="flex items-center gap-2.5 rounded-full border border-slate-800 bg-slate-900/70 py-1 pl-1.5 pr-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600/20 text-violet-300 ring-1 ring-violet-500/30">
            <User className="h-4 w-4" />
          </span>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-medium leading-none text-slate-200">
              Developer
            </p>
            <p className="mt-0.5 text-[10px] leading-none text-slate-400">
              Workspace
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
