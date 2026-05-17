import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/chat', label: 'Chat', icon: '💬' },
  { to: '/mood', label: 'Mood', icon: '😊' },
  { to: '/burnout', label: 'Burnout', icon: '🔥' },
  { to: '/tools', label: 'Tools', icon: '🛠️' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

const BottomNav = () => (
  <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white transition-colors duration-300 dark:border-slate-700 dark:bg-card-dark md:hidden">
    <div className="grid grid-cols-6">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) => `relative flex min-h-14 flex-col items-center justify-center text-xs ${isActive ? 'text-primary' : 'text-slate-600 dark:text-slate-300'}`}
        >
          {({ isActive }) => (
            <>
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              {isActive && <span className="absolute top-1 h-1.5 w-1.5 rounded-full bg-primary" />}
            </>
          )}
        </NavLink>
      ))}
    </div>
  </nav>
);

export default BottomNav;
