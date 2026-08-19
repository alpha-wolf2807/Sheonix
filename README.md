# SHEONIX REBORN

Your new landing page and login/signup design, fully integrated with the complete product — all six portals, the bias-calibrated risk engine, the emergency workflow, the rural Remote, and the AI voice assistant — restyled and polished to match.

```
sheonix-reborn/
├── frontend/     React + Vite — your new landing/auth design + the full product
└── backend/      Node/Express + MongoDB API
```

---

## 1. What was preserved exactly

Every file you sent is untouched, byte-for-byte:

```
frontend/index.html
frontend/public/logo.png
frontend/public/frames/frame_0002.png → frame_0099.png
frontend/src/main.jsx
frontend/src/App.css                    (all 2,522 lines — landing + auth theme)
frontend/src/components/FallbackNote.jsx
frontend/src/components/PlatformSection.jsx
frontend/src/components/HowItWorksSection.jsx
frontend/src/components/ForMothersSection.jsx
frontend/src/components/ForCareTeamsSection.jsx
frontend/src/components/ImpactSection.jsx
frontend/src/components/LoginPage.jsx    (your standalone reference version — kept as-is, unused, exactly as supplied)
```

**Two files needed one small, purely behavioral patch — not a design change.** `Navbar.jsx` and `HeroSection.jsx` both had a local `goToAuth()` function that navigated by setting `window.location.hash` and calling `window.location.reload()`. That's how your file worked in isolation; it doesn't work once the app has real backend-connected pages behind it, because a hash+reload throws away the app's state instead of routing to it. The fix was two lines inside that one function in each file — swapped for `navigate('/login')` / `navigate('/signup')` from the app's router. Nothing about the markup, classNames, button text, or styling changed even slightly.

Your original embedded `App.jsx` (the landing sections plus the flip-card auth page, both defined in one file) was split into two files for the same reason every prior version of this product has needed: one file can't simultaneously be "the landing page" and "the router for six other portals." The landing-page half moved verbatim into `pages/LandingPage.jsx`. The auth half became `pages/AuthPage.jsx` — same circular flip-card, same neumorphic input boxes, same button styling, same everything visual — with real logic wired in where your version had `onSubmit={(e) => e.preventDefault()}` placeholders.

---

## 2. The multi-step signup, as requested

Your supplied signup only collects name, email, and password — enough for a generic account, but the product needs a bit more from a mother (phone, age, region, pregnancy week, emergency contact, prenatal/postnatal stage) to actually calibrate her risk engine and route her to the right care team. Rather than cramming 8 fields into your circular card at once, it's now a 3-step wizard, exactly as described:

- **Step 1 — Basics:** Full name, phone, email
- **Step 2 — Account:** Password, age, region
- **Step 3 — Pregnancy info:** Pregnancy week, emergency contact, prenatal/postnatal

Between steps, a **Next** button (reusing your exact button component — same sheen sweep, same hover lift, zero new button styling needed) advances with a soft slide-fade transition. Three small progress dots track where you are. On the final step, the **Create Account** button gets a slow red glow pulse — a small new CSS animation, additive only, that doesn't touch any of your existing classes. Submitting calls the real registration endpoint and lands you back on the login face of the same card.

---

## 3. The enhancement pass

You asked for a premium pass across the rest of the product to match the new design's quality — here's what actually changed, concretely:

- **Every portal now carries the same ambient depth language as your auth page** — the soft radial crimson glow and fine background grid that made the login circle feel alive is now behind every dashboard, not just the login screen.
- **Cards** got real neumorphic dual-shadow depth, a hover lift with a crimson-tinted glow, and a staggered fade-in so a grid of cards arrives in sequence rather than all at once.
- **Every button** in the product (not just the ones you designed) now uses the exact sheen-sweep hover effect from your login button — same easing, same technique, applied consistently.
- **Form inputs** across every portal now use the same inset neumorphic shadow and focus glow as your login/signup inputs, instead of a plain flat border.
- **A new circular risk gauge** replaces the flat percentage number on the Mother's home screen and the Doctor's per-mother view — animated fill, colored and glowing by status (stable/attention/urgent), a genuinely new visual component in the spirit of the rest of the enhancement.
- **Sidebar navigation** got a sliding glow indicator on the active item and a subtle hover shift, rather than a flat background swap.
- **Urgent status pills** now pulse gently to draw the eye, chat bubbles animate in, and the voice assistant's floating button and answer bubble both picked up the same shadow/glow treatment as everything else.

Nothing here touches your supplied files — it's all in the shared portal stylesheet and a few small, new, purely additive component files.

---

## 4. Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET at minimum
npm run seed            # creates demo accounts across all 6 roles
npm run dev              # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env    # points at http://localhost:5000 by default
npm run dev               # http://localhost:5173
```

Visit `/` for your landing page, click **Get Started** or **Log In** to reach the flip-card auth page, or go straight to `/login`.

---

## 5. Demo accounts (from `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@sheon.com | Admin@1234 |
| Hospital | hospital@sheon.com | Hospital@1234 |
| Doctor | doctor@sheon.com | Demo@1234 |
| Nurse | nurse@sheon.com | Demo@1234 |
| Ambulance | ambulance@sheon.com | Demo@1234 |
| Mother (urban, stable, nurse assigned) | mother1@sheon.com | Demo@1234 |
| Mother (tribal, no nurse assigned yet) | mother2@sheon.com | Demo@1234 |
| Mother (postnatal) | mother3@sheon.com | Demo@1234 |

The login form's username field accepts either the email or phone shown above — the backend resolves either one, matching your single "Username" field exactly rather than forcing two separate inputs.

---

## 6. One thing worth knowing

Your supplied frame sequence is numbered `frame_0002.png` through `frame_0099.png` (98 files — there's no `frame_0001.png` in the set you sent, in either upload). The hero code already requests frame 1 through 99 and has its own graceful fallback for any single missing frame (it draws the nearest available one instead), so this doesn't break anything or need a fix — just flagging it so it isn't a surprise if you go looking for a 99th unique frame.

Also worth knowing: your reference `LoginPage.jsx` (the fully self-contained duplicate with its own inline `<style>` block) isn't imported anywhere — same as in your original project, where `App.jsx` used its own embedded version instead. It's kept in the repo exactly as supplied, unused, in case you want it as a reference.
