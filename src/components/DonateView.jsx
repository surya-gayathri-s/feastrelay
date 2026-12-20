import { useMemo, useState } from 'react';
import {
  Sparkles,
  Clock,
  MapPin,
  Users,
  ShieldAlert,
  CheckCircle2,
  Wand2,
  ArrowRight,
  Info
} from 'lucide-react';
import {
  analyzeFoodDonation,
  deriveCoordsFromLocation,
  findBestMatch
} from '../lib/aiAnalyzer';
import {
  UrgencyBadge,
  DietaryBadge,
  AllergenPill,
  getUrgencyMeta
} from './Badges';

const DONOR_TYPES = ['College', 'Hostel', 'Restaurant', 'Household'];

const TIME_PRESETS = [
  { label: 'Just now', value: 0.25 },
  { label: '1 hr ago', value: 1 },
  { label: '2 hrs ago', value: 2 },
  { label: '3 hrs ago', value: 3 },
  { label: '4 hrs ago', value: 4 }
];

const QUICK_SAMPLES = [
  {
    label: 'Chicken Biriyani',
    donorName: "Cedar Block Men's Hostel",
    donorType: 'Hostel',
    description: '50 chicken biriyani packs with raita, cooked 1 hr ago',
    quantity: '50',
    location: 'University Road, North Gate',
    hoursAgo: 1
  },
  {
    label: 'Festive Turkey Dinner',
    donorName: 'Willow Oak Banquet Hall',
    donorType: 'Restaurant',
    description: '35 Christmas dinner plates with roast turkey, creamy mashed potatoes, garlic rolls, cooked 3 hrs ago',
    quantity: '35',
    location: 'MG Road, Heritage District',
    hoursAgo: 3
  },
  {
    label: 'Veg Kerala Sadya',
    donorName: 'Greenfield Alumni Hall',
    donorType: 'College',
    description: '60 vegetarian Kerala sadya trays with rice, sambar, avial, and payasam, cooked 1 hr ago',
    quantity: '60',
    location: 'College Avenue, Main Hall',
    hoursAgo: 1
  },
  {
    label: 'Plum Cakes & Tarts',
    donorName: 'Fern Cottage Kitchen',
    donorType: 'Household',
    description: '24 homemade Christmas plum cakes and walnut brownies, baked 2 hrs ago',
    quantity: '24',
    location: 'Maple Grove, Lane 2',
    hoursAgo: 2
  }
];

const INPUT_BASE =
  'w-full rounded-xl border bg-[#0c120f] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/75 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 transition-colors';

export default function DonateView({ onPostDonation, openNeeds }) {
  const [donorName, setDonorName] = useState('');
  const [donorType, setDonorType] = useState('Hostel');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [hoursAgo, setHoursAgo] = useState(1);
  const [notes, setNotes] = useState('');
  const [timeTouched, setTimeTouched] = useState(false);
  const [errors, setErrors] = useState({});

  const analysis = useMemo(
    () => analyzeFoodDonation(description, hoursAgo),
    [description, hoursAgo]
  );

  // Live AI Smart Match preview against open community needs
  const bestMatch = useMemo(() => {
    if (!analysis.ready || !openNeeds?.length) return null;
    const qty = Number(quantity) || analysis.detectedQuantity || 30;
    const coords = deriveCoordsFromLocation(location || 'MG Road', description.slice(0, 16));
    return findBestMatch(
      {
        id: 'preview-temp',
        quantity: qty,
        dietaryTag: analysis.dietaryTag,
        location: location || 'MG Road',
        coords
      },
      openNeeds
    );
  }, [analysis, openNeeds, quantity, location, description]);

  function handleDescriptionChange(val) {
    setDescription(val);
    if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));

    const next = analyzeFoodDonation(val, hoursAgo);
    if (next.detectedTimeHint && !timeTouched) {
      setHoursAgo(next.detectedTimeHint.hours);
    }
  }

  function applySample(sample) {
    setDonorName(sample.donorName);
    setDonorType(sample.donorType);
    setDescription(sample.description);
    setQuantity(sample.quantity);
    setLocation(sample.location);
    setHoursAgo(sample.hoursAgo);
    setTimeTouched(false);
    setErrors({});
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!donorName.trim()) nextErrors.donorName = 'Please enter a donor or organization name.';
    if (!description.trim() || description.trim().length < 5) {
      nextErrors.description = 'Describe the food items so volunteers know what to expect.';
    }
    const parsedQty = parseInt(quantity, 10);
    if (!parsedQty || parsedQty < 1) {
      nextErrors.quantity = 'Enter estimated servings (at least 1).';
    }
    if (!location.trim()) nextErrors.location = 'Please add a pickup area or landmark.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const now = Date.now();
    const id = `don-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const finalHours = Number(hoursAgo) >= 0 ? Number(hoursAgo) : 1;
    const finalAnalysis = analyzeFoodDonation(description, finalHours, now);

    const donation = {
      id,
      title: finalAnalysis.suggestedTitle,
      description: description.trim(),
      donorName: donorName.trim(),
      donorType,
      quantity: parsedQty,
      location: location.trim(),
      coords: deriveCoordsFromLocation(location.trim(), id),
      notes: notes.trim(),
      dietaryTag: finalAnalysis.dietaryTag,
      allergens: finalAnalysis.allergens,
      category: finalAnalysis.category,
      shelfLifeHours: finalAnalysis.shelfLifeHours,
      preparedAt: now - finalHours * 3600 * 1000,
      createdAt: now,
      status: 'unclaimed',
      claimedBy: null,
      claimedAt: null,
      deliveredAt: null
    };

    onPostDonation(donation);

    setDonorName('');
    setDescription('');
    setQuantity('');
    setLocation('');
    setNotes('');
    setHoursAgo(1);
    setTimeTouched(false);
    setErrors({});
  }

  const urgencyMeta = getUrgencyMeta(analysis.urgencyLevel);

  return (
    <div className="animate-enter space-y-6">
      {/* Intro row + quick sample pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-[1.75rem]">
            Post Surplus Food
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Describe extra festive dishes below—AI automatically tags dietary info, allergens,
            safe shelf-life, and the closest matching shelter.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-ink-soft mr-1">
            <Wand2 className="h-3 w-3 text-gold-400" />
            Try:
          </span>
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => applySample(sample)}
              className="rounded-full border border-white/10 bg-[#111815] px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-gold-400/50 hover:text-gold-300 hover:bg-gold-500/10 transition-colors cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Form column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-6 space-y-5"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="donorName" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1.5">
                Donor Name <span className="text-crimson-400">*</span>
              </label>
              <input
                id="donorName"
                type="text"
                value={donorName}
                onChange={(e) => {
                  setDonorName(e.target.value);
                  if (errors.donorName) setErrors((prev) => ({ ...prev, donorName: '' }));
                }}
                placeholder="e.g., St. Mary's Hostel Kitchen"
                className={`${INPUT_BASE} ${
                  errors.donorName ? 'border-crimson-500' : 'border-white/12 focus:border-emerald-500/60'
                }`}
              />
              {errors.donorName && (
                <p className="mt-1 text-xs font-medium text-crimson-300">{errors.donorName}</p>
              )}
            </div>

            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1.5">
                Donor Type
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {DONOR_TYPES.map((type) => {
                  const selected = donorType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDonorType(type)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        selected
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-glow shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]'
                          : 'border-white/10 bg-[#0c120f] text-ink-muted hover:border-white/25 hover:text-ink'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Food Description */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="description" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Food Description <span className="text-crimson-400">*</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-300">
                <Sparkles className="h-3 w-3" />
                Live AI analysis
              </span>
            </div>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder='e.g., "50 chicken biriyani packs, cooked 1 hr ago" or "30 trays veg sadya with payasam"'
              className={`${INPUT_BASE} leading-relaxed ${
                errors.description ? 'border-crimson-500' : 'border-white/12 focus:border-emerald-500/60'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-crimson-300">{errors.description}</p>
            )}

            {(analysis.detectedQuantity && String(analysis.detectedQuantity) !== quantity) ||
            (analysis.detectedTimeHint && Math.abs(analysis.detectedTimeHint.hours - hoursAgo) > 0.05) ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {analysis.detectedQuantity && String(analysis.detectedQuantity) !== quantity && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuantity(String(analysis.detectedQuantity));
                      if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: '' }));
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-gold-500/35 bg-gold-500/12 px-2.5 py-1 text-[11px] font-semibold text-gold-300 hover:bg-gold-500/20 transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" />
                    Use detected quantity: {analysis.detectedQuantity} servings
                  </button>
                )}
                {analysis.detectedTimeHint &&
                  Math.abs(analysis.detectedTimeHint.hours - hoursAgo) > 0.05 && (
                    <button
                      type="button"
                      onClick={() => {
                        setHoursAgo(analysis.detectedTimeHint.hours);
                        setTimeTouched(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-glow hover:bg-emerald-500/20 transition-colors cursor-pointer"
                    >
                      <Clock className="h-3 w-3" />
                      Sync time: {analysis.detectedTimeHint.label}
                    </button>
                  )}
              </div>
            ) : null}
          </div>

          {/* Quantity & Location */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="quantity" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1.5">
                Quantity (Est. Servings) <span className="text-crimson-400">*</span>
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  max="2000"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: '' }));
                  }}
                  placeholder="e.g., 50"
                  className={`${INPUT_BASE} pl-9 tabular-nums ${
                    errors.quantity ? 'border-crimson-500' : 'border-white/12 focus:border-emerald-500/60'
                  }`}
                />
              </div>
              {errors.quantity && (
                <p className="mt-1 text-xs font-medium text-crimson-300">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="location" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1.5">
                Location / Area <span className="text-crimson-400">*</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                  }}
                  placeholder="e.g., MG Road, Heritage District"
                  className={`${INPUT_BASE} pl-9 ${
                    errors.location ? 'border-crimson-500' : 'border-white/12 focus:border-emerald-500/60'
                  }`}
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-xs font-medium text-crimson-300">{errors.location}</p>
              )}
            </div>
          </div>

          {/* Prepared Time / Hours Ago */}
          <div className="rounded-xl border border-white/10 bg-[#0c120f]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label htmlFor="hoursAgo" className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Prepared Time / Hours Ago
              </label>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-bold tabular-nums text-emerald-glow">
                {hoursAgo <= 0.25
                  ? 'Just prepared (~15 min)'
                  : `${hoursAgo} ${hoursAgo === 1 ? 'hour' : 'hours'} ago`}
              </span>
            </div>

            <input
              id="hoursAgo"
              type="range"
              min="0.25"
              max="8"
              step="0.25"
              value={hoursAgo}
              onChange={(e) => {
                setHoursAgo(parseFloat(e.target.value));
                setTimeTouched(true);
              }}
              className="w-full cursor-pointer"
            />

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {TIME_PRESETS.map((preset) => {
                const active = Math.abs(hoursAgo - preset.value) < 0.05;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setHoursAgo(preset.value);
                      setTimeTouched(true);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-glow'
                        : 'border-white/10 bg-[#111815] text-ink-muted hover:text-ink'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional notes */}
          <div>
            <label htmlFor="notes" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted mb-1.5">
              Packaging / Pickup Notes <span className="text-ink-soft font-normal normal-case">(optional)</span>
            </label>
            <input
              id="notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Sealed foil boxes at main gate desk, keep flat during transit"
              className={`${INPUT_BASE} border-white/12 focus:border-emerald-500/60`}
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3.5 text-sm font-bold text-[#05120c] shadow-[0_0_26px_-6px_rgba(16,185,129,0.7)] hover:from-emerald-glow hover:to-emerald-500 active:scale-[0.995] transition-all cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Post Surplus Food to Live Relay Map
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Sticky Live AI Assessment Preview Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="glass-card overflow-hidden rounded-2xl border border-gold-500/30">
            <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-gradient-to-r from-[#0e1a15] to-[#17150e] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-500/35 bg-gold-500/15 text-gold-300 shadow-[0_0_16px_-4px_rgba(245,158,11,0.5)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-sans text-ink leading-none">
                    AI Assessment Preview
                  </h3>
                  <p className="text-[11px] text-ink-soft mt-0.5">
                    Real-time safety, urgency &amp; smart matching
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  analysis.ready
                    ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-glow'
                    : 'border border-white/10 bg-white/5 text-ink-soft'
                }`}
              >
                {analysis.ready ? 'Live' : 'Standby'}
              </span>
            </div>

            <div className="p-5 space-y-4">
              {!analysis.ready ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#0c120f]/70 px-4 py-8 text-center">
                  <Sparkles className="mx-auto h-7 w-7 text-gold-400/80" />
                  <p className="mt-2.5 text-sm font-semibold text-ink">
                    Awaiting food description
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted max-w-xs mx-auto">
                    Type something like &ldquo;50 chicken biriyani packs, cooked 1 hr ago&rdquo; or
                    tap a sample chip to preview live AI scoring &amp; shelter matching.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                        Detected Category
                      </p>
                      <p className="mt-0.5 font-display text-lg font-semibold text-ink leading-tight">
                        {analysis.category}
                      </p>
                    </div>
                    <UrgencyBadge level={analysis.urgencyLevel} pulse size="md" />
                  </div>

                  {/* Urgency score meter */}
                  <div className="rounded-xl border border-white/8 bg-[#0c120f] p-3.5">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-ink-muted">Urgency Score</span>
                      <span className="font-mono font-bold tabular-nums text-ink">
                        {analysis.urgencyScore} / 100
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${urgencyMeta.bar}`}
                        style={{ width: `${Math.max(8, analysis.urgencyScore)}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <Clock className="h-3.5 w-3.5 text-gold-400" />
                        {analysis.remainingLabel}
                      </span>
                      <span className="text-ink-soft">
                        Safe until <strong className="text-ink-muted">{analysis.safeUntilLabel}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Dietary Tag & Allergens */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/8 bg-[#0c120f] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft mb-2">
                        Dietary Tag
                      </p>
                      <DietaryBadge tag={analysis.dietaryTag} />
                    </div>

                    <div className="rounded-xl border border-white/8 bg-[#0c120f] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft mb-2">
                        Allergens Detected
                      </p>
                      {analysis.allergens.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.allergens.map((a) => (
                            <AllergenPill key={a} name={a} />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-emerald-glow">
                          None commonly flagged
                        </span>
                      )}
                    </div>
                  </div>

                  {/* AI Smart Match Preview */}
                  {bestMatch && (
                    <div className="ai-match-badge rounded-xl p-3.5">
                      <p className="flex items-start gap-2 text-xs leading-snug text-gold-300">
                        <Sparkles className="h-4 w-4 text-gold-300 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-bold text-ink">AI Best Match:</strong>{' '}
                          {bestMatch.need.organization}
                          <span className="block mt-0.5 text-[11px] text-emerald-glow font-semibold">
                            {bestMatch.distanceKm} km away • Needs {bestMatch.need.mealsNeeded} meals
                          </span>
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Handling guidance */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3">
                    <ShieldAlert className="h-4 w-4 text-emerald-glow shrink-0 mt-0.5" />
                    <p className="text-xs leading-relaxed text-ink-muted">
                      <strong className="font-semibold text-ink">Handling tip:</strong> {analysis.guidance}
                    </p>
                  </div>

                  {/* Detected signals */}
                  {analysis.detectedKeywords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-soft mr-0.5">
                        <Info className="h-3 w-3" />
                        Signals:
                      </span>
                      {analysis.detectedKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md border border-white/8 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <p className="px-1 text-[11px] leading-relaxed text-ink-soft">
            Estimates run locally in your browser using food-safety heuristics. Always verify
            temperature, aroma, and seal integrity at pickup.
          </p>
        </aside>
      </div>
    </div>
  );
}
