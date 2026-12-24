# North star: Pack It or Chuck It

**Two people open one link, each packs the same trip on their own phone in under two minutes, and then they find out how alike their packing priorities are, and argue about the items they swiped differently.**

Nobody gets a score alone. On your own you see what you packed and whether it got past the scale. The score appears only once two people have packed the same trip: how similar their priorities are, and which items split them. The disagreements are the product. Everything else exists to make that comparison clear, funny and easy to share.

## Launch is done when

1. A second player goes from opening a link to seeing the comparison in under 3 minutes.
2. The same code gives the same items in the same order on every device.
3. Simulated players who disagree on every split item average a similarity between 35% and 65% in every destination, and two players who share a taste average 75% or more (the test is described in `game_design.md`, section 12).
4. It plays fully by touch, mouse or keyboard, from a 360px-wide phone to a 1440px-wide desktop.
5. The repo has no image, audio or font files, and the running game makes no network requests beyond loading itself.
6. The share card makes sense to someone who has never seen the game.
7. The first item of the next round appears within 5 seconds of tapping Roll again.
8. The owner has watched three pairs play, and at least two of them rolled again **without being asked**. Only the owner can tick this one.

## Rules that do not bend

- **No stereotypes.** No judge, side or gender decides what is right. Jokes target packing habits, never bodies, intelligence, money, race, accents or anyone's sexuality.
- **No right answer.** The comparison shows how alike two people pack, never who packed correctly.
- **No customising.** Players roll the dice or enter a code. They never pick a destination, bag or item. Today's trip is a roll that everyone shares.
- **Something exciting every few seconds.** Every swipe gets an instant reaction, and every run builds to the scale. The moments are listed in `game_design.md` section 1.
- **The bag's weight is a secret until the scale.** Nothing on screen gives it away sooner.
- **Fun pulls people back, never pressure.** No streaks to lose, nagging, waiting timers or anything to buy.
- **Moving Day is a tutorial, and it can always be skipped.** The dice are never locked.
- **Anyone can play anyone.** Friends, couples, flatmates. Nobody picks a side.
- **18+ items are opt-in.** They appear only after an age check on the first visit and only with spicy mode on. They are cheeky couples' items, never explicit pictures and never dangerous or threatening. A code that contains one asks the receiver to confirm their age first.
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
| `packs/spicy.md` | 18+ items, used only in spicy mode | Owner. Kiro may fix typos |
| `packs/singapore.md`, `packs/aussie.md`, `packs/aussie_asian.md` | The three versions of the game's content | Owner. Kiro may fix typos |

If two files disagree, this one wins, then `game_design.md`.

## Choosing the highest-leverage next step

Take the first of these that applies:

1. Something that used to work is broken. Fix it.
2. Two people cannot yet get from link to comparison. Do the next task on that path.
3. The current phase in `roadmap.md` has an unmet exit check. Do the task that meets it.
4. Otherwise, take the top open task in `tasks.md`.

A rough version of a whole step beats a polished part of one.
