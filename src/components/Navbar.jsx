import { Link, NavLink } from 'react-router-dom';
import { LogOut, Moon, Sun, Settings } from 'lucide-react';

const links = [
  { to: '/', label: 'Home' },
  { to: '/chat', label: 'Chat' },
  { to: '/mood', label: 'Mood' },
  { to: '/burnout', label: 'Burnout' },
  { to: '/tools', label: 'Tools' },
];

const Navbar = ({ darkMode, onToggleDarkMode, user, onLogout }) => (
  <header className="fixed left-0 right-0 top-0 z-50 hidden border-b border-slate-200/50 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-slate-700/40 dark:bg-bg-dark/80 md:block">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <Link to="/" className="text-lg font-semibold">🧠 MindBridge</Link>
      <div className="flex items-center gap-6">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-primary' : 'text-slate-700 hover:text-primary dark:text-slate-200'}`}
          >
            {link.label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-slate-100 transition-colors hover:bg-slate-200 dark:bg-card-dark"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="text-right">
          <p className="max-w-[180px] truncate text-xs text-slate-500 dark:text-slate-300">{user?.displayName || user?.email || 'Signed In'}</p>
        </div>
        <Link
          to="/settings"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Settings size={18} />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-medium transition-colors hover:border-primary dark:border-slate-600"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </nav>
  </header>
);

export default Navbar;
