import { NavLink } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  FlaskConical,
  BarChart3,
  FileText,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/new-test', label: 'New Test', icon: FlaskConical },
  { to: '/results', label: 'Test Results', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-5 lg:hidden">
          <span className="text-sm font-semibold tracking-wide text-white">
            Navigation
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-violet-600/15 text-violet-300 ring-1 ring-inset ring-violet-500/40'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-zinc-800 p-4">
          <div className="rounded-lg border border-zinc-800 bg-black/60 p-3">
            <p className="text-xs font-medium text-zinc-300">
              Equitable AI Across India
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
              Benchmarking accuracy, completeness, safety, and helpfulness.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
