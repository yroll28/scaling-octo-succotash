# BarangayInfra Final UI + PSGC Fixes

- Restored glassy navigation/panels and kept them responsive.
- Removed Partner Services from the top public/citizen navigation; it remains in the Barangay Information section.
- Kept Engineering Hub available to authenticated citizens.
- Added a compact More menu for About and Privacy so the header is not crowded.
- Added working Administrator button for barangay-admin sessions.
- Added proper mobile navigation and touch scrolling overrides.
- Fixed the Philippine geographic directory to load full regions/provinces/cities/municipalities/barangays through PSGC Cloud v2.
- Added region-level city/municipality handling for NCR and independent cities.
- NCR now exposes its 16 cities and 1 municipality without pretending NCR has provinces.
- Independent cities such as Tacloban City are selectable through the "Independent Cities / No Province" path.
- Platform Admin directory now loads all provinces, cities/municipalities, and barangays from the PSGC endpoints instead of empty placeholder arrays.
- Add/Edit Barangay supports NCR and independent-city selections.
- Tacloban City is displayed with a friendly label while retaining PSGC codes.
- Subscription flow now has its own privacy consent checkbox instead of referencing an undefined variable.
