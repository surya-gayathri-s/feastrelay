import {
  AlertTriangle,
  Flame,
  Clock,
  ShieldCheck,
  Leaf,
  Drumstick,
  UtensilsCrossed,
  Building2,
  GraduationCap,
  Home,
  Store,
  CheckCircle2,
  Truck
} from 'lucide-react';

const URGENCY_STYLES = {
  Critical: {
    pill: 'bg-crimson-500/15 text-crimson-300 border-crimson-500/40 shadow-[0_0_16px_-6px_rgba(239,68,68,0.65)]',
    bar: 'bg-gradient-to-r from-crimson-600 to-crimson-400',
    dot: 'bg-crimson-400',
    ring: 'border-crimson-500/45',
    text: 'text-crimson-300',
    icon: Flame,
    label: 'Critical'
  },
  High: {
    pill: 'bg-gold-500/15 text-gold-300 border-gold-500/38 shadow-[0_0_16px_-6px_rgba(245,158,11,0.5)]',
    bar: 'bg-gradient-to-r from-gold-600 to-gold-400',
    dot: 'bg-gold-400',
    ring: 'border-gold-500/40',
    text: 'text-gold-300',
    icon: AlertTriangle,
    label: 'High'
  },
  Medium: {
    pill: 'bg-gold-400/10 text-gold-300/90 border-gold-400/25',
    bar: 'bg-gradient-to-r from-emerald-500 to-gold-400',
    dot: 'bg-gold-400',
    ring: 'border-gold-400/25',
    text: 'text-gold-300',
    icon: Clock,
    label: 'Medium'
  },
  Low: {
    pill: 'bg-emerald-500/12 text-emerald-glow border-emerald-500/30',
    bar: 'bg-gradient-to-r from-emerald-600 to-emerald-glow',
    dot: 'bg-emerald-glow',
    ring: 'border-emerald-500/30',
    text: 'text-emerald-glow',
    icon: ShieldCheck,
    label: 'Low'
  }
};

export function getUrgencyMeta(level) {
  return URGENCY_STYLES[level] || URGENCY_STYLES.Low;
}

export function UrgencyBadge({ level, pulse = false, size = 'sm' }) {
  const meta = getUrgencyMeta(level);
  const Icon = meta.icon;
  const padding = size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide ${padding} ${meta.pill}`}
    >
      {pulse && level === 'Critical' ? (
        <span className={`h-1.5 w-1.5 rounded-full pulse-dot shadow-[0_0_8px_#ef4444] ${meta.dot}`} aria-hidden="true" />
      ) : (
        <Icon className="h-3.5 w-3.5 shrink-0" />
      )}
      {meta.label}
    </span>
  );
}

export function DietaryBadge({ tag }) {
  if (tag === 'Veg') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-glow">
        <Leaf className="h-3 w-3" />
        Veg
      </span>
    );
  }
  if (tag === 'Non-Veg') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson-500/30 bg-crimson-500/10 px-2.5 py-1 text-[11px] font-semibold text-crimson-300">
        <Drumstick className="h-3 w-3" />
        Non-Veg
      </span>
    );
  }
  if (tag === 'Mixed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[11px] font-semibold text-gold-300">
        <UtensilsCrossed className="h-3 w-3" />
        Mixed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-ink-soft">
      Pending
    </span>
  );
}

const DONOR_ICONS = {
  College: GraduationCap,
  Hostel: Building2,
  Restaurant: Store,
  Household: Home
};

export function DonorTypeBadge({ type }) {
  const Icon = DONOR_ICONS[type] || Building2;
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-white/8 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
      <Icon className="h-3 w-3 text-emerald-glow" />
      {type}
    </span>
  );
}

export function AllergenPill({ name }) {
  return (
    <span className="inline-flex items-center rounded-md border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[11px] font-medium text-gold-300/90">
      {name}
    </span>
  );
}

export function StatusBadge({ status }) {
  if (status === 'claimed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-gold-500/35 bg-gold-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-300">
        <Truck className="h-3 w-3" />
        Relay Active
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-glow">
        <CheckCircle2 className="h-3 w-3" />
        Delivered
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
      Available
    </span>
  );
}
