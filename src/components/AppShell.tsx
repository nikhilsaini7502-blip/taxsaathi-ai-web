import { useEffect, useState, type ReactNode } from 'react';
import { useMode } from '../context/ModeContext';
import { ModeToggle } from './ModeToggle';
import { TaxSaathiLogo } from './TaxSaathiLogo';
import { IconDashboard, IconOptimizer } from './navIcons';

export type ShellView = 'dashboard' | 'optimizer';

type NavItem = {
  id: ShellView;
  label: string;
  icon: typeof IconDashboard;
};

const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard },
  { id: 'optimizer', label: 'Tax Optimizer', icon: IconOptimizer },
];

type Props = {
  view: ShellView;
  onViewChange: (v: ShellView) => void;
  children: ReactNode;
};

function Win2kClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="win-clock" aria-live="polite" aria-label="System clock">
      {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
    </span>
  );
}

function TitleBarButtons() {
  return (
    <div className="flex gap-[2px] ml-auto">
      <button type="button" className="win-titlebar-btn" aria-label="Minimize">_</button>
      <button type="button" className="win-titlebar-btn" aria-label="Maximize">□</button>
      <button type="button" className="win-titlebar-btn" aria-label="Close">✕</button>
    </div>
  );
}

export function AppShell({ view, onViewChange, children }: Props) {
  const { isGenZ, mode } = useMode();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [time] = useState(() => new Date());

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileNavOpen]);

  const navigate = (v: ShellView) => {
    onViewChange(v);
    setMobileNavOpen(false);
  };

  const modeLabel = mode === 'genz' ? 'GenZ Mode' : 'Pro Mode';

  return (
    <div className="flex flex-col min-h-screen pb-7" style={{ background: '#008080' }}>
      {/* ── Desktop icon bar / outer chrome ─────────────────── */}
      <div className="flex-1 flex flex-col p-2 gap-0">

        {/* ── Main Application Window ──────────────────────── */}
        <div className="win-window flex flex-col flex-1 win-open" style={{ minHeight: 'calc(100vh - 3rem)' }}>

          {/* Title Bar */}
          <div className="win-titlebar select-none">
            <TaxSaathiLogo />
            <span className="text-white text-sm font-bold tracking-wide ml-1">
              TaxSaathi AI — {view === 'dashboard' ? 'Dashboard' : 'Tax Optimizer'}
            </span>
            <TitleBarButtons />
          </div>

          {/* Menu Bar */}
          <div className="win-menubar border-b border-[#808080]">
            <button type="button" className="win-menuitem text-sm">File</button>
            <button type="button" className="win-menuitem text-sm">Edit</button>
            <button type="button" className="win-menuitem text-sm">View</button>
            <button type="button" className="win-menuitem text-sm">Tools</button>
            <button type="button" className="win-menuitem text-sm">Help</button>
            <div className="ml-auto flex items-center pr-2">
              <ModeToggle variant="header" />
            </div>
          </div>

          {/* Toolbar */}
          <div
            className="flex items-center gap-1 px-2 py-1 border-b border-[#808080]"
            style={{ background: '#d4d0c8' }}
          >
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`win-btn flex items-center gap-1.5 px-3 py-1 text-xs ${active ? 'active' : ''}`}
                  aria-pressed={active}
                >
                  <Icon className="size-4" />
                  {item.label}
                </button>
              );
            })}
            <div className="win-inset mx-2" style={{ width: 1, height: 18, display: 'inline-block' }} />
            <span className="text-xs text-[#000000] ml-1">{modeLabel}</span>
          </div>

          {/* Body: Sidebar + Main */}
          <div className="flex flex-1 overflow-hidden">

            {/* Sidebar */}
            <aside
              className={`
                flex-shrink-0 flex flex-col
                border-r border-[#808080]
                overflow-y-auto
                ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
                transition-transform duration-150
              `}
              style={{ width: '170px', background: '#d4d0c8', minHeight: 0 }}
              aria-label="Main navigation"
            >
              {/* Explorer-style sidebar header */}
              <div
                className="win-titlebar py-1 px-2 text-white text-xs font-bold"
                style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}
              >
                Navigation
              </div>

              {/* Nav tree */}
              <nav className="flex flex-col gap-0 p-1 flex-1" aria-label="Primary">
                {/* Folder header */}
                <div className="flex items-center gap-1 py-1 px-2 text-xs font-bold text-[#000000] select-none">
                  <svg className="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <rect x="1" y="4" width="14" height="10" rx="0" fill="#ffd700" stroke="#808080" strokeWidth="1"/>
                    <rect x="1" y="3" width="6" height="2" rx="0" fill="#ffd700" stroke="#808080" strokeWidth="1"/>
                  </svg>
                  TaxSaathi
                </div>

                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`win-nav-item text-xs pl-6 ${active ? 'active' : ''}`}
                    >
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}

                {/* Divider */}
                <div className="win-inset mx-2 my-2" style={{ height: 1 }} />

                {/* Info panel */}
                <div className="win-inset m-2 p-2 text-[10px] text-[#000000] leading-relaxed">
                  <p className="font-bold mb-1">Quick Info</p>
                  <p>India Income Tax Tool</p>
                  <p className="mt-1 text-[#444444]">FY 2024-25</p>
                  <p className="mt-1 text-[#444444]">Illustrative only</p>
                </div>
              </nav>

              {/* Sidebar footer */}
              <div className="win-statusbar">
                <span className="win-statusbar-panel text-[10px]">Ready</span>
              </div>
            </aside>

            {/* Mobile nav overlay */}
            {mobileNavOpen && (
              <button
                type="button"
                aria-label="Close navigation"
                className="fixed inset-0 z-40 lg:hidden"
                style={{ background: 'rgba(0,0,0,0.3)' }}
                onClick={() => setMobileNavOpen(false)}
              />
            )}

            {/* Main content area */}
            <main
              className="flex-1 overflow-x-hidden overflow-y-auto"
              style={{ background: '#d4d0c8' }}
            >
              {/* Address bar */}
              <div
                className="flex items-center gap-2 px-2 py-1 border-b border-[#808080]"
                style={{ background: '#d4d0c8' }}
              >
                <span className="text-xs text-[#000000] font-bold">Address:</span>
                <div className="win-input flex-1 text-xs py-0.5 px-2" style={{ height: 20 }}>
                  C:\TaxSaathi\{view === 'dashboard' ? 'Dashboard' : 'TaxOptimizer'}
                </div>
                <button type="button" className="win-btn text-xs px-2 py-0.5">Go</button>
              </div>

              {/* Content */}
              <div className="p-4">
                {children}
              </div>

              {/* Status bar */}
              <div className="win-statusbar sticky bottom-0">
                <span className="win-statusbar-panel">
                  {view === 'dashboard' ? '5 objects' : '1 object'}
                </span>
                <span className="win-statusbar-panel ml-1">Illustrative estimates only</span>
                <span className="win-statusbar-panel ml-auto">
                  {time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* ── Windows 2000 Taskbar ─────────────────────────────── */}
      <div className="win-taskbar">
        {/* Start button */}
        <button type="button" className="win-start-btn">
          <svg className="size-4" viewBox="0 0 16 16" aria-hidden fill="none">
            <rect width="7" height="7" fill="#f00"/>
            <rect x="9" width="7" height="7" fill="#0f0"/>
            <rect y="9" width="7" height="7" fill="#00f"/>
            <rect x="9" y="9" width="7" height="7" fill="#ff0"/>
          </svg>
          <span>Start</span>
        </button>

        {/* Quick launch divider */}
        <div className="win-inset mx-1" style={{ width: 2, height: 20, display: 'inline-block' }} />

        {/* Active window task */}
        <button
          type="button"
          className="win-btn active flex items-center gap-1.5 text-xs px-2"
          style={{ height: 22, minWidth: 120, maxWidth: 200 }}
        >
          <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden>
            <rect x="1" y="2" width="14" height="12" rx="0" fill="#d4d0c8" stroke="#000" strokeWidth="1"/>
            <rect x="1" y="2" width="14" height="3" fill="#0a246a"/>
          </svg>
          TaxSaathi AI
        </button>

        {/* System tray */}
        <Win2kClock />
      </div>
    </div>
  );
}
