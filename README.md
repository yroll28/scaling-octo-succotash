# BarangayInfra — Rebuilt

## How to preview
1. Open the `BarangayInfra` folder in VS Code.
2. Right-click `index.html` → **Open with Live Server** (or just double-click `index.html` — it runs fully client-side).
3. Without Live Server: run `npm start` (Node.js 18+) and open `http://localhost:3000`, or double-click `start.bat` on Windows.

## Accounts
**Citizen** — sign up yourself via "Citizen Login / Sign Up," or use: `citizen@demo.local` / `Citizen@123`
**Barangay Administrator** (Malibago only): `admin@malibago.barangayinfra.local` / `Admin@12345`
**Platform Administrator** (open `platform-admin.html`): `owner@barangayinfra.local` / `Owner@12345`

## What's new in this pass
- **Liquid-glass UI.** Frosted, blurred panels (topbar, sidebar, cards, modals) over a soft gradient background, pill-shaped buttons, bigger corner radii — closer to the reference look you shared.
- **Boxed forms, not cramped grids.** Add/Edit Project and Add/Edit Infrastructure are now split into clearly separated sections — Overview (title, category, **Status**, budget), Timeline & Progress, Location & Coordinates, Photos, Description — each its own rounded box, matching the "box type" layout from your screenshots.
- **Photo uploads, everywhere.** Projects, infrastructure, the homepage hero banner, and homepage "Highlights" cards all support uploading real photos (drag-and-drop-free — just click "+ Add Photo"). Images are auto-resized/compressed in the browser before saving so they fit in local storage. The first photo becomes the card's cover image on the public site automatically (with a "★" button to promote any other photo to cover).
- **Exact coordinates, three ways.** Every project/infrastructure/website-location form now has: a **📍 Use My Current Location** button (browser GPS — great when standing at the actual site), a **paste-a-Google-Maps-link** field that auto-extracts the coordinates, and a live map preview that updates as you type — on top of manual lat/lng entry.
- **Hero image + Highlights.** The Website section lets the admin upload a homepage banner image (shown with a dark gradient overlay so text stays legible) and manage a set of photo "Highlight" cards shown on the public homepage.
- **Self-service "Subscribe Your Barangay."** If a citizen searches for a barangay that isn't on the platform (or whose subscription lapsed), they get a **Subscribe Your Barangay** button right there — it creates the barangay's tenant record, sets a plan (Trial/Standard/Premium), creates its administrator account, and logs the new admin straight into their dashboard. It also shows up immediately in the Platform Administrator's Barangay Registry.
- **Complete, current region/province data.** The Region and Province dropdowns (barangay selector, subscribe flow, and Platform Admin → Add Barangay) now cover all **18 regions and 82 provinces** as currently constituted — including the Negros Island Region (RA 12000, 2024) and the Maguindanao del Norte/del Sur split — verified against current sources rather than hard-coded from memory.

  **On municipalities/barangays specifically:** the Philippines has **1,600+ cities/municipalities and over 42,000 barangays**. Hand-embedding all of them into a static frontend file isn't something I could do reliably or honestly in this format (the accuracy risk is high, and the file would be megabytes before the site even loads) — and it isn't how a real system would do it either; that data belongs in a backend/database with an API, exactly like the production note below already says. So instead: Region → Province is a complete, accurate dropdown, and Municipality/Barangay are free-text fields (with autocomplete suggestions drawn from barangays already on the platform) — which is also just how onboarding a real tenant works, since you're typing the actual name of the specific barangay you're subscribing, not picking it from a master list.

## What still carries over
Everything from the previous pass: enforced per-barangay admin access, working buttons throughout, live Google Maps embeds on every project/facility, editable budgets/progress/status, the audit log, and subscription management.

## Architecture note (important)
This is a **front-end prototype**. All data — barangays, projects, users, reports, photos, audit log — lives in the browser's `localStorage`:
- Fully functional offline in VS Code/Live Server, no backend required.
- Data is **per-browser** and won't sync across devices; clearing site storage resets it to the seed data.
- Passwords are stored in plain text in this prototype — fine for demoing UI/UX, **not secure**, and not to be used as-is in production.
- Photos are stored as compressed base64 inside `localStorage`, which has a small quota (typically 5–10MB per browser origin). That's plenty for a demo with a handful of photos per record, but a real deployment should store images in a proper file/object store (e.g., S3-compatible bucket) instead.

For a real production deployment you'd still want:
- A backend API + real database (Postgres/MySQL), with barangay data properly isolated server-side.
- Hashed passwords, sessions/JWTs, HTTPS, and server-side role checks on every request.
- Email verification and password reset.
- A full PSGC (Philippine Standard Geographic Code) dataset loaded server-side/via API for municipality and barangay lookups, rather than free text.
- A Google Maps JavaScript API key if you want a fully interactive (click-to-drop-pin, draggable marker) map picker instead of the current "Use My Location" / "paste a link" approach — both of which work today with zero setup and zero API cost.

`server/server.js` just serves the static files (handy if you don't have the Live Server extension) — it is **not** a database or auth backend.

## Philippines-wide geographic directory
The latest build uses a complete PSGC-style geographic selector for the Philippines (Region → Province → City/Municipality → Barangay). The public selector and Platform Admin's Philippine Geographic Directory load the complete hierarchy from a public PSGC reference API and cache it in the browser for the session. Internet access is required when first loading the geographic directory.

The Platform Admin also has a **Philippine Geographic Directory** section with search/filtering and pagination, while **Barangay Registry** remains limited to BarangayInfra communities that have actually been registered/subscribed.

## Responsive design
The interface is responsive for desktop PCs, laptops, tablets, and mobile phones. Tables scroll horizontally where necessary, navigation becomes touch-friendly, and forms/cards stack on small screens.

## New Civil Engineering Venture Features
- Civil Engineering Hub on the public portal.
- Preliminary concrete-volume, slope, road-area and cost-estimation calculators.
- Engineering services marketplace concept for surveying/GIS, construction monitoring, quantity/cost support, and infrastructure assessment.
- Barangay Admin Engineering Hub for infrastructure health scores, risk levels, inspection notes and inspection dates.
- Public messaging for construction monitoring, infrastructure health and risk/citizen reports.
- Responsive engineering modal and cards for PC, tablet and mobile.

Engineering calculations are preliminary decision-support tools and are not substitutes for professional engineering design, signed/sealed documents, or final cost estimates.

## Privacy & Data Protection
This version adds a Privacy Notice and Citizen Privacy Center. Citizens can control optional notifications, export their data, and delete their account; deleted report identities are anonymized. Citizen reports/photos are private to the citizen and the assigned barangay administrators by default. The prototype also uses PBKDF2 password hashing for new/demo credentials and migrates legacy plaintext passwords after a successful login.

**Important:** this is still a browser/localStorage prototype. Do not deploy it as a real public system without a secure server-side backend, HTTPS, server-side authorization, secure file storage, retention rules, audit logging, incident response, and a privacy/compliance review.
