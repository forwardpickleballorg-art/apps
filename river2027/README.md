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

