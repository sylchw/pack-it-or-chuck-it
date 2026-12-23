# North star: Pack It or Chuck It

**A couple opens one link, each plays the same packing scenario on their own phone in under two minutes, and ends up laughing and arguing on camera about how far apart their scores are.**

The game shows how guys and girls see needs and wants differently. Two judges, HIM and HER, score every run from their own stereotypical point of view. The gap between the scores is the product. Everything else exists to make that gap clear, funny and easy to share.

## Launch is done when

1. A second player goes from opening a link to seeing the head-to-head in under 3 minutes.
2. The same code gives the same items in the same order on every device.
3. Simulated stereotypical players average a gap of 50 or more in every destination (the test is described in `game_design.md`, section 12).
4. It plays fully by touch, mouse or keyboard, from a 360px-wide phone to a 1440px-wide desktop.
5. The repo has no image, audio or font files, and the running game makes no network requests beyond loading itself.
6. The share card makes sense to someone who has never seen the game.
7. The first item of the next round appears within 5 seconds of tapping Roll again.
8. The owner has watched three couples play, and at least two of them rolled again **without being asked**. Only the owner can tick this one.

## Rules that do not bend

- **Both sides get roasted equally.** Jokes target packing habits. Never bodies, intelligence, money, race, accents or sexuality.
- **Neither judge is right.** No screen says one partner won at packing correctly.
- **No customising.** Players roll the dice or enter a code. They never pick a destination, bag or item. Today's trip is a roll that everyone shares.
- **Something exciting every few seconds.** Every swipe gets an instant reaction, and every run builds to the scale and the score reveal. The moments are listed in `game_design.md` section 1.
- **The bag's weight is a secret until the scale.** Nothing on screen gives it away sooner.
- **Fun pulls people back, never pressure.** No streaks to lose, nagging, waiting timers or anything to buy.
- **Moving Day is a tutorial, and it can always be skipped.** The dice are never locked.
- **Anyone can play anyone.** Players tap Him, Her or Just judge me. Any pairing works.
- **Everything is drawn and played by code.** Pixel art, font and sound all come from source files.
- **No server, accounts, tracking or stored personal data.** The code in the link carries everything. Stamps and settings stay on the player's own phone.
- **No real brand names** in items, jokes or art.

## Not in this version

Live multiplayer, leaderboards, logins, ads, payments, an app store build, player-made items, more than one language.

## Files, in the order to read them

| File | What it holds | Who changes it |
|---|---|---|
| `north_star.md` | The goal and fixed rules | Owner only |
| `tasks.md` | Loop rules, chosen pack, current work, blockers | Kiro every loop, owner any time |
| `roadmap.md` | Phases and how each one ends | Owner. Kiro may tick exit checks |
| `game_design.md` | Exact rules, numbers, code format, look and sound | Owner. Kiro may propose changes in `tasks.md` |
| `packs/core_items.md` | Items used by every pack | Owner. Kiro may fix typos |
| `packs/singapore.md`, `packs/aussie.md`, `packs/aussie_asian.md` | The three versions of the game's content | Owner. Kiro may fix typos |

If two files disagree, this one wins, then `game_design.md`.

## Choosing the highest-leverage next step

Take the first of these that applies:

1. Something that used to work is broken. Fix it.
2. A couple cannot yet get from link to head-to-head. Do the next task on that path.
3. The current phase in `roadmap.md` has an unmet exit check. Do the task that meets it.
4. Otherwise, take the top open task in `tasks.md`.

A rough version of a whole step beats a polished part of one.
