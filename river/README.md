# Up & Down the River

🥒 Pickleball App Summary (outline from Louie, Dec 11, 2026)

- Goal: Build and host a single-page pickleball application on GitHub Pages
- Player Management: Support twelve to fifteen players with DUPR-based court seeding
- Match Format: Run round-robin doubles matches
- Progression: Execute up-and-down river promotions and demotions

## How it works

- Enter 12–15 players with DUPR ratings. Courts are seeded by DUPR:
  top four on Court 1, next four on Court 2, and so on. Extra players
  rest and rotate in at the bottom court.
- Each round, every court plays doubles. Enter the scores and complete
  the round: winners move up a court (top-court winners stay), losers
  move down (bottom-court losers stay or rotate out to rest).
- Partners split after every game and re-pair to avoid repeats, with
  team DUPR sums kept balanced.
- Standings track wins, losses, and point differential. The session is
  saved in the browser, so a refresh does not lose it.
