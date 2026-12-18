import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FlaskConical,
  BarChart3,
  FileText,
  Settings,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/new-test', label: 'New Test', icon: FlaskConical },
  { to: '/results', label: 'Test Results', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800/80 bg-[#070910] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5 lg:hidden">
          <span className="text-sm font-semibold tracking-wide text-white">
            Navigation
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-violet-600/15 text-violet-300 ring-1 ring-inset ring-violet-500/40'
                    : 'text-slate-400 hover:bg-slate-900/70 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-lg border border-slate-800/80 bg-[#0a0d16] p-3">
            <p className="text-xs font-medium text-slate-200">
              Equitable AI Across India
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Evaluating accuracy, completeness, safety, and helpfulness.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
