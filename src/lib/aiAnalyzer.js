/**
 * Client-side Smart AI Food Assessment Engine for FeastRelay.
 * Analyzes food description + preparation age to infer dietary tags,
 * allergens, safe shelf-life, urgency score, and practical handling advice.
 */

const NON_VEG_KEYWORDS = [
  'chicken', 'mutton', 'beef', 'lamb', 'pork', 'turkey', 'duck', 'bacon',
  'ham', 'sausage', 'pepperoni', 'meat', 'keema', 'kebab', 'tikka chicken',
  'fish', 'prawn', 'shrimp', 'crab', 'lobster', 'salmon', 'tuna', 'seafood',
  'squid', 'calamari', 'egg curry', 'boiled egg', 'omelette', 'biriyani chicken',
  'non-veg', 'non veg', 'gravy chicken', 'roast', 'steak', 'wings', 'nuggets'
];

const VEG_KEYWORDS = [
  'veg', 'vegetarian', 'vegan', 'paneer', 'tofu', 'dal', 'dhal', 'sambar',
  'avial', 'thoran', 'rasam', 'sadya', 'payasam', 'idli', 'dosa', 'appam',
  'puttu', 'chana', 'rajma', 'aloo', 'gobi', 'mushroom', 'vegetable', 'salad',
  'fruit', 'lentil', 'chickpea', 'palak', 'khichdi', 'pulao', 'upma', 'pongal',
  'curd rice', 'lemon rice', 'roti', 'chapati', 'naan', 'paratha', 'cake',
  'pastry', 'pastries', 'bread', 'roll', 'muffin', 'cookie', 'brownie', 'pie',
  'tart', 'sweets', 'mithai', 'laddu', 'halwa', 'gulab jamun', 'plum cake'
];

const MIXED_HINTS = [
  'mixed', 'both veg and non-veg', 'veg and non-veg', 'veg & non-veg',
  'assorted', 'buffet', 'combo', 'christmas dinner', 'dinner surplus',
  'feast platter', 'variety packs'
];

const EGG_ONLY_NONVEG_SAFE = ['eggless', 'vegan'];

const ALLERGEN_RULES = [
  {
    name: 'Dairy',
    keywords: [
      'milk', 'cream', 'creamy', 'butter', 'cheese', 'paneer', 'ghee', 'curd', 'yogurt',
      'raita', 'mashed potato', 'mashed potatoes', 'payasam', 'kheer', 'custard', 'ice cream',
      'white sauce', 'alfredo', 'makhani', 'korma', 'butter chicken', 'lasagna',
      'cake', 'pastry', 'pastries', 'tart', 'cinnamon roll', 'brownie', 'muffin',
      'gulab jamun', 'halwa', 'whey', 'chocolate', 'biriyani', 'biryani'
    ],
    excludeIf: ['dairy-free', 'dairy free', 'vegan', 'no dairy']
  },
  {
    name: 'Gluten',
    keywords: [
      'wheat', 'bread', 'bun', 'roll', 'rolls', 'garlic bread', 'roti', 'chapati',
      'naan', 'paratha', 'porotta', 'puri', 'pasta', 'noodle', 'spaghetti',
      'lasagna', 'pizza', 'cake', 'plum cake', 'pastry', 'pastries', 'cookie',
      'muffin', 'brownie', 'pie', 'tart', 'biscuit', 'sandwich', 'burger',
      'flour', 'maida', 'samosa', 'puff', 'croissant', 'wrap'
    ],
    excludeIf: ['gluten-free', 'gluten free']
  },
  {
    name: 'Egg',
    keywords: [
      'egg', 'omelette', 'mayo', 'mayonnaise', 'cake', 'plum cake', 'pastry',
      'pastries', 'muffin', 'brownie', 'custard', 'meringue', 'tiramisu',
      'quiche', 'pancake', 'waffle', 'french toast'
    ],
    excludeIf: ['eggless', 'egg-free', 'egg free', 'vegan']
  },
  {
    name: 'Nuts',
    keywords: [
      'nut', 'almond', 'cashew', 'walnut', 'pistachio', 'peanut', 'hazelnut',
      'pecan', 'macadamia', 'plum cake', 'fruit cake', 'payasam', 'kheer',
      'korma', 'pesto', 'praline', 'baklava', 'halwa', 'laddu', 'barfi',
      'marzipan', 'biriyani', 'biryani'
    ],
    excludeIf: ['nut-free', 'nut free', 'no nuts']
  },
  {
    name: 'Shellfish',
    keywords: ['prawn', 'shrimp', 'crab', 'lobster', 'mussel', 'clam', 'oyster', 'scallop', 'shellfish'],
    excludeIf: []
  },
  {
    name: 'Soy',
    keywords: ['soy', 'soya', 'tofu', 'edamame', 'teriyaki', 'miso', 'fried rice', 'manchurian', 'chilli chicken', 'noodle'],
    excludeIf: ['soy-free', 'soy free']
  },
  {
    name: 'Sesame',
    keywords: ['sesame', 'tahini', 'hummus', 'til', 'burger bun'],
    excludeIf: []
  }
];

const PERISHABILITY_PROFILES = [
  {
    category: 'Seafood & Shellfish',
    shelfLifeHours: 3.0,
    riskFactor: 1.3,
    keywords: ['fish', 'prawn', 'shrimp', 'crab', 'lobster', 'seafood', 'salmon', 'tuna', 'squid', 'calamari', 'oyster'],
    guidance: 'High-risk perishable. Transport chilled or consume right away; do not leave unrefrigerated over 2 hrs.'
  },
  {
    category: 'Creamy & Dairy-Rich Dishes',
    shelfLifeHours: 3.5,
    riskFactor: 1.2,
    keywords: ['cream', 'creamy', 'mayo', 'mayonnaise', 'custard', 'mashed potato', 'alfredo', 'white sauce', 'curd rice', 'korma', 'butter chicken', 'dairy'],
    guidance: 'Contains dairy/cream. Keep chilled below 5°C or hot above 60°C until served.'
  },
  {
    category: 'Cooked Meat & Poultry',
    shelfLifeHours: 4.0,
    riskFactor: 1.15,
    keywords: ['chicken', 'turkey', 'beef', 'mutton', 'lamb', 'pork', 'duck', 'biriyani', 'biryani', 'kebab', 'meat', 'keema', 'roast', 'gravy', 'steak', 'wings', 'sausage', 'ham'],
    guidance: 'Hot cooked meat dish. Best distributed within 2 hours of pickup and reheated to steaming (74°C) before serving.'
  },
  {
    category: 'Cooked Rice & Curries',
    shelfLifeHours: 5.0,
    riskFactor: 1.0,
    keywords: ['rice', 'pulao', 'sadya', 'sambar', 'avial', 'thoran', 'dal', 'dhal', 'curry', 'stew', 'pasta', 'noodle', 'khichdi', 'pongal', 'idli', 'dosa', 'appam', 'paneer', 'vegetable', 'curry', 'soup'],
    guidance: 'Keep covered in insulated containers. Rice dishes should be cooled swiftly if not served warm soon.'
  },
  {
    category: 'Fresh Bakery & Pastries',
    shelfLifeHours: 14.0,
    riskFactor: 0.65,
    keywords: ['bread', 'roll', 'bun', 'pastry', 'pastries', 'tart', 'croissant', 'puff', 'samosa', 'muffin', 'cinnamon', 'sandwich', 'garlic bread'],
    guidance: 'Low moisture risk unless cream-filled. Keep sealed in cool, dry trays away from direct sunlight.'
  },
  {
    category: 'Cakes & Festive Sweets',
    shelfLifeHours: 24.0,
    riskFactor: 0.45,
    keywords: ['plum cake', 'fruit cake', 'cake', 'cookie', 'brownie', 'biscuit', 'laddu', 'barfi', 'mithai', 'sweet', 'halwa', 'chocolate'],
    guidance: 'Room-temperature friendly for sealed baked goods; refrigerate frosted/cream-topped items.'
  },
  {
    category: 'Fresh Produce & Dry Goods',
    shelfLifeHours: 36.0,
    riskFactor: 0.35,
    keywords: ['fruit', 'apple', 'orange', 'banana', 'salad', 'dry', 'grain', 'cereal', 'biscuit', 'juice', 'packaged'],
    guidance: 'Store in a cool, ventilated space. Inspect fresh-cut items before sharing.'
  }
];

function includesWord(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(^|[^a-z])${escaped}(?:es|s)?([^a-z]|$)`, 'i');
  return pattern.test(text);
}

/**
 * Extract a preparation time hint from natural language descriptions
 * (e.g. "cooked 1 hr ago", "made 90 min ago", "baked 3 hours ago", "just made")
 */
export function extractHoursFromText(text) {
  if (!text) return null;
  const lower = text.toLowerCase();

  if (/\b(just now|just cooked|just made|just baked|freshly cooked|freshly made)\b/.test(lower)) {
    return { hours: 0.25, label: 'just prepared (~15 min)' };
  }

  const minMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:mins?|minutes?)\s*ago/);
  if (minMatch) {
    const mins = parseFloat(minMatch[1]);
    return {
      hours: Math.max(0.1, Math.round((mins / 60) * 100) / 100),
      label: `${Math.round(mins)} min ago`
    };
  }

  const hrMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)\s*ago/);
  if (hrMatch) {
    const hrs = parseFloat(hrMatch[1]);
    return {
      hours: Math.max(0.1, Math.min(48, hrs)),
      label: `${hrs} ${hrs === 1 ? 'hr' : 'hrs'} ago`
    };
  }

  if (/\bhalf\s*(?:an\s*)?hour\s*ago\b/.test(lower)) {
    return { hours: 0.5, label: '30 min ago' };
  }

  if (/\bthis morning\b/.test(lower)) {
    const nowHour = new Date().getHours();
    const diff = Math.max(1, nowHour - 8);
    return { hours: Math.min(12, diff), label: 'this morning' };
  }

  if (/\byesterday\b/.test(lower)) {
    return { hours: 16, label: 'yesterday' };
  }

  return null;
}

/**
 * Extract estimated serving count from text (e.g. "50 chicken biriyani packs")
 */
export function extractQuantityFromText(text) {
  if (!text) return null;
  // Avoid matching numbers directly tied to time like "1 hr ago"
  const cleaned = text.replace(/\d+(?:\.\d+)?\s*(?:hrs?|hours?|mins?|minutes?)\s*ago/gi, '');
  const match = cleaned.match(/\b(\d{1,4})\s*(?:packs?|plates?|meals?|servings?|boxes?|trays?|portions?|people|pax|cakes?|rolls?|loaves?|bowls?|pcs?|pieces?)?\b/i);
  if (!match) return null;
  const val = parseInt(match[1], 10);
  if (Number.isNaN(val) || val < 1 || val > 2000) return null;
  return val;
}

export function deriveShortTitle(description) {
  if (!description || !description.trim()) return 'Surplus Festive Food';
  // Split at comma or time phrase for a crisp card title
  const cleaned = description
    .trim()
    .replace(/,?\s*(?:cooked|made|baked|prepared)\s+.*$/i, '')
    .replace(/^\d+\s+/, '')
    .trim();
  const base = cleaned || description.trim();
  const truncated = base.length > 52 ? `${base.slice(0, 49).trim()}…` : base;
  return truncated.charAt(0).toUpperCase() + truncated.slice(1);
}

export function computeUrgencyFromRemaining(remainingHours, baseShelfLifeHours, riskFactor = 1.0) {
  if (remainingHours <= 0.75) {
    return { level: 'Critical', score: 96 };
  }
  const fractionLeft = remainingHours / Math.max(baseShelfLifeHours, 1);
  // Weighted score combining absolute hours remaining and % shelf life consumed
  const absolutePressure =
    remainingHours <= 1.25 ? 88 :
    remainingHours <= 2.25 ? 74 :
    remainingHours <= 3.5 ? 58 :
    remainingHours <= 6 ? 40 :
    remainingHours <= 12 ? 24 : 14;

  const consumedPressure = Math.round((1 - Math.max(0, Math.min(1, fractionLeft))) * 100);
  const rawScore = Math.round((absolutePressure * 0.62 + consumedPressure * 0.38) * (0.85 + riskFactor * 0.15));
  let score = Math.max(10, Math.min(99, rawScore));

  // Align score with remaining-hour safety floors so badge and numeric meter always agree
  let level = 'Low';
  if (remainingHours <= 1.25 || score >= 80) {
    level = 'Critical';
    score = Math.max(score, 80);
  } else if (remainingHours <= 2.5 || score >= 60) {
    level = 'High';
    score = Math.max(score, 60);
  } else if (remainingHours <= 5.5 || score >= 38) {
    level = 'Medium';
    score = Math.max(score, 38);
  }

  return { level, score: Math.min(99, score) };
}

export function formatRemainingDuration(remainingHours) {
  if (remainingHours <= 0) {
    return 'Past safe window';
  }
  const totalMinutes = Math.round(remainingHours * 60);
  if (totalMinutes < 60) {
    return `${totalMinutes}m remaining`;
  }
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    const remHrs = hrs % 24;
    return remHrs > 0 ? `~${days}d ${remHrs}h left` : `~${days}d left`;
  }
  return mins > 0 ? `~${hrs}h ${mins}m left` : `~${hrs}h left`;
}

export function formatSafeUntilTime(preparedAtMs, shelfLifeHours) {
  const safeUntil = new Date(preparedAtMs + shelfLifeHours * 3600 * 1000);
  const now = new Date();
  const sameDay = safeUntil.toDateString() === now.toDateString();
  const timeStr = safeUntil.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (sameDay) return `Today, ${timeStr}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (safeUntil.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${timeStr}`;
  return safeUntil.toLocaleDateString([], { month: 'short', day: 'numeric' }) + `, ${timeStr}`;
}

export function analyzeFoodDonation(description, hoursAgoInput, nowMs = Date.now()) {
  const text = (description || '').trim();
  const lower = text.toLowerCase();
  const hasContent = text.length >= 3;

  if (!hasContent) {
    return {
      ready: false,
      dietaryTag: 'Pending',
      allergens: [],
      category: 'Awaiting food details',
      shelfLifeHours: 4,
      remainingHours: 4,
      remainingLabel: '—',
      safeUntilLabel: '—',
      urgencyLevel: 'Low',
      urgencyScore: 0,
      guidance: 'Start typing a food description and preparation time to generate a live safety & urgency forecast.',
      detectedKeywords: [],
      detectedTimeHint: null,
      detectedQuantity: null,
      suggestedTitle: ''
    };
  }

  const detectedTimeHint = extractHoursFromText(text);
  const detectedQuantity = extractQuantityFromText(text);
  const parsedHours = typeof hoursAgoInput === 'number' && !Number.isNaN(hoursAgoInput)
    ? Math.max(0, hoursAgoInput)
    : 1;

  // Dietary detection
  const matchedNonVeg = NON_VEG_KEYWORDS.filter((kw) => includesWord(lower, kw));
  const matchedVeg = VEG_KEYWORDS.filter((kw) => includesWord(lower, kw));
  const isMixedHint = MIXED_HINTS.some((kw) => lower.includes(kw));
  const isVegExplicit = /\b(pure veg|strictly veg|all veg|100% veg|vegetarian|vegan)\b/.test(lower);

  let dietaryTag = 'Mixed';
  if (matchedNonVeg.length > 0 && (isMixedHint || (matchedVeg.length > 1 && !lower.includes('raita') && !lower.includes('biriyani')))) {
    dietaryTag = isVegExplicit ? 'Veg' : 'Mixed';
  } else if (matchedNonVeg.length > 0 && !EGG_ONLY_NONVEG_SAFE.some((s) => lower.includes(s))) {
    dietaryTag = 'Non-Veg';
  } else if (isMixedHint && !isVegExplicit) {
    dietaryTag = 'Mixed';
  } else if (matchedVeg.length > 0 || isVegExplicit) {
    dietaryTag = 'Veg';
  } else {
    dietaryTag = 'Mixed';
  }

  // Override: if description specifically contains "turkey" + "rice" / "potato" or "dinner surplus" with meat + veg dishes
  if (lower.includes('christmas') && lower.includes('turkey') && (lower.includes('potato') || lower.includes('salad') || lower.includes('roll') || lower.includes('veg'))) {
    dietaryTag = 'Mixed';
  }

  // Allergen detection
  const allergens = [];
  for (const rule of ALLERGEN_RULES) {
    const excluded = rule.excludeIf.some((ex) => lower.includes(ex));
    if (excluded) continue;
    const hit = rule.keywords.some((kw) => includesWord(lower, kw));
    if (hit) allergens.push(rule.name);
  }

  // Perishability profile (pick the highest-risk matching profile)
  let selectedProfile = PERISHABILITY_PROFILES[3]; // default: cooked rice & curries
  const matchedCategoryWords = [];

  for (const profile of PERISHABILITY_PROFILES) {
    const hits = profile.keywords.filter((kw) => includesWord(lower, kw));
    if (hits.length > 0) {
      selectedProfile = profile;
      matchedCategoryWords.push(...hits);
      break;
    }
  }

  // Special adjustment: cream/fresh fruit cakes have shorter life than dry plum cakes
  let shelfLifeHours = selectedProfile.shelfLifeHours;
  if (selectedProfile.category === 'Cakes & Festive Sweets' && (lower.includes('cream') || lower.includes('tiramisu') || lower.includes('cheesecake') || lower.includes('mousse'))) {
    shelfLifeHours = 9.0;
  }

  const remainingHours = Math.max(0, shelfLifeHours - parsedHours);
  const { level: urgencyLevel, score: urgencyScore } = computeUrgencyFromRemaining(
    remainingHours,
    shelfLifeHours,
    selectedProfile.riskFactor
  );

  const preparedAtMs = nowMs - parsedHours * 3600 * 1000;
  const detectedKeywords = Array.from(
    new Set([...matchedNonVeg, ...matchedVeg, ...matchedCategoryWords])
  ).slice(0, 6);

  return {
    ready: true,
    dietaryTag,
    allergens,
    category: selectedProfile.category,
    shelfLifeHours,
    remainingHours,
    remainingLabel: formatRemainingDuration(remainingHours),
    safeUntilLabel: formatSafeUntilTime(preparedAtMs, shelfLifeHours),
    urgencyLevel,
    urgencyScore,
    guidance: selectedProfile.guidance,
    detectedKeywords,
    detectedTimeHint,
    detectedQuantity,
    suggestedTitle: deriveShortTitle(text)
  };
}

/**
 * Format exact remaining milliseconds as a crisp ticking HH:MM:SS timer.
 */
export function formatCountdownHMS(remainingMs) {
  if (remainingMs <= 0) return '00:00:00';
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

/**
 * Deterministic map coordinates (0-100 grid) from location text so newly posted
 * donations and community needs always appear in plausible city neighborhoods.
 */
export function deriveCoordsFromLocation(location = '', seedKey = '') {
  const lower = `${location}`.toLowerCase();
  if (lower.includes('mg road') || lower.includes('heritage')) return { x: 46, y: 40 };
  if (lower.includes('university') || lower.includes('north gate') || lower.includes('east block')) return { x: 26, y: 24 };
  if (lower.includes('college ave') || lower.includes('auditorium')) return { x: 64, y: 28 };
  if (lower.includes('maple grove') || lower.includes('park gate')) return { x: 76, y: 70 };
  if (lower.includes('old bridge') || lower.includes('market') || lower.includes('riverside')) return { x: 22, y: 68 };
  if (lower.includes('st. joseph') || lower.includes('downtown')) return { x: 52, y: 58 };

  // Stable hash placement inside safe map margin [15..85]
  const raw = `${location}|${seedKey}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const x = 16 + (Math.abs(hash) % 68);
  const y = 18 + (Math.abs(hash >> 8) % 64);
  return { x, y };
}

/**
 * Approximate city-street distance in km between two map points (0-100 space ~= 6.5 km across).
 */
export function computeDistanceKm(a, b) {
  if (!a || !b) return 2.4;
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const euclidean = Math.sqrt(dx * dx + dy * dy);
  const km = (euclidean / 100) * 6.8 * 1.18; // gentle street-grid factor
  return Math.max(0.4, Math.round(km * 10) / 10);
}

const NEED_URGENCY_BONUS = { Critical: 28, High: 20, Medium: 12, Low: 6 };

/**
 * AI Smart Match engine: compares a donation's servings, dietary tag, and coordinates
 * against all open Community Needs to recommend the best recipient shelter.
 */
export function findBestMatch(donation, needs = []) {
  if (!donation || !Array.isArray(needs) || needs.length === 0) return null;

  const donorCoords = donation.coords || deriveCoordsFromLocation(donation.location, donation.id);
  const qty = Number(donation.quantity) || 0;
  const diet = donation.dietaryTag || 'Mixed';

  let best = null;

  for (const need of needs) {
    if (need.status !== 'open') continue;

    // Dietary compatibility gate
    const dietCompatible =
      need.dietaryPref === 'Any' ||
      need.dietaryPref === diet ||
      (diet === 'Veg' && need.dietaryPref === 'Veg');
    if (!dietCompatible) continue;

    const needCoords = need.coords || deriveCoordsFromLocation(need.location, need.id);
    const distanceKm = computeDistanceKm(donorCoords, needCoords);

    // Score components: urgency, distance proximity, quantity coverage, dietary exact match
    const urgencyPts = NEED_URGENCY_BONUS[need.urgency] || 8;
    const distancePts = Math.max(0, 32 - distanceKm * 6);
    const coverageRatio = need.mealsNeeded > 0 ? Math.min(1.25, qty / need.mealsNeeded) : 0.5;
    const quantityPts = qty >= need.mealsNeeded
      ? 28 - Math.min(10, (qty - need.mealsNeeded) * 0.12)
      : Math.round(coverageRatio * 24);
    const dietPts = need.dietaryPref === diet ? 10 : 6;

    const totalScore = urgencyPts + distancePts + quantityPts + dietPts;

    if (!best || totalScore > best.score) {
      best = {
        need,
        distanceKm,
        score: Math.round(totalScore),
        donorCoords,
        needCoords
      };
    }
  }

  return best;
}

/**
 * Real-world sustainability impact counters derived from total rescued meals.
 * Uses standard food-rescue benchmarks: ~2.5 kg CO2e & ~1,000 L water saved per meal.
 */
export function computeImpactMetrics(mealsSaved) {
  const safeMeals = Math.max(0, Number(mealsSaved) || 0);
  return {
    co2PreventedKg: Math.round(safeMeals * 2.5),
    waterSavedL: Math.round(safeMeals * 1000)
  };
}

/**
 * Recompute live remaining shelf-life and urgency for an existing donation card
 * based on current wall-clock time so counts stay accurate.
 */
export function getLiveDonationMetrics(donation, nowMs = Date.now()) {
  const elapsedMs = Math.max(0, nowMs - donation.preparedAt);
  const shelfLifeMs = donation.shelfLifeHours * 3600000;
  const remainingMs = Math.max(0, shelfLifeMs - elapsedMs);
  const elapsedHours = elapsedMs / 3600000;
  const remainingHours = remainingMs / 3600000;
  const riskFactor = donation.dietaryTag === 'Non-Veg' ? 1.15 : donation.shelfLifeHours >= 12 ? 0.55 : 0.95;
  const { level, score } = computeUrgencyFromRemaining(remainingHours, donation.shelfLifeHours, riskFactor);

  return {
    elapsedHours,
    remainingHours,
    remainingMs,
    countdownHMS: formatCountdownHMS(remainingMs),
    remainingLabel: formatRemainingDuration(remainingHours),
    safeUntilLabel: formatSafeUntilTime(donation.preparedAt, donation.shelfLifeHours),
    urgencyLevel: level,
    urgencyScore: score,
    percentRemaining: Math.max(0, Math.min(100, Math.round((remainingHours / donation.shelfLifeHours) * 100)))
  };
}

