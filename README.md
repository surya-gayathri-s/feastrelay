# FeastRelay

**An AI-assisted festive food rescue and surplus coordination platform that turns holiday leftovers into warm, timely meals before the clock runs out.**

FeastRelay connects food donors (colleges, hostels, restaurants, and households) with volunteer couriers and local shelters through a live, zero-backend web interface—combining automated dietary/allergen tagging, shelf-life urgency scoring, smart shelter matching, and an interactive city rescue radar.

---

## The Problem

During festivals, campus events, and holiday banquets, large quantities of perfectly edible food are prepared—and discarded—simply because coordination happens too late:

- **No quick way to triage urgency:** Volunteers can't tell whether a tray of creamy turkey dinner or hostel biriyani expires in 45 minutes or 20 hours.
- **Safety & dietary blind spots:** Shelters and children's homes need clear dietary tags (`Veg` / `Non-Veg` / `Mixed`) and allergen flags (`Dairy`, `Gluten`, `Egg`, `Nuts`, `Shellfish`, `Soy`, `Sesame`) before accepting donations.
- **Disconnected demand:** Surplus donors often don't know which nearby shelter urgently needs 40 meals *tonight*.
- **Backend friction:** Most rescue platforms require paid servers, map API keys, and account setup just to run a local or campus drive.

## The Solution

**FeastRelay** streamlines the entire rescue workflow in a single browser-native app powered by client-side intelligence and `localStorage` persistence—zero backend servers, zero external map API keys, and instant usability from the very first load.

1. **Donors post surplus** using natural language (e.g., *"50 chicken biriyani packs, cooked 1 hr ago"*).
2. **Client-side AI classifies** the food live—predicting dietary type, allergens, perishability window, urgency score, and safe-until timestamp.
3. **Volunteers coordinate** from the **Live Rescue Map & Relay Board**, dispatching the best AI-matched donation to the nearest shelter in one click.
4. **Community kitchens & shelters** post live meal needs that feed directly into the matching engine and radar map.

---

## Key Features

### Obsidian Dark Mode UI
- Deep obsidian and charcoal surfaces (`#090D0B` / `#111815`) designed for clarity and eye comfort.
- Glowing **emerald green**, **festive amber/gold**, and **crimson red** accents for critical urgency states.
- Glassmorphic cards, subtle hairline borders, smooth hover elevation, `Fraunces` display typography paired with `Plus Jakarta Sans`, and responsive desktop/mobile navigation.

### Interactive Live Rescue Map
- Stylized dark-mode SVG **radar & city grid map** built directly in React with zero external API keys.
- Displays sonar-pulsing donation pins color-coded by urgency (**crimson** for Critical, **amber** for High, **emerald** for Normal) alongside gold diamond shelter pins for open Community Needs.
- Clicking any donation pin draws an **animated dashed curved route** to its AI-matched shelter with a floating distance pill (e.g., `1.8 km · AI Route`), updates the live map HUD bar, and highlights/scrolls to the corresponding card below.
- Clicking any shelter pin surfaces matching incoming surplus routes and request details.

### AI Smart Match & One-Click Dispatch Relay
- Scores every open Community Need against each donation using dietary compatibility, city-grid distance (`km`), meal coverage ratio, and shelter urgency.
- Displays a glowing shimmer badge on both the **Donate Food** preview and every active **Volunteer Relay** card:
  `AI Best Match: St. Joseph's Shelter (1.8 km away • Needs 40 meals)`
- Includes a one-click **Dispatch Relay** button that routes the donation directly to the matched shelter in `localStorage`, turns the map route emerald, fires a celebratory toast notification, and triggers a particle burst animation.

### Live Ticking Countdown Timers
- Every active donation card displays a **1-second live ticking timer** (`HH:MM:SS left safe to eat`) in tabular monospace alongside a visual shelf-life progress bar, preparation age, `Safe until` local timestamp, and numeric urgency score (`0–100`).
- Cards automatically sort by live urgency (**Critical first**), ensuring expiring meals always stay at the top of the board.

### Live Impact Metrics
The hero banner tracks five real-time operational and sustainability counters derived directly from rescued meals stored in `localStorage`:
- **Meals Saved** — Updates immediately whenever a pickup is marked delivered.
- **Active Donations** — Total unclaimed and in-transit pickups on the board.
- **Urgent Pickups** — Unclaimed Critical/High-urgency rescues needing immediate attention.
- **CO₂ Prevented (kg)** — Estimated emissions avoided (`~2.5 kg CO₂e` per rescued meal).
- **Water Saved (L)** — Estimated agricultural water conserved (`~1,000 L` per rescued meal).

### Three Core Views
1. **Donate Food** — Donor posting form with quick-fill sample chips, natural-language time/quantity extraction, validation, and a sticky **AI Assessment Preview** card showing live dietary tag, allergens, urgency meter, handling tips, and best-matching shelter.
2. **Volunteer Relay** — Combines the **Live Rescue Map**, filter pills (`All`, `Critical Urgency`, `Veg Only`, `Non-Veg`, `Unclaimed`, `Claimed`), search bar, urgency-sorted rescue cards, and **Dispatch Relay** / **Claim Pickup** / **Release** / **Mark Delivered** actions. Pre-populated with 4 festive demo donations spanning Critical, High, Medium, and Low urgency.
3. **Community Needs** — Displays live requests from local shelters, community kitchens, care homes, and volunteer groups (including *St. Joseph's Shelter needs 40 meals for tonight*), with open/fulfilled toggles, surplus jump links, and a **Post Community Need** modal.

---

## Tech Stack

- **Framework:** [React 19](https://react.dev/) + [Vite 6](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) with custom obsidian/emerald/gold/crimson theme tokens and CSS animations
- **Icons:** [Lucide React](https://lucide.dev/)
- **Visualization:** Custom interactive SVG radar & city grid map (no third-party map SDKs or API keys)
- **Persistence & Logic:** Browser `localStorage` + client-side AI food assessment & matching engine (`src/lib/aiAnalyzer.js`)

---

## Project Structure

```text
feastrelay/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css                 # Dark mode theme tokens, glassmorphism & animations
    ├── App.jsx                   # App state, 1s timer loop, localStorage sync & toasts
    ├── lib/
    │   ├── aiAnalyzer.js         # Dietary/allergen tagging, shelf-life, Smart Match & impact math
    │   └── storage.js            # localStorage persistence, seeded demo donations & needs
    └── components/
        ├── Navbar.jsx            # Sticky top bar, logo & tab navigation with live counts
        ├── HeroBanner.jsx        # Headline + 5 live rescue & sustainability counters
        ├── LiveRescueMap.jsx     # Interactive dark-mode SVG radar map & animated routes
        ├── DonateView.jsx        # Donor form + sticky live AI Assessment Preview
        ├── RelayView.jsx         # Filterable, urgency-sorted Volunteer Relay cards
        ├── NeedsView.jsx         # Community Needs board + Post Need modal
        └── Badges.jsx            # Urgency, dietary, donor type, allergen & status badges
```

---

## Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (tested on v24)
- `npm`

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/surya-gayathri-s/feastrelay.git
cd feastrelay

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed in your terminal (by default `http://localhost:5173/`).

### Build for Production

```bash
npm run build
npm run preview
```

> **Resetting Demo Data:** Click **Reset Demo Data** in the footer at any time to restore the original 4 festive demo donations and 4 community needs in `localStorage`.

---

## Note on Food Safety & Impact Estimates

All dietary tags, allergens, shelf-life windows, and sustainability metrics run locally using food-safety and environmental heuristics (not a substitute for visual/temperature inspection at pickup). Always verify seal integrity, temperature, and aroma before serving rescued food.
