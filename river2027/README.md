# Kanata River Court

🥒 Pickleball App Summary (outline from Louie, Dec 11, 2026)

- Goal: Build and host a single-page pickleball application on GitHub Pages
- Player Management: Support twelve to fifteen players with DUPR-based court seeding
- Match Format: Run round-robin doubles matches
- Progression: Execute up-and-down river promotions and demotions

## Format (KPC Format — Kanata River Court)

- **1–3 courts (Full = 3 courts, 4–15 players):** Court 1 is the top court.
  Players seed onto courts by DUPR (adjustable by hand before Round 1).
  - **3 Courts (Full):** 12–15 players (`4+4+4`, `4+4+5`, `4+5+5`, `5+5+5`)
  - **2 Courts:** 8–10 players (`4+4`, `4+5`, `5+5`)
  - **1 Court:** 4–5 players (round-robin on Court 1, no promotion/demotion)
- **Mini-games first:** Every round runs mini-games on each court before any movement:
  - **Court of 4:** 3 games (everyone plays 3, partners everyone once).
  - **Court of 5 — Minimum (3 games · Random, default):** 3 randomly drawn games so all courts finish together (3 players rest once, 2 play all 3, zero repeated partners, zero double rests), with a **🔀 Shuffle** button per court before scores are entered.
  - **Court of 5 — Full (5 games, optional):** 5 games (everyone plays 4, rests 1, partners everyone once).
- **Configurable promotion & demotion rules (after mini-games finish):**
  Choose Top 1 or Top 2 moving up/down, and choose **how** promotions are decided (switchable live before completing a round):
  - **Win % → Avg Point Diff** *(default — fairest when 5-player courts play 3 games)*
  - **Total Wins → Point Diff**
  - **Points Scored**
  - **Manual Pick** *(tap players on each court to choose `▲ Up` / `▼ Down`, with one-tap Auto-fill from scores)*
- **Fair live standings:** Updates live as scores are entered, ranking by
  **Win % → Avg Point Diff → Point % → DUPR** (KPC default) or
  optional **Court-Weighted Avg** (wins on higher courts earn more points
  per game).
- **Game-day organizer tools:**
  - Per-game **DNP (Did Not Play)** toggle and between-round **late arrivals / dropouts** with automatic court rebalancing.
  - **Courtside Display / TV Mode** and built-in **round countdown timer**.
  - **Saved club rosters**, **CSV paste import** (`Name, DUPR[, DUPR_ID]`), and **Export** (clipboard summary, Standings CSV, and Match Log / DUPR CSV).
  - Automatic browser persistence (`localStorage`, with automatic migration from older sessions) and full **Undo last round**.

## Multi-Phone Live Sync (Free Firebase Realtime Database)

Multiple players and court captains can follow and run the same session live from separate iPhones/phones while still hosting for $0 on GitHub Pages:

- **Live View-Only Mode (QR Code / 6-char Session Code):** Players scan the QR code or enter the Session Code to watch scores, court assignments, live countdown timer, and standings update automatically.
- **Court Captain Mode (PIN-protected):** Share the 4-digit Captain PIN with court captains so 1–3 phones can enter scores concurrently on different courts, advance to the next round, or restart a fresh Round 1 in the same room.
- **Conflict-safe:** Per-game score writes never overwrite other courts, and atomic round-version validation prevents two captains from double-advancing a round.

### One-Time Firebase Setup ($0 Spark Plan)

1. Go to [Firebase Console](https://console.firebase.google.com) → **Create a project** (disable Google Analytics).
2. Open **Build → Realtime Database → Create Database** → choose a region and start in **locked mode**.
3. Open the **Rules** tab, paste the contents of `firebase.rules.json`, and click **Publish**.
4. Copy the database URL from the **Data** tab (e.g. `https://your-project-default-rtdb.firebaseio.com`) and either paste it in the app's **📡 Go Live** dialog or set `LIVE_SYNC_CONFIG.databaseURL` in `river2027/index.html`.

