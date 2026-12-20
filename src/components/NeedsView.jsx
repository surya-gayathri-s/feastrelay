import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  X,
  MapPin,
  Users,
  Clock,
  Phone,
  CheckCircle2,
  ArrowRight,
  Building,
  HeartHandshake
} from 'lucide-react';
import { deriveCoordsFromLocation } from '../lib/aiAnalyzer';
import { UrgencyBadge, DietaryBadge } from './Badges';

const GROUP_TYPES = ['Shelter', 'Community Kitchen', 'Volunteer Group', 'Care Home'];
const DIET_PREFS = ['Any', 'Veg', 'Non-Veg'];
const URGENCY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];
const URGENCY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

const MODAL_INPUT =
  'w-full rounded-xl border border-white/12 bg-[#0c120f] px-3 py-2 text-sm text-ink placeholder:text-ink-soft/75 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/25';

function NeedModal({ open, onClose, onSave }) {
  const [organization, setOrganization] = useState('');
  const [groupType, setGroupType] = useState('Shelter');
  const [mealsNeeded, setMealsNeeded] = useState('40');
  const [dietaryPref, setDietaryPref] = useState('Any');
  const [urgency, setUrgency] = useState('High');
  const [neededBy, setNeededBy] = useState('Tonight, 8:00 PM');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!organization.trim()) nextErrors.organization = 'Organization name is required.';
    const count = parseInt(mealsNeeded, 10);
    if (!count || count < 1) nextErrors.mealsNeeded = 'Enter a valid meal count.';
    if (!location.trim()) nextErrors.location = 'Location or neighborhood is required.';
    if (!neededBy.trim()) nextErrors.neededBy = 'Please indicate when meals are needed.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const id = `need-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const dietText = dietaryPref === 'Any' ? 'meals' : `${dietaryPref.toLowerCase()} meals`;
    const newNeed = {
      id,
      organization: organization.trim(),
      groupType,
      summary: `${organization.trim()} needs ${count} ${dietText} for ${neededBy.trim().toLowerCase()}`,
      mealsNeeded: count,
      dietaryPref,
      urgency,
      neededBy: neededBy.trim(),
      location: location.trim(),
      coords: deriveCoordsFromLocation(location.trim(), id),
      contact: contact.trim() || 'Coordinator via relay desk',
      notes: notes.trim() || 'Ready to receive packaged meals on arrival.',
      status: 'open',
      createdAt: Date.now()
    };

    onSave(newNeed);
    setOrganization('');
    setMealsNeeded('40');
    setLocation('');
    setContact('');
    setNotes('');
    setErrors({});
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="need-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-enter glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-gold-500/30">
        <div className="sticky top-0 flex items-center justify-between border-b border-white/10 bg-[#0d1511] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <HeartHandshake className="h-5 w-5 text-gold-400" />
            <h3 id="need-modal-title" className="font-display text-lg font-semibold text-ink">
              Post a Community Need
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="need-org" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Organization Name <span className="text-crimson-400">*</span>
              </label>
              <input
                id="need-org"
                type="text"
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  if (errors.organization) setErrors((p) => ({ ...p, organization: '' }));
                }}
                placeholder="e.g., Hope House Shelter"
                className={MODAL_INPUT}
              />
              {errors.organization && <p className="mt-1 text-xs text-crimson-300">{errors.organization}</p>}
            </div>

            <div>
              <label htmlFor="need-type" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Group Type
              </label>
              <select
                id="need-type"
                value={groupType}
                onChange={(e) => setGroupType(e.target.value)}
                className={MODAL_INPUT}
              >
                {GROUP_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-[#111815]">{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label htmlFor="need-meals" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Meals Needed <span className="text-crimson-400">*</span>
              </label>
              <input
                id="need-meals"
                type="number"
                min="1"
                max="1000"
                value={mealsNeeded}
                onChange={(e) => {
                  setMealsNeeded(e.target.value);
                  if (errors.mealsNeeded) setErrors((p) => ({ ...p, mealsNeeded: '' }));
                }}
                className={`${MODAL_INPUT} tabular-nums`}
              />
              {errors.mealsNeeded && <p className="mt-1 text-xs text-crimson-300">{errors.mealsNeeded}</p>}
            </div>

            <div>
              <label htmlFor="need-diet" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Dietary Pref.
              </label>
              <select
                id="need-diet"
                value={dietaryPref}
                onChange={(e) => setDietaryPref(e.target.value)}
                className={MODAL_INPUT}
              >
                {DIET_PREFS.map((d) => (
                  <option key={d} value={d} className="bg-[#111815]">{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="need-urgency" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Urgency
              </label>
              <select
                id="need-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className={MODAL_INPUT}
              >
                {URGENCY_LEVELS.map((u) => (
                  <option key={u} value={u} className="bg-[#111815]">{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="need-when" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Needed By <span className="text-crimson-400">*</span>
              </label>
              <input
                id="need-when"
                type="text"
                value={neededBy}
                onChange={(e) => {
                  setNeededBy(e.target.value);
                  if (errors.neededBy) setErrors((p) => ({ ...p, neededBy: '' }));
                }}
                placeholder="e.g., Tonight, 8:30 PM"
                className={MODAL_INPUT}
              />
              {errors.neededBy && <p className="mt-1 text-xs text-crimson-300">{errors.neededBy}</p>}
            </div>

            <div>
              <label htmlFor="need-location" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Location / Area <span className="text-crimson-400">*</span>
              </label>
              <input
                id="need-location"
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (errors.location) setErrors((p) => ({ ...p, location: '' }));
                }}
                placeholder="e.g., Old Bridge Market"
                className={MODAL_INPUT}
              />
              {errors.location && <p className="mt-1 text-xs text-crimson-300">{errors.location}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="need-contact" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
              Coordinator &amp; Contact <span className="text-ink-soft font-normal normal-case">(optional)</span>
            </label>
            <input
              id="need-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g., Anita Rao · +91 98470 00112"
              className={MODAL_INPUT}
            />
          </div>

          <div>
            <label htmlFor="need-notes" className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
              Additional Notes <span className="text-ink-soft font-normal normal-case">(optional)</span>
            </label>
            <textarea
              id="need-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Mild spice preferred for children, drop off at side courtyard."
              className={MODAL_INPUT}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/12 bg-white/5 px-4 py-2 text-sm font-semibold text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2 text-sm font-bold text-[#06120d] shadow-[0_0_20px_-6px_rgba(16,185,129,0.65)] hover:from-emerald-glow hover:to-emerald-500 transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Post Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NeedsView({ needs, onAddNeed, onToggleFulfilled, onJumpToRelay }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const sorted = useMemo(() => {
    return [...needs]
      .filter((n) => (statusFilter === 'all' ? true : n.status === statusFilter))
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
        return (URGENCY_RANK[b.urgency] || 0) - (URGENCY_RANK[a.urgency] || 0);
      });
  }, [needs, statusFilter]);

  const openTotalMeals = useMemo(
    () => needs.filter((n) => n.status === 'open').reduce((sum, n) => sum + n.mealsNeeded, 0),
    [needs]
  );

  return (
    <div className="animate-enter space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-[1.75rem]">
            Community Needs
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Live meal requests plotted on the Rescue Radar for AI matching.
            <span className="ml-2 inline-flex items-center rounded-full border border-gold-500/35 bg-gold-500/12 px-2.5 py-0.5 text-xs font-semibold text-gold-300 tabular-nums">
              {openTotalMeals} meals requested
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2.5 text-sm font-bold text-[#090d0b] shadow-[0_0_24px_-6px_rgba(245,158,11,0.6)] hover:from-gold-300 hover:to-gold-400 transition-all cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          Post Community Need
        </button>
      </div>

      {/* Status filter pills */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'All Requests', count: needs.length },
          { id: 'open', label: 'Open', count: needs.filter((n) => n.status === 'open').length },
          { id: 'fulfilled', label: 'Fulfilled', count: needs.filter((n) => n.status === 'fulfilled').length }
        ].map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-glow shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]'
                  : 'border-white/10 bg-[#111815] text-ink-muted hover:border-white/25 hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                  active ? 'bg-white/15 text-ink' : 'bg-white/6 text-ink-muted'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Needs cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {sorted.map((need) => {
          const isFulfilled = need.status === 'fulfilled';
          return (
            <article
              key={need.id}
              className={`flex flex-col justify-between rounded-2xl glass-card glass-card-hover p-5 ${
                isFulfilled ? 'opacity-72 border-emerald-500/20' : ''
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isFulfilled ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-glow">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Fulfilled
                      </span>
                    ) : (
                      <UrgencyBadge level={need.urgency} pulse={need.urgency === 'Critical'} />
                    )}
                    {need.dietaryPref === 'Any' ? (
                      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                        Any Diet
                      </span>
                    ) : (
                      <DietaryBadge tag={need.dietaryPref} />
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/8 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                    <Building className="h-3 w-3 text-gold-400" />
                    {need.groupType}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display text-xl font-semibold text-ink leading-snug">
                  {need.summary}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {need.notes}
                </p>

                <div className="mt-4 grid gap-2 text-xs text-ink-muted">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-glow">
                      <Users className="h-3.5 w-3.5" />
                      {need.mealsNeeded} meals needed
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-gold-400" />
                      {need.neededBy}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-gold-400" />
                      {need.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-emerald-glow" />
                      {need.contact}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3.5">
                {!isFulfilled && (
                  <button
                    type="button"
                    onClick={() => onJumpToRelay(need.dietaryPref === 'Veg' ? 'veg' : 'unclaimed')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold-500/35 bg-gold-500/12 px-3.5 py-2 text-xs font-bold text-gold-300 hover:bg-gold-500 hover:text-[#090d0b] transition-colors cursor-pointer"
                  >
                    Find Matching Surplus
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleFulfilled(need.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isFulfilled
                      ? 'flex-1 border border-white/12 bg-white/5 text-ink-muted hover:text-ink'
                      : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-glow hover:bg-emerald-500/20'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isFulfilled ? 'Reopen Request' : 'Mark Fulfilled'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <NeedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={onAddNeed}
      />
    </div>
  );
}
