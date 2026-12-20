import { PlusCircle, Truck, HeartHandshake } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'donate', label: 'Donate Food', shortLabel: 'Donate', icon: PlusCircle },
  { id: 'relay', label: 'Volunteer Relay', shortLabel: 'Relay', icon: Truck },
  { id: 'needs', label: 'Community Needs', shortLabel: 'Needs', icon: HeartHandshake }
];

function FeastRelayLogo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]"
    >
      <rect width="36" height="36" rx="10" fill="#0d1512" />
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="9.25"
        stroke="url(#logoBorder)"
        strokeWidth="1.4"
      />
      <defs>
        <linearGradient id="logoBorder" x1="0" y1="0" x2="36" y2="36">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <path
        d="M9 22.5C9 17.5294 13.0294 13.5 18 13.5C22.9706 13.5 27 17.5294 27 22.5H9Z"
        fill="#f2f7f4"
      />
      <path d="M7.5 24.5H28.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="10.1" r="1.9" fill="#34d399" />
      <path
        d="M12.5 20.5C13.8 17.8 15.8 16.5 18.2 16.5"
        stroke="#090d0b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Navbar({ activeTab, onTabChange, urgentCount, openNeedsCount }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#090d0b]/82 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onTabChange('relay')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
          >
            <FeastRelayLogo />
            <div className="leading-none">
              <span className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-emerald-glow transition-colors">
                Feast<span className="text-gold-400">Relay</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-glow/75 mt-0.5">
                AI Rescue Command
              </span>
            </div>
          </button>

          {/* Desktop navigation tabs */}
          <nav
            className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-[#111815]/90 p-1"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600/35 to-emerald-500/20 text-ink border border-emerald-500/40 shadow-[0_0_20px_-6px_rgba(16,185,129,0.55)]'
                      : 'text-ink-muted border border-transparent hover:text-ink hover:bg-white/5'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-glow' : 'text-ink-soft'}`} />
                  <span>{item.label}</span>
                  {item.id === 'relay' && urgentCount > 0 && (
                    <span
                      className={`ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-crimson-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.65)]'
                          : 'bg-crimson-500/20 text-crimson-300 border border-crimson-500/35'
                      }`}
                    >
                      {urgentCount}
                    </span>
                  )}
                  {item.id === 'needs' && openNeedsCount > 0 && (
                    <span
                      className={`ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-gold-500 text-[#090d0b]'
                          : 'bg-gold-500/15 text-gold-300 border border-gold-500/30'
                      }`}
                    >
                      {openNeedsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact live badge on desktop right */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-glow">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-glow shadow-[0_0_8px_#34d399] pulse-dot" aria-hidden="true" />
            <span>Relay Live · Local Sync</span>
          </div>
        </div>

        {/* Mobile tab strip */}
        <nav className="flex md:hidden items-center gap-1.5 pb-3" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'border-emerald-500/45 bg-emerald-500/18 text-ink shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]'
                    : 'border-white/8 bg-[#111815] text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-glow' : 'text-ink-soft'}`} />
                <span>{item.shortLabel}</span>
                {item.id === 'relay' && urgentCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-500 px-1 text-[10px] font-bold tabular-nums text-white">
                    {urgentCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
