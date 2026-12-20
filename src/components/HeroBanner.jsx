import {
  Sparkles,
  PackageCheck,
  Clock,
  AlertCircle,
  ArrowRight,
  CloudOff,
  Droplets
} from 'lucide-react';

export default function HeroBanner({ stats, activeTab, onQuickNavigate }) {
  return (
    <section className="hero-obsidian relative overflow-hidden border-b border-white/8 text-ink">
      {/* Subtle glowing emerald-to-gold hairline */}
      <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-emerald-glow/60 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Headline */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 shadow-[0_0_20px_-8px_rgba(245,158,11,0.5)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Festive Food Rescue</span>
            </div>

            <h1 className="mt-3.5 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Share the feast while it&apos;s still{' '}
              <span className="bg-gradient-to-r from-emerald-glow via-emerald-500 to-gold-400 bg-clip-text text-transparent">
                fresh &amp; warm.
              </span>
            </h1>

            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Real-time AI shelf-life tracking, smart shelter matching, and live rescue radar—turning
              holiday surplus into warm community meals before the clock runs out.
            </p>
          </div>

          {/* Primary CTA buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {activeTab !== 'donate' && (
              <button
                type="button"
                onClick={() => onQuickNavigate('donate')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2.5 text-sm font-bold text-[#090d0b] shadow-[0_0_24px_-6px_rgba(245,158,11,0.65)] hover:from-gold-300 hover:to-gold-400 transition-all cursor-pointer"
              >
                Donate Surplus Food
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {activeTab !== 'relay' && (
              <button
                type="button"
                onClick={() => onQuickNavigate('relay')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-2.5 text-sm font-semibold text-emerald-glow hover:bg-emerald-500/20 transition-colors cursor-pointer"
              >
                Open Rescue Radar
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 5 Live Impact & Operations Counters */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {/* Meals Saved */}
          <div className="glass-card rounded-2xl p-4 border border-emerald-500/22">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-glow border border-emerald-500/25">
              <PackageCheck className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-2xl sm:text-[1.7rem] font-semibold tabular-nums text-ink leading-none">
              {stats.mealsSaved.toLocaleString()}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-ink-muted">Meals Saved</p>
          </div>

          {/* Active Donations */}
          <div className="glass-card rounded-2xl p-4 border border-gold-500/20">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400 border border-gold-500/25">
              <Clock className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-2xl sm:text-[1.7rem] font-semibold tabular-nums text-ink leading-none">
              {stats.activeDonations}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-ink-muted">Active Donations</p>
          </div>

          {/* Urgent Pickups */}
          <div
            className={`glass-card rounded-2xl p-4 transition-colors ${
              stats.urgentPickups > 0
                ? 'border-crimson-500/45 bg-crimson-950/35 shadow-[0_0_26px_-10px_rgba(239,68,68,0.55)]'
                : 'border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                  stats.urgentPickups > 0
                    ? 'bg-crimson-500/20 text-crimson-300 border-crimson-500/35'
                    : 'bg-white/6 text-ink-muted border-white/10'
                }`}
              >
                <AlertCircle className="h-4 w-4" />
              </div>
              {stats.urgentPickups > 0 && (
                <span className="h-2 w-2 rounded-full bg-crimson-400 shadow-[0_0_10px_#ef4444] pulse-dot" />
              )}
            </div>
            <p className="mt-3 font-display text-2xl sm:text-[1.7rem] font-semibold tabular-nums text-ink leading-none">
              {stats.urgentPickups}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-ink-muted">Urgent Pickups</p>
          </div>

          {/* CO2 Prevented */}
          <div
            className="glass-card rounded-2xl p-4 border border-emerald-500/20"
            title="Estimated at ~2.5 kg CO₂e prevented per rescued meal"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-glow border border-emerald-500/25">
              <CloudOff className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-2xl sm:text-[1.7rem] font-semibold tabular-nums text-emerald-glow leading-none">
              {stats.co2PreventedKg.toLocaleString()}
              <span className="ml-1 font-sans text-xs font-semibold text-emerald-glow/75">kg</span>
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-ink-muted">CO₂ Prevented</p>
          </div>

          {/* Water Saved */}
          <div
            className="glass-card col-span-2 sm:col-span-1 rounded-2xl p-4 border border-sky-400/22"
            title="Estimated at ~1,000 L agricultural water saved per rescued meal"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/12 text-sky-300 border border-sky-400/25">
              <Droplets className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-2xl sm:text-[1.7rem] font-semibold tabular-nums text-sky-300 leading-none">
              {stats.waterSavedL.toLocaleString()}
              <span className="ml-1 font-sans text-xs font-semibold text-sky-300/75">L</span>
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-ink-muted">Water Saved</p>
          </div>
        </div>
      </div>
    </section>
  );
}
