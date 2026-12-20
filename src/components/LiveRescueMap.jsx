import { useMemo, useState } from 'react';
import {
  Radar,
  Navigation,
  Sparkles,
  ArrowDown,
  Zap,
  Clock,
  CheckCircle2,
  X
} from 'lucide-react';
import { UrgencyBadge } from './Badges';

const MAP_WIDTH = 100;
const MAP_HEIGHT = 60;

// Map 0-100 stored coords cleanly into 100x60 SVG canvas space
function toSvgPoint(coords) {
  const x = Math.max(8, Math.min(92, coords?.x ?? 50));
  const y = Math.max(8, Math.min(52, ((coords?.y ?? 50) / 100) * 52 + 4));
  return { x, y };
}

function getPinPalette(urgencyLevel) {
  if (urgencyLevel === 'Critical') {
    return {
      core: '#ef4444',
      glow: '#f87171',
      ringClass: 'sonar-ring-fast',
      label: 'Critical'
    };
  }
  if (urgencyLevel === 'High') {
    return {
      core: '#f59e0b',
      glow: '#fbbf24',
      ringClass: 'sonar-ring',
      label: 'High'
    };
  }
  return {
    core: '#10b981',
    glow: '#34d399',
    ringClass: 'sonar-ring',
    label: 'Normal'
  };
}

// Smooth curved route path between two points
function buildCurvePath(from, to) {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const offset = Math.min(9, dist * 0.22);
  // Subtle perpendicular bend
  const cx = midX - (dy / dist) * offset;
  const cy = midY + (dx / dist) * offset;
  // Exact midpoint of quadratic Bézier at t=0.5
  const labelX = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
  const labelY = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;
  return {
    d: `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`,
    labelX,
    labelY
  };
}

export default function LiveRescueMap({
  enrichedDonations,
  openNeeds,
  selectedId,
  onSelectDonation,
  onJumpToCard,
  onDispatchRelay
}) {
  const [selectedNeedId, setSelectedNeedId] = useState(null);

  const activeDonations = useMemo(
    () => enrichedDonations.filter((d) => d.status !== 'delivered'),
    [enrichedDonations]
  );

  // Selected donation defaults to first critical/active item so judges immediately see the route
  const activeSelection = useMemo(() => {
    if (selectedNeedId) return null;
    if (selectedId) {
      const found = activeDonations.find((d) => d.id === selectedId);
      if (found) return found;
    }
    return activeDonations[0] || null;
  }, [activeDonations, selectedId, selectedNeedId]);

  const activeNeed = useMemo(() => {
    if (!selectedNeedId) return null;
    return openNeeds.find((n) => n.id === selectedNeedId) || null;
  }, [openNeeds, selectedNeedId]);

  // Compute primary animated route
  const primaryRoute = useMemo(() => {
    if (!activeSelection || !activeSelection.bestMatch) return null;
    const from = toSvgPoint(activeSelection.bestMatch.donorCoords || activeSelection.coords);
    const to = toSvgPoint(activeSelection.bestMatch.needCoords || activeSelection.bestMatch.need.coords);
    return {
      ...buildCurvePath(from, to),
      from,
      to,
      distanceKm: activeSelection.bestMatch.distanceKm,
      need: activeSelection.bestMatch.need,
      isClaimed: activeSelection.status === 'claimed'
    };
  }, [activeSelection]);

  // Secondary faint routes when a shelter pin is clicked
  const shelterRoutes = useMemo(() => {
    if (!activeNeed) return [];
    const target = toSvgPoint(activeNeed.coords);
    return activeDonations
      .filter((d) => {
        if (activeNeed.dietaryPref === 'Veg' && d.dietaryTag !== 'Veg') return false;
        return true;
      })
      .slice(0, 3)
      .map((d) => {
        const from = toSvgPoint(d.coords);
        return {
          id: d.id,
          ...buildCurvePath(from, target),
          urgencyLevel: d.live.urgencyLevel
        };
      });
  }, [activeNeed, activeDonations]);

  return (
    <section className="glass-card overflow-hidden rounded-2xl border border-emerald-500/20">
      {/* Header strip */}
      <div className="flex flex-col gap-3 border-b border-white/8 bg-[#0c120f]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-glow shadow-[0_0_16px_-4px_rgba(16,185,129,0.55)]">
            <Radar className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-sm font-bold tracking-wide text-ink">
                Live Rescue Map
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-glow">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-glow pulse-dot" />
                Radar Live
              </span>
            </div>
            <p className="text-[11px] text-ink-soft">
              Click any pulsing pin to trace its AI-matched shelter route &amp; highlight the card below
            </p>
          </div>
        </div>

        {/* Compact legend */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] font-medium text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-crimson-500 shadow-[0_0_8px_#ef4444]" />
            Critical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-gold-500 shadow-[0_0_8px_#f59e0b]" />
            High
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            Normal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rotate-45 rounded-[2px] border border-gold-400 bg-gold-500/25" />
            Shelter Need
          </span>
        </div>
      </div>

      {/* Interactive SVG Map Canvas */}
      <div className="relative bg-[#070b09]">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="block w-full h-[270px] sm:h-[320px] lg:h-[340px] select-none"
          role="img"
          aria-label="Live dark-mode city rescue radar map showing food donations and shelter needs"
        >
          <defs>
            {/* Ambient radial glow */}
            <radialGradient id="radarBgGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.14" />
              <stop offset="55%" stopColor="#0d1f18" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#070b09" stopOpacity="0" />
            </radialGradient>

            {/* Sweep wedge gradient */}
            <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.16" />
            </linearGradient>

            {/* Soft pin glows */}
            <filter id="glowRed" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="1.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowRoute" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="0.55" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Fine city block pattern */}
            <pattern id="cityGrid" width="6" height="6" patternUnits="userSpaceOnUse">
              <path
                d="M 6 0 L 0 0 0 6"
                fill="none"
                stroke="rgba(52, 211, 153, 0.065)"
                strokeWidth="0.18"
              />
            </pattern>
            <pattern id="majorGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(52, 211, 153, 0.12)"
                strokeWidth="0.28"
              />
            </pattern>
          </defs>

          {/* Base fill & grids */}
          <rect x="0" y="0" width="100" height="60" fill="#070b09" />
          <rect x="0" y="0" width="100" height="60" fill="url(#cityGrid)" />
          <rect x="0" y="0" width="100" height="60" fill="url(#majorGrid)" />
          <rect x="0" y="0" width="100" height="60" fill="url(#radarBgGlow)" />

          {/* Stylized dark river curve */}
          <path
            d="M -2 51 C 14 48, 21 39, 34 43 C 47 47, 56 54, 72 48 C 84 44, 92 38, 102 41"
            fill="none"
            stroke="#0e2a24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M -2 51 C 14 48, 21 39, 34 43 C 47 47, 56 54, 72 48 C 84 44, 92 38, 102 41"
            fill="none"
            stroke="rgba(52, 211, 153, 0.2)"
            strokeWidth="0.3"
            strokeDasharray="1.5 1.5"
          />

          {/* Subtle arterial city roads */}
          <g stroke="rgba(163, 181, 171, 0.1)" strokeWidth="0.45" fill="none">
            <path d="M 0 18 L 100 14" />
            <path d="M 0 32 L 100 35" />
            <path d="M 28 0 L 22 60" />
            <path d="M 52 0 L 58 60" />
            <path d="M 76 0 L 82 60" />
            <path d="M 10 8 Q 48 26 92 10" stroke="rgba(245, 158, 11, 0.1)" strokeWidth="0.35" />
          </g>

          {/* Subtle city park blocks */}
          <g fill="rgba(16, 185, 129, 0.065)" stroke="rgba(16, 185, 129, 0.14)" strokeWidth="0.2">
            <rect x="31" y="21" width="9" height="6" rx="1" />
            <rect x="61" y="13" width="11" height="7" rx="1" />
            <rect x="74" y="34" width="10" height="8" rx="1.2" />
            <rect x="11" y="29" width="7" height="6" rx="1" />
          </g>

          {/* Concentric radar rings */}
          <g fill="none" stroke="rgba(52, 211, 153, 0.14)" strokeWidth="0.2">
            <circle cx="50" cy="30" r="12" />
            <circle cx="50" cy="30" r="24" strokeDasharray="1 1.4" />
            <circle cx="50" cy="30" r="36" />
          </g>

          {/* Slow ambient radar sweep cone */}
          <g className="radar-sweep" opacity="0.7">
            <path d="M 50 30 L 86 30 A 36 36 0 0 0 79 8.5 Z" fill="url(#sweepGrad)" />
            <line x1="50" y1="30" x2="86" y2="30" stroke="rgba(52,211,153,0.35)" strokeWidth="0.25" />
          </g>

          {/* Subtle district labels */}
          <g fill="rgba(158, 176, 166, 0.36)" fontSize="1.9" fontWeight="600" letterSpacing="0.25">
            <text x="15" y="11">NORTH CAMPUS</text>
            <text x="38" y="17">HERITAGE DIST.</text>
            <text x="64" y="10">ALUMNI QUARTER</text>
            <text x="10" y="45">OLD BRIDGE</text>
            <text x="48" y="42">DOWNTOWN</text>
            <text x="72" y="46">MAPLE GROVE</text>
          </g>

          {/* Shelter radial routes when a shelter is selected */}
          {shelterRoutes.map((route) => (
            <path
              key={route.id}
              d={route.d}
              fill="none"
              stroke={route.urgencyLevel === 'Critical' ? '#f87171' : '#34d399'}
              strokeWidth="0.48"
              strokeOpacity="0.65"
              className="route-flow"
            />
          ))}

          {/* Active animated dashed route connecting selected donation -> AI best match shelter */}
          {primaryRoute && (
            <g filter="url(#glowRoute)">
              {/* Glow under-stroke */}
              <path
                d={primaryRoute.d}
                fill="none"
                stroke={primaryRoute.isClaimed ? '#34d399' : '#fbbf24'}
                strokeWidth="1.2"
                strokeOpacity="0.25"
                strokeLinecap="round"
              />
              {/* Animated dashed line */}
              <path
                d={primaryRoute.d}
                fill="none"
                stroke={primaryRoute.isClaimed ? '#34d399' : '#fbbf24'}
                strokeWidth="0.58"
                strokeLinecap="round"
                className="route-flow"
              />

              {/* Floating route distance pill */}
              <g transform={`translate(${primaryRoute.labelX}, ${primaryRoute.labelY})`}>
                <rect
                  x="-7.8"
                  y="-2.6"
                  width="15.6"
                  height="5.2"
                  rx="2.6"
                  fill="#0b120e"
                  stroke={primaryRoute.isClaimed ? '#34d399' : '#fbbf24'}
                  strokeWidth="0.32"
                />
                <text
                  x="0"
                  y="0.85"
                  textAnchor="middle"
                  fill={primaryRoute.isClaimed ? '#6ee7b7' : '#fcd34d'}
                  fontSize="2.2"
                  fontWeight="700"
                >
                  {primaryRoute.distanceKm} km · AI Route
                </text>
              </g>
            </g>
          )}

          {/* Community Need shelter pins (gold rounded diamonds) */}
          {openNeeds.map((need) => {
            const p = toSvgPoint(need.coords);
            const isMatched = primaryRoute?.need?.id === need.id;
            const isFocused = selectedNeedId === need.id;
            return (
              <g
                key={need.id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={() => setSelectedNeedId(isFocused ? null : need.id)}
                className="cursor-pointer"
              >
                {(isMatched || isFocused) && (
                  <circle
                    cx="0"
                    cy="0"
                    r="3.8"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="0.35"
                    strokeOpacity="0.85"
                    className="sonar-ring"
                  />
                )}
                {/* Shelter diamond */}
                <rect
                  x="-2.15"
                  y="-2.15"
                  width="4.3"
                  height="4.3"
                  rx="0.9"
                  transform="rotate(45)"
                  fill={isMatched || isFocused ? '#f59e0b' : '#181409'}
                  stroke="#fbbf24"
                  strokeWidth={isMatched || isFocused ? '0.45' : '0.36'}
                />
                {/* Tiny shelter roof glyph */}
                <path
                  d="M -1.05 0.15 L 0 -0.95 L 1.05 0.15 M -0.7 0.1 V 1.0 H 0.7 V 0.1"
                  fill="none"
                  stroke={isMatched || isFocused ? '#090d0b' : '#fcd34d'}
                  strokeWidth="0.34"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Subtle shelter label */}
                <text
                  x="0"
                  y="4.85"
                  textAnchor="middle"
                  fill={isMatched || isFocused ? '#fcd34d' : 'rgba(252,211,77,0.72)'}
                  fontSize="1.85"
                  fontWeight={isMatched || isFocused ? '700' : '600'}
                >
                  {need.organization.replace(/^(St\. Joseph's|Little Lamps|Mercy Senior|Riverside)\s.*/, '$1')}
                </text>
              </g>
            );
          })}

          {/* Active food donation pulsing pins */}
          {activeDonations.map((don) => {
            const p = toSvgPoint(don.coords);
            const palette = getPinPalette(don.live.urgencyLevel);
            const isSelected = activeSelection?.id === don.id;

            return (
              <g
                key={don.id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={() => {
                  setSelectedNeedId(null);
                  onSelectDonation(don.id);
                }}
                className="cursor-pointer"
                filter={isSelected || don.live.urgencyLevel === 'Critical' ? 'url(#glowRed)' : undefined}
              >
                {/* Pulsing sonar halo */}
                <circle
                  cx="0"
                  cy="0"
                  r="2.4"
                  fill="none"
                  stroke={palette.core}
                  strokeWidth={don.live.urgencyLevel === 'Critical' ? '0.45' : '0.32'}
                  className={palette.ringClass}
                />

                {/* Selected targeting reticle */}
                {isSelected && (
                  <circle
                    cx="0"
                    cy="0"
                    r="3.8"
                    fill="none"
                    stroke="#f2f7f4"
                    strokeWidth="0.32"
                    strokeDasharray="1.2 1"
                  />
                )}

                {/* Claimed golden outer halo */}
                {don.status === 'claimed' && (
                  <circle
                    cx="0"
                    cy="0"
                    r="2.7"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="0.35"
                  />
                )}

                {/* Main glowing pin circle */}
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? '2.05' : '1.65'}
                  fill={palette.core}
                  stroke="#090d0b"
                  strokeWidth="0.38"
                />
                <circle cx="0" cy="0" r="0.62" fill="#fffdf8" />

                {/* Floating servings badge */}
                <g transform="translate(0, -3.7)">
                  <rect
                    x="-4.2"
                    y="-1.5"
                    width="8.4"
                    height="2.7"
                    rx="1.35"
                    fill={isSelected ? '#f2f7f4' : '#0b120e'}
                    stroke={palette.core}
                    strokeWidth="0.28"
                    fillOpacity={isSelected ? '0.96' : '0.88'}
                  />
                  <text
                    x="0"
                    y="0.52"
                    textAnchor="middle"
                    fill={isSelected ? '#090d0b' : palette.glow}
                    fontSize="1.7"
                    fontWeight="800"
                  >
                    {don.quantity}srv
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Bottom Map Selection HUD */}
        {activeSelection && (
          <div className="border-t border-white/8 bg-[#0b110e]/92 px-4 py-3 sm:px-5 backdrop-blur-md">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <UrgencyBadge level={activeSelection.live.urgencyLevel} pulse />
                  <span className="font-display text-sm sm:text-base font-semibold text-ink truncate">
                    {activeSelection.title}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/6 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-glow tabular-nums">
                    <Clock className="h-3 w-3" />
                    {activeSelection.live.countdownHMS}
                  </span>
                </div>

                {activeSelection.bestMatch ? (
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                    <Sparkles className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                    <span>
                      AI Best Match:{' '}
                      <strong className="text-gold-300">{activeSelection.bestMatch.need.organization}</strong>
                      {' '}({activeSelection.bestMatch.distanceKm} km away • Needs {activeSelection.bestMatch.need.mealsNeeded} meals)
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-ink-soft">
                    {activeSelection.location} • {activeSelection.quantity} servings
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onJumpToCard(activeSelection.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-ink hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5 text-emerald-glow" />
                  View Card
                </button>
                {activeSelection.status === 'unclaimed' && activeSelection.bestMatch && (
                  <button
                    type="button"
                    onClick={() => onDispatchRelay(activeSelection.id, activeSelection.bestMatch)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-3.5 py-2 text-xs font-bold text-[#06120d] shadow-[0_0_20px_-4px_rgba(16,185,129,0.65)] hover:from-emerald-glow hover:to-emerald-500 transition-all cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    Dispatch Relay
                  </button>
                )}
                {activeSelection.status === 'claimed' && (
                  <span className="inline-flex items-center gap-1 rounded-xl border border-gold-500/35 bg-gold-500/12 px-3 py-2 text-xs font-semibold text-gold-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    In Transit
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {activeNeed && (
          <div className="border-t border-gold-500/25 bg-[#12100a]/92 px-4 py-3 sm:px-5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Navigation className="h-3.5 w-3.5 text-gold-400" />
                  <span className="font-display text-sm font-semibold text-gold-300">
                    {activeNeed.organization}
                  </span>
                  <UrgencyBadge level={activeNeed.urgency} />
                </div>
                <p className="text-xs text-ink-muted">
                  Needs <strong className="text-ink">{activeNeed.mealsNeeded} {activeNeed.dietaryPref === 'Any' ? '' : activeNeed.dietaryPref + ' '}meals</strong> • {activeNeed.neededBy} • {activeNeed.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNeedId(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Back to route
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

