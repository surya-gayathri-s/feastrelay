import { deriveCoordsFromLocation } from './aiAnalyzer.js';

const STORAGE_KEYS = {
  donations: 'feastrelay_donations_v1',
  needs: 'feastrelay_needs_v1',
  meta: 'feastrelay_meta_v1'
};

export const HISTORICAL_MEALS_SAVED = 340;

const HOUR = 3600 * 1000;
const MIN = 60 * 1000;

export function buildSeedDonations(now = Date.now()) {
  return [
    {
      id: 'don-xmas-eve-01',
      title: 'Christmas Eve dinner surplus',
      description:
        '45 servings of roast turkey slices, herb butter rice, creamy mashed potatoes, and warm garlic dinner rolls from our festive banquet.',
      donorName: 'Grand Meridian Kitchen',
      donorType: 'Restaurant',
      quantity: 45,
      location: 'MG Road, Heritage District',
      coords: { x: 42, y: 36 },
      notes: 'Packed in insulated chafing trays near the south loading bay.',
      dietaryTag: 'Mixed',
      allergens: ['Dairy', 'Gluten'],
      category: 'Creamy & Dairy-Rich Dishes',
      shelfLifeHours: 4.0,
      preparedAt: now - (3 * HOUR + 5 * MIN),
      createdAt: now - 35 * MIN,
      status: 'unclaimed',
      claimedBy: null,
      claimedAt: null,
      deliveredAt: null
    },
    {
      id: 'don-biriyani-02',
      title: 'Hostel chicken biriyani packs',
      description:
        '50 sealed foil packs of spiced chicken biriyani with mint raita, cooked fresh for the hostel holiday feast.',
      donorName: "Cedar Block Men's Hostel",
      donorType: 'Hostel',
      quantity: 50,
      location: 'University Road, North Gate',
      coords: { x: 24, y: 24 },
      notes: 'Individually boxed & labeled. Easy handoff at the security desk.',
      dietaryTag: 'Non-Veg',
      allergens: ['Dairy', 'Nuts'],
      category: 'Cooked Meat & Poultry',
      shelfLifeHours: 4.0,
      preparedAt: now - (1 * HOUR + 50 * MIN),
      createdAt: now - 25 * MIN,
      status: 'unclaimed',
      claimedBy: null,
      claimedAt: null,
      deliveredAt: null
    },
    {
      id: 'don-sadya-03',
      title: 'Community feast Kerala sadya',
      description:
        '65 vegetarian servings of Kerala sadya: steamed matta rice, sambar, avial, cabbage thoran, and ada payasam.',
      donorName: "St. Jude's Alumni Hall",
      donorType: 'College',
      quantity: 65,
      location: 'College Avenue, Main Auditorium',
      coords: { x: 66, y: 26 },
      notes: 'Bring reusable crates if available; stainless steel vessels ready to pour.',
      dietaryTag: 'Veg',
      allergens: ['Dairy', 'Nuts'],
      category: 'Cooked Rice & Curries',
      shelfLifeHours: 5.5,
      preparedAt: now - (1 * HOUR + 15 * MIN),
      createdAt: now - 20 * MIN,
      status: 'claimed',
      claimedBy: 'Priya Nair (Youth Relay)',
      claimedAt: now - 10 * MIN,
      deliveredAt: null
    },
    {
      id: 'don-bakery-04',
      title: 'Festive bakery cakes & pastries',
      description:
        '28 servings of rich Christmas plum cakes, spiced cinnamon rolls, and glazed fruit tarts baked for a neighborhood gathering.',
      donorName: 'Hearth & Crumb Home Bakers',
      donorType: 'Household',
      quantity: 28,
      location: 'Maple Grove, Lane 4',
      coords: { x: 78, y: 68 },
      notes: 'Individually boxed with festive ribbons. Room-temperature safe.',
      dietaryTag: 'Veg',
      allergens: ['Gluten', 'Dairy', 'Egg', 'Nuts'],
      category: 'Cakes & Festive Sweets',
      shelfLifeHours: 24.0,
      preparedAt: now - 2 * HOUR,
      createdAt: now - 15 * MIN,
      status: 'unclaimed',
      claimedBy: null,
      claimedAt: null,
      deliveredAt: null
    }
  ];
}

export function buildSeedNeeds(now = Date.now()) {
  return [
    {
      id: 'need-st-joseph-01',
      organization: "St. Joseph's Shelter",
      groupType: 'Shelter',
      summary: "St. Joseph's Shelter needs 40 meals for tonight",
      mealsNeeded: 40,
      dietaryPref: 'Any',
      urgency: 'High',
      neededBy: 'Tonight, 8:30 PM',
      location: "St. Joseph's Lane, Downtown",
      coords: { x: 56, y: 54 },
      contact: 'Sr. Mary Thomas · +91 98470 11234',
      notes: 'Individually packed hot meals preferred for easy evening distribution to families.',
      status: 'open',
      createdAt: now - 45 * MIN
    },
    {
      id: 'need-riverside-02',
      organization: 'Riverside Night Kitchen',
      groupType: 'Community Kitchen',
      summary: 'Riverside Night Kitchen urgently needs 55 hot meals',
      mealsNeeded: 55,
      dietaryPref: 'Any',
      urgency: 'Critical',
      neededBy: 'Within 2 hours',
      location: 'Old Bridge Market Square',
      coords: { x: 22, y: 66 },
      contact: 'Arjun Menon · +91 94461 88210',
      notes: 'Serving evening shift workers and unhoused neighbors. Volunteers ready to unload.',
      status: 'open',
      createdAt: now - 60 * MIN
    },
    {
      id: 'need-little-lamps-03',
      organization: 'Little Lamps Youth Home',
      groupType: 'Volunteer Group',
      summary: 'Little Lamps Youth Home requests 30 veg meals',
      mealsNeeded: 30,
      dietaryPref: 'Veg',
      urgency: 'Medium',
      neededBy: 'Tonight, 9:00 PM',
      location: 'University Road, East Block',
      coords: { x: 40, y: 20 },
      contact: 'Meera Krishnan · +91 98950 33491',
      notes: 'Strictly vegetarian meals for children ages 6–15; mild spice preferred.',
      status: 'open',
      createdAt: now - 90 * MIN
    },
    {
      id: 'need-mercy-care-04',
      organization: 'Mercy Senior Care Home',
      groupType: 'Care Home',
      summary: 'Mercy Senior Care Home welcomes 20 festive treats',
      mealsNeeded: 20,
      dietaryPref: 'Veg',
      urgency: 'Low',
      neededBy: 'Tomorrow morning',
      location: 'Maple Grove, Near Park Gate',
      coords: { x: 84, y: 50 },
      contact: 'Daniel George · +91 97450 66102',
      notes: 'Soft vegetarian dishes, cakes, or sweet pastries for our residents’ holiday tea.',
      status: 'open',
      createdAt: now - 120 * MIN
    }
  ];
}

function hydrateCoords(items) {
  return items.map((item) =>
    item && item.coords && typeof item.coords.x === 'number'
      ? item
      : { ...item, coords: deriveCoordsFromLocation(item.location, item.id) }
  );
}

export function loadDonations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.donations);
    if (!raw) {
      const seeded = buildSeedDonations();
      localStorage.setItem(STORAGE_KEYS.donations, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? hydrateCoords(parsed) : buildSeedDonations();
  } catch {
    return buildSeedDonations();
  }
}

export function saveDonations(donations) {
  try {
    localStorage.setItem(STORAGE_KEYS.donations, JSON.stringify(donations));
  } catch {
    // ignore storage quota errors
  }
}

export function loadNeeds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.needs);
    if (!raw) {
      const seeded = buildSeedNeeds();
      localStorage.setItem(STORAGE_KEYS.needs, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? hydrateCoords(parsed) : buildSeedNeeds();
  } catch {
    return buildSeedNeeds();
  }
}

export function saveNeeds(needs) {
  try {
    localStorage.setItem(STORAGE_KEYS.needs, JSON.stringify(needs));
  } catch {
    // ignore storage quota errors
  }
}

export function resetDemoData() {
  const donations = buildSeedDonations();
  const needs = buildSeedNeeds();
  saveDonations(donations);
  saveNeeds(needs);
  return { donations, needs };
}

