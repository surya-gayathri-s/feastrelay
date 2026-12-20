import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, X, Sparkles, Zap } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import DonateView from './components/DonateView';
import RelayView from './components/RelayView';
import NeedsView from './components/NeedsView';
import {
  HISTORICAL_MEALS_SAVED,
  loadDonations,
  saveDonations,
  loadNeeds,
  saveNeeds,
  resetDemoData
} from './lib/storage';
import { computeImpactMetrics, getLiveDonationMetrics } from './lib/aiAnalyzer';

export default function App() {
  const [activeTab, setActiveTab] = useState('relay');
  const [relayFilter, setRelayFilter] = useState('all');
  const [donations, setDonations] = useState(() => loadDonations());
  const [needs, setNeeds] = useState(() => loadNeeds());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [highlightedId, setHighlightedId] = useState(null);
  const [celebratingId, setCelebratingId] = useState(null);
  const [toast, setToast] = useState(null);

  // Sync state to localStorage
  useEffect(() => {
    saveDonations(donations);
  }, [donations]);

  useEffect(() => {
    saveNeeds(needs);
  }, [needs]);

  // 1-second live ticking timer for all countdown displays
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4600);
    return () => clearTimeout(t);
  }, [toast]);

  // Clear highlight ring
  useEffect(() => {
    if (!highlightedId) return;
    const t = setTimeout(() => setHighlightedId(null), 3200);
    return () => clearTimeout(t);
  }, [highlightedId]);

  // Clear celebratory burst animation
  useEffect(() => {
    if (!celebratingId) return;
    const t = setTimeout(() => setCelebratingId(null), 1100);
    return () => clearTimeout(t);
  }, [celebratingId]);

  const stats = useMemo(() => {
    const deliveredMeals = donations
      .filter((d) => d.status === 'delivered')
      .reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);

    const mealsSaved = HISTORICAL_MEALS_SAVED + deliveredMeals;
    const { co2PreventedKg, waterSavedL } = computeImpactMetrics(mealsSaved);

    const activeDonations = donations.filter((d) => d.status !== 'delivered').length;

    const urgentPickups = donations.filter((d) => {
      if (d.status !== 'unclaimed') return false;
      const live = getLiveDonationMetrics(d, nowMs);
      return live.urgencyLevel === 'Critical' || live.urgencyLevel === 'High';
    }).length;

    const openNeedsCount = needs.filter((n) => n.status === 'open').length;

    return {
      mealsSaved,
      co2PreventedKg,
      waterSavedL,
      activeDonations,
      urgentPickups,
      openNeedsCount
    };
  }, [donations, needs, nowMs]);

  function showToast(message, tone = 'success') {
    setToast({ message, tone, id: Date.now() });
  }

  function handlePostDonation(newDonation) {
    setDonations((prev) => [newDonation, ...prev]);
    setRelayFilter('all');
    setActiveTab('relay');
    setHighlightedId(newDonation.id);
    setCelebratingId(newDonation.id);
    setNowMs(Date.now());
    showToast(`Posted "${newDonation.title}" (${newDonation.quantity} servings) to the Live Rescue Map.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDispatchRelay(id, bestMatch) {
    const target = donations.find((d) => d.id === id);
    const shelterName = bestMatch?.need?.organization || 'nearest shelter';
    setDonations((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: 'claimed',
              claimedBy: `Relay → ${shelterName}`,
              dispatchedTo: bestMatch?.need?.id || null,
              claimedAt: Date.now()
            }
          : d
      )
    );
    setCelebratingId(id);
    setHighlightedId(id);
    if (target) {
      showToast(
        `Relay dispatched! "${target.title}" routed to ${shelterName} (${bestMatch?.distanceKm ?? '—'} km).`,
        'dispatch'
      );
    }
  }

  function handleClaimDonation(id) {
    const target = donations.find((d) => d.id === id);
    setDonations((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: 'claimed',
              claimedBy: 'You (Volunteer)',
              claimedAt: Date.now()
            }
          : d
      )
    );
    if (target) {
      showToast(`Pickup claimed for "${target.title}". Head to ${target.location}!`);
    }
  }

  function handleReleaseDonation(id) {
    const target = donations.find((d) => d.id === id);
    setDonations((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: 'unclaimed', claimedBy: null, dispatchedTo: null, claimedAt: null }
          : d
      )
    );
    if (target) {
      showToast(`Released pickup for "${target.title}" back to the board.`, 'neutral');
    }
  }

  function handleDeliverDonation(id) {
    const target = donations.find((d) => d.id === id);
    setDonations((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: 'delivered', deliveredAt: Date.now() } : d
      )
    );
    setCelebratingId(id);
    if (target) {
      const co2 = Math.round(target.quantity * 2.5);
      showToast(
        `Delivered! +${target.quantity} meals saved & +${co2} kg CO₂ prevented.`,
        'dispatch'
      );
    }
  }

  function handleAddNeed(newNeed) {
    setNeeds((prev) => [newNeed, ...prev]);
    showToast(`Added ${newNeed.organization} (${newNeed.mealsNeeded} meals) to Live Rescue Map.`);
  }

  function handleToggleNeedFulfilled(id) {
    const target = needs.find((n) => n.id === id);
    setNeeds((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: n.status === 'fulfilled' ? 'open' : 'fulfilled' }
          : n
      )
    );
    if (target) {
      showToast(
        target.status === 'fulfilled'
          ? `Reopened request for ${target.organization}.`
          : `Marked ${target.organization}'s request as fulfilled!`
      );
    }
  }

  function handleJumpToRelay(filterId) {
    setRelayFilter(filterId);
    setActiveTab('relay');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleResetDemo() {
    const fresh = resetDemoData();
    setDonations(fresh.donations);
    setNeeds(fresh.needs);
    setRelayFilter('all');
    setNowMs(Date.now());
    showToast('Demo data reset to the 4 festive donations & 4 community needs.', 'neutral');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090d0b] text-ink">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        urgentCount={stats.urgentPickups}
        openNeedsCount={stats.openNeedsCount}
      />

      <HeroBanner
        stats={stats}
        activeTab={activeTab}
        onQuickNavigate={(tab) => setActiveTab(tab)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'donate' && (
          <DonateView
            onPostDonation={handlePostDonation}
            openNeeds={needs.filter((n) => n.status === 'open')}
          />
        )}

        {activeTab === 'relay' && (
          <RelayView
            donations={donations}
            needs={needs}
            nowMs={nowMs}
            activeFilter={relayFilter}
            onFilterChange={setRelayFilter}
            highlightedId={highlightedId}
            celebratingId={celebratingId}
            onHighlightCard={setHighlightedId}
            onClaim={handleClaimDonation}
            onDispatch={handleDispatchRelay}
            onDeliver={handleDeliverDonation}
            onRelease={handleReleaseDonation}
            onOpenDonate={() => setActiveTab('donate')}
          />
        )}

        {activeTab === 'needs' && (
          <NeedsView
            needs={needs}
            onAddNeed={handleAddNeed}
            onToggleFulfilled={handleToggleNeedFulfilled}
            onJumpToRelay={handleJumpToRelay}
          />
        )}
      </main>

      {/* Dark footer */}
      <footer className="border-t border-white/8 bg-[#0b100d]/90 mt-8">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-ink-soft">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            <span>
              <strong className="font-display text-sm text-ink">FeastRelay</strong>
              {' '}· Zero-backend festive food rescue · Impact factors: ~2.5 kg CO₂e &amp; ~1,000 L water / meal.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-white/12 bg-[#111815] px-3 py-1.5 font-semibold text-ink-muted hover:border-emerald-500/45 hover:text-emerald-glow transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Demo Data
          </button>
        </div>
      </footer>

      {/* Celebratory glowing toast notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 animate-enter sm:max-w-md"
        >
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium backdrop-blur-xl ${
              toast.tone === 'dispatch'
                ? 'border-gold-400/55 bg-gradient-to-r from-[#121e18]/95 to-[#1f180b]/95 text-ink shadow-[0_0_32px_-6px_rgba(245,158,11,0.55)]'
                : toast.tone === 'neutral'
                ? 'border-white/15 bg-[#131b17]/95 text-ink-muted shadow-2xl'
                : 'border-emerald-500/45 bg-[#0f1d16]/95 text-ink shadow-[0_0_28px_-6px_rgba(16,185,129,0.45)]'
            }`}
          >
            {toast.tone === 'dispatch' ? (
              <Zap className="h-4 w-4 text-gold-400 fill-gold-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2
                className={`h-4 w-4 shrink-0 mt-0.5 ${
                  toast.tone === 'neutral' ? 'text-ink-muted' : 'text-emerald-glow'
                }`}
              />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-65 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
