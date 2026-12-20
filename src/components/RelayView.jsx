import { useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Users,
  Clock,
  CheckCircle2,
  Truck,
  Search,
  RotateCcw,
  Sparkles,
  StickyNote,
  Zap,
  Timer
} from 'lucide-react';
import { findBestMatch, getLiveDonationMetrics } from '../lib/aiAnalyzer';
import LiveRescueMap from './LiveRescueMap';
import {
  UrgencyBadge,
  DietaryBadge,
  DonorTypeBadge,
  AllergenPill,
  StatusBadge,
  getUrgencyMeta
} from './Badges';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical Urgency' },
  { id: 'veg', label: 'Veg Only' },
  { id: 'nonveg', label: 'Non-Veg' },
  { id: 'unclaimed', label: 'Unclaimed' },
  { id: 'claimed', label: 'Claimed' }
];

const URGENCY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

const BURST_DOTS = [
  { tx: '-56px', ty: '-36px', color: '#34d399' },
  { tx: '58px', ty: '-34px', color: '#fbbf24' },
  { tx: '-44px', ty: '32px', color: '#fbbf24' },
  { tx: '48px', ty: '30px', color: '#34d399' },
  { tx: '0px', ty: '-48px', color: '#fcd34d' },
  { tx: '-68px', ty: '2px', color: '#10b981' },
  { tx: '68px', ty: '4px', color: '#f59e0b' },
  { tx: '12px', ty: '42px', color: '#6ee7b7' }
];

function formatPreparedAgo(preparedAt, nowMs) {
  const mins = Math.max(1, Math.round((nowMs - preparedAt) / 60000));
  if (mins < 60) return `Cooked ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `Cooked ${hrs}h ${remMins}m ago` : `Cooked ${hrs}h ago`;
}

export default function RelayView({
  donations,
  needs,
  nowMs,
  activeFilter,
  onFilterChange,
  highlightedId,
  celebratingId,
  onHighlightCard,
  onClaim,
  onDispatch,
  onDeliver,
  onRelease,
  onOpenDonate
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mapSelectedId, setMapSelectedId] = useState(null);
  const cardRefs = useRef({});

  // Enrich every donation with live 1-second timer + AI Best Match shelter
  const enriched = useMemo(() => {
    return donations.map((don) => {
      const live = getLiveDonationMetrics(don, nowMs);
      const bestMatch = don.status !== 'delivered' ? findBestMatch(don, needs) : null;
      return { ...don, live, bestMatch };
    });
  }, [donations, needs, nowMs]);

  const sortedAll = useMemo(() => {
    return [...enriched].sort((a, b) => {
      if (a.status === 'delivered' && b.status !== 'delivered') return 1;
      if (b.status === 'delivered' && a.status !== 'delivered') return -1;
      const levelDiff = (URGENCY_RANK[b.live.urgencyLevel] || 0) - (URGENCY_RANK[a.live.urgencyLevel] || 0);
      if (levelDiff !== 0) return levelDiff;
      return b.live.urgencyScore - a.live.urgencyScore;
    });
  }, [enriched]);

  const openNeeds = useMemo(
    () => needs.filter((n) => n.status === 'open'),
    [needs]
  );

  const filterCounts = useMemo(() => {
    return {
      all: enriched.length,
      critical: enriched.filter((d) => d.status !== 'delivered' && d.live.urgencyLevel === 'Critical').length,
      veg: enriched.filter((d) => d.dietaryTag === 'Veg').length,
      nonveg: enriched.filter((d) => d.dietaryTag === 'Non-Veg').length,
      unclaimed: enriched.filter((d) => d.status === 'unclaimed').length,
      claimed: enriched.filter((d) => d.status === 'claimed').length
    };
  }, [enriched]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedAll.filter((d) => {
      if (activeFilter === 'critical') {
        if (d.status === 'delivered' || d.live.urgencyLevel !== 'Critical') return false;
      } else if (activeFilter === 'veg') {
        if (d.dietaryTag !== 'Veg') return false;
      } else if (activeFilter === 'nonveg') {
        if (d.dietaryTag !== 'Non-Veg') return false;
      } else if (activeFilter === 'unclaimed') {
        if (d.status !== 'unclaimed') return false;
      } else if (activeFilter === 'claimed') {
        if (d.status !== 'claimed') return false;
      }

      if (q) {
        const hay = `${d.title} ${d.description} ${d.donorName} ${d.location} ${d.donorType}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [sortedAll, activeFilter, searchQuery]);

  function handleJumpToCard(id) {
    setMapSelectedId(id);
    if (activeFilter !== 'all') onFilterChange('all');
    onHighlightCard(id);
    setTimeout(() => {
      const el = cardRefs.current[id];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  }

  function handleMapSelect(id) {
    setMapSelectedId(id);
    onHighlightCard(id);
  }

  return (
    <div className="animate-enter space-y-6">
      {/* Interactive Live Rescue Map */}
      <LiveRescueMap
        enrichedDonations={sortedAll}
        openNeeds={openNeeds}
        selectedId={mapSelectedId}
        onSelectDonation={handleMapSelect}
        onJumpToCard={handleJumpToCard}
        onDispatchRelay={onDispatch}
      />

      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pt-1">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-[1.75rem]">
            Volunteer Relay Board
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Sorted live by Urgency Score — <strong className="text-crimson-300 font-semibold">Critical first</strong> with ticking safety timers &amp; AI shelter matching.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food, donor, area…"
            className="w-full rounded-xl border border-white/12 bg-[#111815] pl-9 pr-3.5 py-2 text-sm text-ink placeholder:text-ink-soft/75 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
          />
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeFilter === opt.id;
          const count = filterCounts[opt.id] ?? 0;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onFilterChange(opt.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? opt.id === 'critical'
                    ? 'border-crimson-500/60 bg-crimson-500/20 text-crimson-300 shadow-[0_0_16px_-6px_rgba(239,68,68,0.65)]'
                    : 'border-emerald-500/50 bg-emerald-500/20 text-emerald-glow shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]'
                  : 'border-white/10 bg-[#111815] text-ink-muted hover:border-white/25 hover:text-ink'
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                  isActive
                    ? 'bg-white/15 text-ink'
                    : opt.id === 'critical' && count > 0
                    ? 'bg-crimson-500/20 text-crimson-300'
                    : 'bg-white/6 text-ink-muted'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filteredAndSorted.length === 0 ? (
        <div className="glass-card rounded-2xl border-dashed border-white/15 px-6 py-14 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-gold-400" />
          <h3 className="mt-3 font-display text-xl font-semibold text-ink">
            No matching rescues right now
          </h3>
          <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
            Try switching filters to view all surplus posts, or add a new festive food donation.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onFilterChange('all');
                setSearchQuery('');
              }}
              className="rounded-xl border border-white/12 bg-white/5 px-4 py-2 text-sm font-semibold text-ink hover:bg-white/10 transition-colors cursor-pointer"
            >
              Show All Donations
            </button>
            <button
              type="button"
              onClick={onOpenDonate}
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-sm font-bold text-[#06120d] hover:from-emerald-glow hover:to-emerald-500 transition-colors cursor-pointer"
            >
              Post Surplus Food
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredAndSorted.map((don) => {
            const urgencyMeta = getUrgencyMeta(don.live.urgencyLevel);
            const isDelivered = don.status === 'delivered';
            const isClaimed = don.status === 'claimed';
            const isHighlighted = highlightedId === don.id;
            const isCelebrating = celebratingId === don.id;
            const isCritical = !isDelivered && don.live.urgencyLevel === 'Critical';
            const isPastSafe = don.live.remainingMs <= 0;

            return (
              <article
                key={don.id}
                ref={(el) => {
                  cardRefs.current[don.id] = el;
                }}
                onClick={() => {
                  if (!isDelivered) setMapSelectedId(don.id);
                }}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl glass-card glass-card-hover ${
                  isHighlighted
                    ? 'highlight-new'
                    : isCritical
                    ? 'border-crimson-500/35'
                    : ''
                } ${isDelivered ? 'opacity-72' : 'cursor-pointer'}`}
              >
                {/* Celebratory particle burst on dispatch / delivery */}
                {isCelebrating && (
                  <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
                    {BURST_DOTS.map((b, idx) => (
                      <span
                        key={idx}
                        className="burst-particle"
                        style={{
                          backgroundColor: b.color,
                          boxShadow: `0 0 12px ${b.color}`,
                          '--tx': b.tx,
                          '--ty': b.ty
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Top glowing urgency accent bar */}
                <div
                  className={`h-1.5 w-full ${
                    isDelivered
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-glow'
                      : urgencyMeta.bar
                  }`}
                />

                <div className="p-5 flex-1 flex flex-col">
                  {/* Badges row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!isDelivered && (
                        <UrgencyBadge
                          level={don.live.urgencyLevel}
                          pulse={don.status === 'unclaimed'}
                        />
                      )}
                      <DietaryBadge tag={don.dietaryTag} />
                    </div>
                    <StatusBadge status={don.status} />
                  </div>

                  {/* Title & donor */}
                  <div className="mt-3.5">
                    <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                      {don.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span className="font-semibold text-emerald-glow/95">{don.donorName}</span>
                      <DonorTypeBadge type={don.donorType} />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {don.description}
                  </p>

                  {/* Allergens */}
                  {don.allergens && don.allergens.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-ink-soft mr-0.5">
                        Contains:
                      </span>
                      {don.allergens.map((alg) => (
                        <AllergenPill key={alg} name={alg} />
                      ))}
                    </div>
                  )}

                  {/* Metadata pills */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-[#0c120f]/90 px-3 py-2 text-ink">
                      <Users className="h-3.5 w-3.5 text-emerald-glow shrink-0" />
                      <span className="font-semibold tabular-nums">{don.quantity} servings</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-[#0c120f]/90 px-3 py-2 text-ink-muted min-w-0">
                      <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                      <span className="truncate font-medium" title={don.location}>
                        {don.location}
                      </span>
                    </div>
                  </div>

                  {/* Live 1-second Ticking Countdown Timer */}
                  {!isDelivered && (
                    <div
                      className={`mt-3.5 rounded-xl border p-3 ${
                        isPastSafe || isCritical
                          ? 'border-crimson-500/35 bg-crimson-950/30'
                          : don.live.urgencyLevel === 'High'
                          ? 'border-gold-500/30 bg-gold-950/25'
                          : 'border-white/8 bg-[#0c120f]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-xs sm:text-[13px] font-bold tabular-nums ${
                            isPastSafe || isCritical
                              ? 'text-crimson-300'
                              : don.live.urgencyLevel === 'High'
                              ? 'text-gold-300'
                              : 'text-emerald-glow'
                          }`}
                        >
                          <Timer className={`h-3.5 w-3.5 ${isCritical ? 'pulse-dot' : ''}`} />
                          {isPastSafe
                            ? '00:00:00 · Past safe window'
                            : `${don.live.countdownHMS} left safe to eat`}
                        </span>
                        <span className="text-[11px] text-ink-soft">
                          {formatPreparedAgo(don.preparedAt, nowMs)}
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${urgencyMeta.bar}`}
                          style={{ width: `${Math.max(4, don.live.percentRemaining)}%` }}
                        />
                      </div>

                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-soft">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-gold-400/80" />
                          Safe until <strong className="text-ink-muted">{don.live.safeUntilLabel}</strong>
                        </span>
                        <span className="font-mono font-semibold text-ink-muted">
                          Score {don.live.urgencyScore}/100
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Glowing AI Best Match Badge */}
                  {don.bestMatch && !isDelivered && (
                    <div className="ai-match-badge mt-3 rounded-xl px-3 py-2 text-[11px] sm:text-xs font-medium text-gold-300">
                      <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                        <Sparkles className="h-3.5 w-3.5 text-gold-300 shrink-0" />
                        <strong className="font-bold text-ink">AI Best Match:</strong>
                        <span className="font-semibold text-gold-300">
                          {don.bestMatch.need.organization}
                        </span>
                        <span className="text-emerald-glow font-semibold">
                          ({don.bestMatch.distanceKm} km away • Needs {don.bestMatch.need.mealsNeeded} meals)
                        </span>
                      </span>
                    </div>
                  )}

                  {/* Optional donor pickup note */}
                  {don.notes && !isDelivered && (
                    <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-soft">
                      <StickyNote className="h-3.5 w-3.5 shrink-0 mt-0.5 text-gold-400/75" />
                      <span>{don.notes}</span>
                    </p>
                  )}

                  {/* Action Footer */}
                  <div
                    className="mt-auto pt-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {don.status === 'unclaimed' && (
                      <div className="flex flex-wrap sm:flex-nowrap gap-2">
                        {don.bestMatch && (
                          <button
                            type="button"
                            onClick={() => onDispatch(don.id, don.bestMatch)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-3.5 py-2.5 text-sm font-bold text-[#090d0b] shadow-[0_0_22px_-6px_rgba(245,158,11,0.65)] hover:from-gold-300 hover:to-gold-400 active:scale-[0.98] transition-all cursor-pointer"
                          >
                            <Zap className="h-4 w-4 fill-current" />
                            Dispatch Relay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onClaim(don.id)}
                          className={`${
                            don.bestMatch ? 'flex-1 sm:flex-initial' : 'w-full'
                          } inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-2.5 text-sm font-semibold text-emerald-glow hover:bg-emerald-500/22 active:scale-[0.98] transition-all cursor-pointer`}
                        >
                          <Truck className="h-4 w-4" />
                          Claim Pickup
                        </button>
                      </div>
                    )}

                    {isClaimed && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted px-0.5">
                          <span className="truncate">
                            Active:{' '}
                            <strong className="text-gold-300">
                              {don.claimedBy || 'You (Volunteer)'}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => onRelease(don.id)}
                            className="inline-flex items-center gap-1 shrink-0 font-medium text-ink-soft hover:text-crimson-300 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Release
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeliver(don.id)}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm font-bold text-[#06120d] shadow-[0_0_22px_-6px_rgba(16,185,129,0.65)] hover:from-emerald-glow hover:to-emerald-500 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark Delivered
                        </button>
                      </div>
                    )}

                    {isDelivered && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-glow">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          Delivered · {don.quantity} meals rescued
                        </span>
                        <span className="text-[11px] font-medium text-emerald-glow/80">
                          +{Math.round(don.quantity * 2.5)} kg CO₂ saved
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
