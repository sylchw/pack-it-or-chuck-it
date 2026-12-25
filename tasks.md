# Tasks

## Owner settings

```
ACTIVE_PACK: singapore
```

Set this to `singapore` or `aussie` (`aussie_asian` is retired to `packs/retired/`). Everything before task 1.13 can be built without it.

## Loop rules

1. Read `north_star.md`, then this file. Read the parts of `game_design.md` and `packs/` that the step needs.
2. Pick **one** step using "Choosing the highest-leverage next step" in `north_star.md`. If a task is too big for one loop, split it here and do the first part.
3. A task is done only when its "Done when" is true and `npm run check` passes. Then tick it and add one line to the log.
4. Commit locally after each finished step. Never push, publish, create accounts or spend money.
5. Do not change a rule or number in `game_design.md` or an item in `packs/`. Write the suggestion under "Proposals" and carry on.
6. **Blockers:** if stuck, check the Blockers list first. If it is already there, do not post it again. If it is new, add it once, then do a different unblocked task.
7. **Stopping:** create the stop file named in your prompt when Phase 5 has only owner tasks left, or when every open task is blocked. Say which one in the log.

## Phase 1: Moving Day is playable

- [x] **1.1 Project setup.** TypeScript, Vite, Vitest and Playwright in a local git repo. *Done when:* `npm run dev` shows a page, and `npm run check` runs type checks, tests and the build.
- [x] **1.2 Pixel stage.** The 180×320 canvas, scaled by whole device pixels and centred, with touch and mouse positions converted to stage positions. *Done when:* a test pattern is sharp at 360, 390 and 1440 wide.
- [x] **1.3 Pixel font.** 5×7 letters, digits and punctuation, with wrapping. *Done when:* the longest name and line in `packs/` fit on the stage.
- [x] **1.4 Content loader.** Read the tables in `packs/*.md` during the build and check them against `game_design.md` section 11. *Done when:* all four files load, and a deliberately broken copy fails with a message naming the item.
- [x] **1.5 Scoring.** Both judges, all four rows of the scoring table, the gap, "pack like" percentage and verdict rules. *Done when:* tests cover both worked examples and every verdict rule.
- [x] **1.6 Seeded shuffle.** mulberry32 and the Moving Day draw order. *Done when:* a test shows the same seed gives the same order, and different seeds do not.
- [x] **1.7 Swipe controls.** Swipe, mouse drag, arrow keys and three buttons, with the 250 ms guard. *Done when:* each method can perform PACK, KEEP and THROW.
- [x] **1.8 First pictures.** The 8 shared Moving Day items, both judges with three faces, and a sprite sheet page at `/?sheet`. *Done when:* the sheet shows every picture with its id, and missing ones show a clear placeholder.
- [x] **1.9 Round loop.** One item at a time, countdown, time-out counts as KEEP, then on to results. *Done when:* a run completes with a mix of swipes and time-outs.
- [x] **1.10 Swipe feedback.** The item flies off, a different sound for each action, judges' faces react, and a short buzz where phones allow it. Includes a mute button. *Done when:* it all starts within 100 ms of a swipe, and no numbers show during a run.
- [x] **1.11 Results screen.** The full screen in `game_design.md` section 8, without the animated reveal or stamps. *Done when:* the gap is the biggest text, and nothing is cut off at 360px wide.
- [x] **1.12 Title, player pick and tutorial.** The name, player buttons, and the coaching in `game_design.md` section 1, with no timer on the first 3 items. *Done when:* a new player reaches the first item in three taps or fewer, and any swipe is accepted during coaching.
- [x] **1.13 Chosen pack's Moving Day.** The 4 pack items with pictures, plus its setup line, action labels, moments and verdict titles. *Needs:* `ACTIVE_PACK`. *Done when:* the deck has 12 items.
- [x] **1.14 Phase 1 playthrough.** An automated run at 390×844 and 1440×900 that saves screenshots to `playtest/`, which git ignores. *Done when:* it passes, and the Phase 1 exit checks are ticked.

## Phase 2: Couples can compare

- [x] **2.1 Codes.** Write and read scenario and result codes. *Done when:* 1,000 random runs survive a round trip with the same scores, and at least 90% of single-character mistakes in scenario codes are caught.
- [x] **2.2 Opening a link.** Player pick, hint, then the shared scenario, with a "locked until you finish" notice. *Done when:* the partner's result appears nowhere on screen before the end.
- [x] **2.3 Head-to-head.** Everything in `game_design.md` section 10, with arguments flipping over one at a time. *Done when:* it reads correctly for him and her, two hims, two hers and just judge me.
- [x] **2.4 Send to partner.** The phone's share menu where it exists, otherwise copy the link, with the 7-character code always visible. *Done when:* both routes work.
- [x] **2.5 Send it back.** The link holding both results. *Done when:* the first player sees the same head-to-head without replaying.
- [x] **2.6 Enter a code.** A title screen button and input, with both error messages. *Done when:* lower case and O/0 or I/1 mix-ups still work.
- [x] **2.7 Two-player playthrough.** An automated run with two separate browser sessions. *Done when:* it goes from link to head-to-head and back, and the Phase 2 exit checks are ticked.

## Phase 3: Dice, the scale and the airport floor

- [x] **3.1 Scenario roll.** Destination, length, bag, trip tags, overrides and the golden roll draw. *Done when:* tests cover `hot`, `cold`, `domestic`, `short` and `long`, and about 1 roll in 10 is golden.
- [x] **3.2 Dealing.** The five groups and gold item picks in `game_design.md` section 6. *Done when:* every destination and length in all three packs can deal 20 items.
- [x] **3.3 Balance test, gaps.** The simulated players in `game_design.md` section 12. *Done when:* all three packs meet the "no cards" and Moving Day rows.
- [x] **3.4 Dice screen and skip.** Three dice tumble and land, then show the trip in one sentence. Add **Skip to the dice** to the title and the tutorial, with the swipe hint for new players. *Done when:* there is no way to choose or reroll, and a first-time visitor can reach the dice without playing Moving Day.
- [x] **3.5 Secret weight.** The bag type shows, and the bag gets fatter with each packed item. *Done when:* a test confirms no weight, total or warning appears before the scale.
- [x] **3.6 The scale.** The climb, the wobble, and the `clear`, `over` and `perfect` results. *Done when:* it takes 5 seconds or less, and tests cover exactly on, just under and just over the limit.
- [x] **3.7 Airport floor.** The 10-second round. Weights stay hidden until an item is dumped, and staff remove items if time runs out. *Done when:* dumped items score as THROW and the shared code reproduces them.
- [x] **3.8 Core pictures, part 1.** The first 20 items in `packs/core_items.md`. *Done when:* none show placeholders.
- [x] **3.9 Core pictures, part 2.** The rest of the core items. *Done when:* none show placeholders.
- [x] **3.10 Chosen pack's pictures.** *Needs:* `ACTIVE_PACK`. *Done when:* the pack has no placeholders.
- [x] **3.11 Dice playthrough.** An automated run through roll, scale, floor, results and head-to-head. *Done when:* it passes in Chromium and WebKit with identical deals, and the Phase 3 exit checks are ticked.

## Phase 4: Rushes and rewards

- [x] **4.1 Meter and streaks.** The timing table, streak doubling and rising notes. *Done when:* tests cover each time band, the card limits, and a streak starting and breaking.
- [x] **4.2 Taxi rush.** The last 5 trip items and last 3 Moving Day items. *Done when:* the timer drops to 2.5 s, points double, and a streak during the rush does not double them again.
- [x] **4.3 Bonus cards.** The seeded draw, the card pop-up and cards held in hand. *Done when:* two players with the same code are offered the same cards, and the pop-up takes 0.8 s or less.
- [x] **4.4 Cards at the scale.** `pocket`, `wear` and `allowance` played one at a time, only while the bag is over. *Done when:* each has a test, and the `saved` line shows when a card rescues the bag.
- [x] **4.5 Gold items.** Shimmer, "COUNTS DOUBLE", double scoring and the golden dice. *Done when:* a golden code gives the same 4 gold items on another device.
- [x] **4.6 Score reveal.** The five steps in `game_design.md` section 8, including `forgive` cards. *Done when:* it takes 6 seconds or less, and a tap jumps to the end.
- [x] **4.7 Instant next round.** *Done when:* an automated test measures 5 seconds or less from Roll again to the first item.
- [x] **4.8 Passport stamps.** The 18 stamps, a page to view them, and the results screen notice. *Done when:* they survive a reload, and the game still works with browser storage turned off.
- [x] **4.9 Balance test, cards.** The rest of `game_design.md` section 12. *Done when:* every row passes for all three packs.
- [x] **4.10 Phase 4 playthrough.** *Done when:* a fast run and a slow run both pass, and the Phase 4 exit checks are ticked.

## Phase 5: Ready for creators

- [x] **5.1 Share card.** A 1080×1920 picture of the result or head-to-head, saved or shared. *Done when:* the gap, both scores, one argument and the game's address are readable at thumbnail size.
- [x] **5.2 Sound pass.** Simple music that speeds up in the rush, plus any moment in `game_design.md` section 1 still without a sound. *Done when:* every moment has one, and the mute setting survives a reload.
- [x] **5.3 Today's trip.** The title button and daily seed in `game_design.md` section 13. *Done when:* tests in two time zones give the same trip, and it changes at midnight in Singapore.
- [x] **5.4 Link preview.** Title, description and the build-generated picture. *Done when:* the built page has all three and the repo still has no image files.
- [x] **5.5 Comfort pass.** Reduced motion, no colour-only meaning, full keyboard play. *Done when:* an automated keyboard-only run passes.
- [x] **5.6 Launch rules check.** Tests for no image, audio or font files in the repo, and no outside network requests. *Done when:* both are part of `npm run check`.
- [x] **5.7 Publishing guide.** A short `README.md`: run it, change a joke, publish the static folder. *Done when:* every command in it has been run.

### Redesign: friends compare (do these first)

From the owner on 2026-12-24. The rules are in `game_design.md` section 0. These change scores, deals and codes on purpose, so old codes stop opening.

- [x] **7.1 Codes v2.** Content version 2, the spicy flag, a 23-bit seed. *Done when:* 1,000 random v2 codes round-trip, a v1 code shows the older-version message, and 90% of single-character mistakes are still caught.
- [x] **7.2 No judges in play.** Remove the judge faces and the player pick. Each swipe still gets an instant reaction: fly-off, sound, buzz and a short word such as "Packed!". Jokes show without a speaker. *Done when:* no "HIM" or "HER" text or judge picture appears from the title to the end of a run, and swipe feedback still starts within 100 ms.
- [x] **7.3 Solo results without a score.** The screen in section 0. *Done when:* no score, gap or percentage shows, nothing is cut off at 360 px, and Send to a friend is the main button.
- [x] **7.4 The comparison.** Similarity, its label, both-packed and both-chucked counts, the arguments flipping one at a time, `forgive` cards, You and Them labels, the share card and the sent-back link. *Done when:* tests cover the scoring rules and every label band, and a two-player Playwright run goes from link to comparison and back.
- [x] **7.5 Backpack only.** The new bag face, its 2 kg start and the vacuum rule for clothes. *Done when:* tests cover the half-weight rule and the dice can land it, and its trips reach the scale and floor.
- [x] **7.6 Spicy mode.** Age check on the first visit, the switch, `packs/spicy.md`, the dealing rule and the receiver's check. *Done when:* spicy items never appear with spicy mode off or in Moving Day, about 1 spicy trip in 3 has one, and a spicy code on a new phone asks the age question first.
- [x] **7.7 More and fairer items.** Rewrite any joke that relies on gender ("He will borrow mine") so it is about the habit, and add at least 12 new core items across more kinds of things, such as a safety whistle, each with a joke and a picture. *Done when:* the content checks pass and no line or name mentions he, she, him, her, husband or wife.
- [x] **7.8 Balance test v2.** The similarity rows in section 0. *Done when:* every row passes for all three packs, including the backpack floor rate.
- [x] **7.9 Tutorial and stamps.** The new tutorial card, and the four similarity stamps plus Twins in place of the verdict stamps. *Done when:* the card fits at 360 px and all 18 stamps can be earned.
- [x] **7.10 Redesign playthrough.** Two players, Chromium and WebKit, a spicy code on a fresh phone. *Done when:* link to comparison takes under 3 minutes and the north star launch items are measured again.

### Beta test fixes

From a phone-sized playtest (375×812) on 2026-12-24. Do these in order, before going back to the owner tasks. None of them changes a score, a weight or a deal, so old codes must still open.

- [x] **5.12 Fast swipes must not skip the scale.** `src/scenes/scale.ts` accepts every tap and swipe, so leftover rush swipes jump to the end and then dismiss it. On the scale, ignore swipes and arrow keys completely, and ignore taps for the first 0.8 s. On the airport floor, ignore taps for the first 250 ms, because a dump cannot be undone. *Done when:* a Playwright run that keeps swiping every 150 ms after the last item still shows the settled weight and the verdict line, a later tap still skips, and keyboard-only play still works.
- [x] **5.13 A way back to the title.** Add a small Home button to the results and head-to-head screens. **Roll again** and **Send to partner** stay the main buttons. *Done when:* Passport and Today's trip can be reached after a round without reloading, by touch, mouse and keyboard, and nothing is cut off at 360 px wide.
- [x] **5.14 Text that spills over.** The rush banner's second line runs onto the item (`src/scenes/play.ts`, the 27 px band), and long stamp names leave their passport boxes (`src/scenes/passport.ts`). *Done when:* a test measures every rush line and every stamp name in all three packs and they fit inside their boxes.
- [x] **5.15 A joke on every swipe.** Only 3 of a trip's 20 jokes are ever seen. After each swipe, show that item's line beside the judge who says it. Keep it up until the next swipe or for 1.5 s, whichever comes first. *Done when:* a Playwright trip sees a line after every swipe, the next item is never delayed or covered, no score or weight appears, and time-outs show a line too.
- [x] **5.16 Keep the trip on screen.** Show the destination and length, such as "Korea in winter, 10 days", during the swipes and on the airport floor. *Done when:* every destination in all three packs fits on one line beside the bag type, and nothing hints at the weight.
- [x] **5.17 Say what bonus cards do.** "Partner act blur, never see" does not explain itself. Add one plain line for each effect: `pocket` "One small item weighs nothing", `wear` "Your heaviest clothes weigh nothing", `allowance` "A higher weight limit", `forgive` "Hides your biggest disagreement". Show it on the card pop-up and again when the card is played. *Done when:* all four show in both places, with no numbers during the swipes, and the pop-up still takes 0.8 s or less.
- [x] **5.18 Stamp clues.** Tapping a "???" stamp shows how to earn it. The `how` text exists in `src/stamps.ts` but is never shown. The five verdict stamps all say "Get this verdict", so write a real clue for each, such as "Please both judges". *Done when:* all 18 stamps have a useful clue, reachable by touch and keyboard, and the locked name stays hidden.
- [x] **5.19 Today's trip feels like today's.** Label it "Today's trip" and the date on the dice, results and share card. Save the first finished result for the day on the phone, and show it on the title button, such as "Today: packed" or, once compared, "Today: 72% alike". It can still be replayed. *Done when:* the label and saved result survive a reload and clear at midnight in Singapore. Do not add a countdown or a streak, because `north_star.md` rules both out.
- [x] **5.20 The second player sees their own result first.** After a shared link, the game jumps straight to the couple gap (`done` in `src/game.ts`), although `game_design.md` section 1 promises the score reveal on every run. *Done when:* the second player gets the full reveal, then one button opens the head-to-head, and link to head-to-head still takes under 3 minutes.
- [ ] ~~**5.21 A best score to beat.**~~ Superseded by the redesign (section 0): there is no solo score.

### Owner tasks

- [x] **5.8** Choose a web host and publish the site.
- [ ] **5.9** Open a link inside the Instagram and TikTok apps on a real phone. Checklist (simulated versions pass in `e2e/inApp.spec.ts`; the real phone is still the test):
  - Send yourself a game link in an Instagram DM and a TikTok DM, then tap it so it opens inside the app.
  - The age question shows, then the title or the swipe hint. Nothing is cut off at the top or bottom.
  - Swipe down (KEEP) several times: the page must not scroll, refresh or close. Swipe right and left near the screen edges: the app must not go back.
  - Sound plays after the first tap (check the ringer switch is on).
  - Play to the results and tap Send to a friend. Note whether a share menu opens, the link is copied, or only "Code: XXXXXXX" shows.
  - Close the app, reopen the same link: the passport and settings may be gone in an in-app browser; the game must still work.
  - Note the phone, OS version and app version under "Playtest notes".
- [ ] **5.10** Have locals read the jokes in the chosen pack.
- [ ] **5.11** Watch three couples play. Under "Playtest notes", write what they argued about and whether they rolled again without being asked.
- [ ] **5.22** Mark proposals P1 to P5 "Accepted" or "Rejected" under "Proposals". P1 matters most.

## Phase 6: The other two packs

Do not start until the owner names a pack here.

- [ ] **6.1 Second pack.** Moving Day, items, pictures, bonuses and verdicts. *Done when:* the Phase 6 exit checks are met.
- [ ] **6.2 Third pack.** Same again.

## Blockers

| Id | Date | What is needed | From whom | Resolved |
|---|---|---|---|---|

## Proposals

Suggested changes to rules, numbers or items, for the owner to accept or reject.

- **Balance, "pack everything" (section 12).** Scored as swiped, packing everything averages 14 to 15 (HIM) and 21 to 24 (HER), well under 35. If the airport floor runs (staff remove the heaviest items, which then score as THROW), aussie_asian HIM rises to 38, over the 35 cap; singapore and aussie stay at 32. The test currently scores the row as swiped, which matches the design's simulated -34 to 24 range. If the row should include the floor, consider lowering a heavy HIM-need item in `packs/aussie_asian.md` or the 30 kg bag's basics.

From the beta test on 2026-12-24. "Simulated" means the section 12 players on the Singapore pack, over 8,000 trips.

- **P1. More items (`packs/`).** Awaiting owner. The trip pool has 57 items, and simulated players meet about 20, 13, 8, 5 and 3 new ones in their first five trips. Add 24 or more, spread over the five deal groups, each with a joke and a picture. This raises the content version, so codes shared before then stop opening. *Suggest: accept, and do it before sharing the site widely.*
- **P2. More verdict titles (section 8).** Awaiting owner. HIS and HERS cover 88% of simulated trips. Give each a second title for a lead of 80 or more. That would split the 88% into about 55% and 33%. Stamps would not change. *Suggest: accept.*
- **P3. A fairer "You pack 78% like HIM" (section 8).** Awaiting owner. Time-outs count as KEEP, so a run with 19 of 20 timed out said "100% like HER" beside a HER score of -8. Leave out items that timed out, and hide the line if fewer than 5 are left. *Suggest: accept.*
- **P4. A goal for each trip (section 5).** Awaiting owner. The dice land a goal, such as "Get HER above 80" or "Keep the gap under 20", the same for everyone with that code. Draw it last, so old codes keep their items. Simulated players score a median of 82 with their own judge, so 80 is about an even chance. *Suggest: decide after 5.21 has been played, because a best score may be enough.*
- **P5. Players choose when to use a bonus card (sections 7 and 9).** Awaiting owner. The result code has no room for the choice, so the head-to-head could not replay the weigh-in without a longer code. *Suggest: reject for now. 5.17 fixes most of the confusion.*

## Playtest notes

## Log

Newest first: date, task, what changed.

- 2026-12-25, 5.9 prep (not ticked, needs a real phone): hardened the page for in-app browsers. The page no longer scrolls, bounces or pulls to refresh on a swipe that starts outside the canvas (`overscroll-behavior: none` on the page and a non-passive touchmove block), which matters most for swipe-down KEEP inside Instagram and TikTok. New `e2e/inApp.spec.ts` opens a shared link with the Instagram and TikTok iPhone user agents, no share menu and no clipboard, plays Moving Day by real touch swipes with no scroll and no timeouts, and checks Send falls back to showing the code. A real-phone checklist is under 5.9.

- 2026-12-25, STOP: Beta tasks 5.12 to 5.20 and redesign tasks 7.1 to 7.10 are done and published. The only open tasks are the owner's (5.9 real-phone in-app browsers, 5.10 locals read the jokes, 5.11 watch three couples play, 5.22 decide P1 to P5), and Phase 6 needs the Phase 5 exit checks, so the loop stops here (STOP created). Note: the full browser run is slow on a busy machine; `npx playwright test --workers=2` passed all 92 tests in 6 minutes.

- 2026-12-25, 5.19: Today's trip feels like today's. A roll whose seed is today's (from the title or a friend's link) shows TODAY'S TRIP and the Singapore date on the dice, "Today's trip, 25 Dec" on the results and as the share card's label. The first finished result is saved per pack and per Singapore day; the title button then reads "Today: packed", and once compared "Today: 72% alike" (or "Today: twins" at 100%). It can still be replayed, and there is no countdown or streak. The title row was rebalanced so the longest label fits ("Enter code"). Unit tests cover the date label across Singapore midnight and every button label's width; Playwright plays today's trip with a fixed clock, sees the labels, reloads to "Today: packed", then moves the clock past midnight in Singapore and sees it clear.

- 2026-12-25, 5.20: The second player sees their own result first. After a shared link, the second player now gets the full results reveal (fate, counts, three of their swipes) with "You have both packed this trip now." and one main button, **How alike are we?**, which opens the comparison. Their stamp notice moves to the comparison so it shows once. Playwright: every two-player run goes through the results screen and the button; link to comparison is 28 s on a 360 px touch phone and 12 s for a spicy link on a fresh phone (target under 3 minutes).

- 2026-12-25, 5.18 and owner fixes. Stamp clues: tapping a "???" on the passport opens a HOW TO EARN IT panel with the stamp's clue, tapping again closes it, owned stamps open nothing, and every cell is reachable by keyboard. Destination clues describe the trip without naming it ("Roll a hot trip by road or ferry", "Roll a cold trip abroad"); the verdict clues went with the verdict stamps in 7.9. Unit tests: every clue in both packs fits its panel and no destination clue names its stamp; tapping opens, closes and ignores owned stamps. Scale overlap: after packing, a played card's lines ran into the "Alamak" over line; the bag and readout moved up 50 px and the card lines and verdict now have fixed bands, checked for every card in both packs. Spicy: every spicy deal now has at least one adult toy (tagged `toy` in `packs/spicy.md`) and half the time one other spicy item too, both in place of wants; tested over 3,000 seeds per pack.

- 2026-12-25, owner request: spicy items at least every other game. Measured first: on its own the seed rule gave a spicy item in 33% to 34% of games, 44% of game pairs had none, and a new player's first game had none. Now a phone with spicy on chooses its roll (`src/rules/spicySeed.ts`): if the last game had no spicy item, or this is the first since spicy was turned on, it draws seeds until the deal has one. Unit test over 200 simulated players and 10 games each in both packs: every first game has one, no two games in a row go without, and at least half have one. Playwright checks a brand-new phone's first spicy roll deals a spicy item. Today's trip and Moving Day are unchanged.

- 2026-12-25, 5.17: Bonus cards say what they do. Each effect has one plain line with no numbers (`src/rules/cardText.ts`): pocket "One small item weighs nothing", wear "Your heaviest clothes weigh nothing", allowance "A higher weight limit" ("Room for more bags" on ride trips), forgive "Hides your biggest disagreement". It shows under the card's text on the pop-up (the card is taller; the pop-up still lasts 0.8 s), again on the scale or boot when the card is played (the verdict moved down 4 px to make room), and on the comparison as "Forgive card: hides your biggest disagreement." when a forgive card was used. Tests: every card text and effect fits the pop-up in both packs, plane and ride; every scale card's lines stay above the verdict; Playwright reads the effect on a real pop-up. Also checked sound on request: `e2e/sound.spec.ts` plays Moving Day through a silenced analyser and sees 24 tones, a peak of 0.55 and a running audio context in Chromium and WebKit.

- 2026-12-25, owner request: ride trips, more items and destinations, a country picker. Destinations tagged `ride` (road or ferry) roll a ride-hail car instead of a bag: 2, 3 or 5 bags at 5 kg a bag. The scale becomes THE BOOT with a bag count and a carry rating (Light, Heavy, Back-breaker); over the limit the floor becomes the KERBSIDE with the driver's lines. Each pack now has 8 destinations: Singapore adds Malacca by coach (ride) and Perth, and Batam is a ride; Aussie adds a Byron Bay road trip and the Spirit of Tasmania (both rides). New items: 20 core, 4 Singapore, 6 Aussie, all with pictures, and every Aussie item now has a picture. The title's From: button switches between Singapore and Aussie and is remembered. Aussie-Asian is retired to `packs/retired/`. Basics went up to keep the weight rows (section 7 table), the passport has 20 stamps in a tighter grid, and `CONTENT_VERSION` is 4. New Playwright test plays a ride trip to the boot and kerbside in both packs and switches the country.

- 2026-12-25, owner request: nine adult toys and accessories added to `packs/spicy.md`, each its own type with a joke and a non-explicit picture: wand massager, bullet vibrator, couples' vibrator, vibrating ring, remote-control egg, silicone dildo, jewelled plug, travel-size lube and toy cleaner spray (21 spicy items in all). Spicy jokes now go through the bubble-fit test. Plain codes deal exactly as before; spicy codes made before this change can draw a different spicy item.

- 2026-12-25, owner requests: (1) The tutorial's three taught swipes now dim the screen except the item and its button, stream two big yellow arrows the way to swipe, drag the item further with a larger hand, flash the button, and write SWIPE RIGHT / DOWN / LEFT with "to pack it" (keep, chuck) in large text above the buttons; reduced motion holds it still. (2) No value is tied to a gender any more. Every HIM/HER column in the five pack files is now **Need** (one agreed value) and **Split** (`yes` when people often disagree); overrides read like `cold 10` or `long 10 split`. Converted mechanically: agreed items take the average rounded to even, split items take the wanting side's value. Deals now take 7 shared needs, 8 split items, 3 wants and 2 home items; gold comes from split items. The old judge scoring, the judge faces, the player pick and the verdict titles are deleted; results picks use only the player's own swipes; the link preview says "How alike do you pack?". Simulated players get a random taste per split item: opposite tastes 57% to 60% per destination, shared taste 80%. Basics moved to 13 kg (20 kg bag), 23 kg (30 kg) and 2.7 kg (backpack) to keep the weight rows; `CONTENT_VERSION` is 3, so earlier codes show the older-version message. Browser tests read `PW_PORT` for the dev server port.

- 2026-12-25, 7.10: Redesign playthrough, and the launch items measured again. (1) Link to comparison: a second player on a 360 px touch phone takes 31 s; a fresh phone opening an adult's spicy link answers the age question and reaches the comparison in 11 s in both Chromium and WebKit (target under 3 min). (2) The same five codes deal the same 20 items in the same order in Chromium and WebKit. (3) Simulated style A against style B averages 56% to 59% in every destination of every pack, same style 80% (section 12). (4) Full play by mouse at 360×640 and 1440×900, by touch and by keyboard still passes. (5) `npm run check` still fails on asset files and outside requests; none found. (6) Share cards: the comparison card reads "ALIKE 74% Same wavelength" with the worst argument; the solo card's big word on Moving Day is just "DONE", which is worth watching in the first playtests. (7) Roll again to first item: 3.3 s (target 5). (8) Is the owner's. The new phase3 test checks the comparison text has no HIM, HER, judge or score.

- 2026-12-25, 7.9: Tutorial and stamps. The five verdict stamps are gone; the comparison screen now earns one of Pack separately, Healthy debate, Same wavelength or Same suitcase, plus Twins at 100%, still 18 stamps per pack. Solo rounds earn only destination and special stamps, and the second player's round stamps and comparison stamp share one notice. Unit tests: every band edge, Twins, and that all 18 stamps in all three packs can be earned. Playwright: the two-player link run earns a similarity stamp with a notice, the solo stamp run earns Hands of lightning, and the HOW IT WORKS card fits a 360×640 phone with every line inside the stage.

- 2026-12-25, 7.8: Balance test v2. `simPair` in `src/rules/simulate.ts` deals one trip to two simulated players (80% their own style, the floor dumping what their style values least per kg) and scores them with the real comparison. The gap rows are gone; the new rows, all passing in all three packs: style A against style B 56% to 59% in every destination (35% to 65% needed), same style 80% (75% needed). The weight rows now keep 20/30 kg apart from the backpack, which has its own floor row: 37% to 50% (35% to 65% needed) after raising what is already in it from 2 kg to 2.5 kg, since the Aussie pack sat at 32%. Section 12 of `game_design.md` holds the new table.

- 2026-12-25, 7.7: More and fairer items. Every joke line in all four packs lost its HIM:/HER: prefix, and the lines that leaned on gender now joke about the habit ("Someone always borrows one by day two."); one Aussie bonus card and one Aussie-Asian moment were reworded the same way. 12 new core items with jokes and pictures (`src/art/core3.ts`): earplugs, zip-lock bags, steel water bottle, padlock, safety whistle, duct tape, head torch, sewing kit, rain poncho, travel notebook, playing cards and flip-flops, spread across both-need, style A, style B and both-want. The new items are light, so to keep the weight rows passing the bag basics went up: 7 kg bag 1 kg to 2 kg, 20 kg 12 to 12.5 kg, 30 kg 22 to 22.5 kg (`game_design.md` updated; scale test fixtures moved by the same amounts). A content test fails the build if any name or line says he, she, him, her, his, hers, husband or wife.

- 2026-12-25, 7.6: Spicy mode. The first visit asks "Are you 18 or older?"; Yes then asks "Turn on spicy items?" (Yes / Not now), No keeps spicy off, and both answers are saved on the phone (in memory for the visit when storage is off). Adults get a Spicy: on/off switch on the title. Dice trips rolled with spicy on carry the code's spicy flag; Today's trip and Moving Day never do. `packs/spicy.md` holds 12 cheeky couples' items with jokes and pictures (`src/art/spicy.ts`); the build checks they are wants for both styles, have no overrides and no clashing ids. On a spicy code, 1 trip in 3 (drawn last from the seed, so the rest of the deal is unchanged) swaps one "want" item for a spicy one. A spicy code on a phone that has not confirmed 18+ asks the age first, and No shows "This trip has an 18+ item. Ask for a different code." then the title. Speaker prefixes on lines are now optional. Unit tests: no spicy items without the flag or in Moving Day, a 29% to 38% rate in all three packs, only a want replaced, every spicy item dealable, no explicit or gendered words. Playwright: the first-visit questions, the switch and the code flag, No hiding the switch, and a spicy code on a fresh phone both refused and played to its spicy item. Test phones start with the age answered No.

- 2026-12-24, 7.5: Backpack only. The bag die is now 7 kg, backpack only, 20, 20, 20, 30 kg. The backpack has a 7 kg limit, starts with 2 kg, and its vacuum pump makes every `cloth` item count half its weight (rounded down to whole tenths) in the deal. The dice say "Backpack only", the trip sentence says "backpack only" and the bag shows "Backpack" during the swipes. Light traveller can be earned with either small bag. Unit tests cover the limit, the start weight, the half-weight rule, a 1-in-6 landing rate, and that backpack trips can pass and go to the floor; Playwright plays a backpack code to the airport floor. The full balance check is in 7.8.

- 2026-12-24, 7.4: The comparison. Each item scores 1 for the same final swipe, ½ when one of them kept it and 0 for packed against chucked (a dump counts as chucked, gold counts twice); similarity is the biggest text with its label (Pack separately, Healthy debate, Same wavelength, Same suitcase), then "Both packed N, chucked N.", then up to five disagreements that flip one at a time, worst last, each with both swipes and the item's joke. Forgive cards turn the biggest disagreements into matches. The second player sees You for themselves and Them for the first player; the sent-back link swaps them. The comparison share card shows the similarity, label, pictures of the disputed items and the worst argument. Unit tests cover the scoring, every band, gold, forgive cards, the order and the wording; the two-player Playwright runs go from link to comparison and back with matching similarity.

- 2026-12-24, 7.3: Solo results with no score: the bag's fate word (CLEAR, SAVED, PERFECT, OVER, or DONE for Moving Day) with the pack's line, packed/kept/chucked counts, the three swipes most likely to split two people with their jokes, "Send this trip to a friend to see how alike you pack.", and Send to a friend (main, with the code), Roll again, Save card and Home. The short reveal stamps the fate in 0.6 s. The solo share card shows the fate, the trip, three item pictures, the counts and a joke. Unit tests check nothing is cut off with the longest Moving Day text and that no score, gap, percentage or judge appears; all 80 Playwright tests pass.

- 2026-12-24, 7.2: No judges in play. The judge faces and the Him/Her/Just judge me pick are gone; links go straight to the swipe hint (with the locked notice) or the trip. Each swipe still gets the fly-off, sound and buzz, plus a big "PACKED!", "KEPT" or "CHUCKED!" word for 0.4 s; jokes show in a plain bubble with no speaker; the title shows a passport, golf clubs and skincare instead of judges; the tutorial card now explains there is no score until a friend plays. Playwright checks no HIM, HER or judge text on the title, during a 20-item trip or in Moving Day, and feedback still starts within 100 ms. Head-to-head labels read PLAYER 1 and PLAYER 2 until 7.4.

- 2026-12-24, 7.1: Codes v2: content version 2, seeds are 23 bits and the freed bit is the spicy flag (optional on `Scenario`, decoded only when set). Tests round-trip 1,000 random spicy codes and the 0 and max seeds, refuse a real v1 code with the older-version message, and still catch 97.2% of single-character mistakes. Today's trip seed is now the first 23 bits.

- 2026-12-24, redesign (owner request): No HIM/HER judges or solo score; two players see how similar their priorities are. Added an 18+ spicy mode and a backpack-only bag. Rewrote `north_star.md`, added `game_design.md` section 0, added tasks 7.1 to 7.10 ahead of the beta tasks, adjusted 5.17 and 5.19 and superseded 5.21.
- 2026-12-24, tutorial (owner request): The first three Moving Day items now show a hand dragging the item right, down and left, with a dotted trail, an arrow and the matching button outlined; reduced motion shows it still. After those three swipes, item 4 waits with no timer behind a "How the judges score" card (pack needs, chuck wants, keep is half, home things stay home, the gap) that marks the player's own three swipes HIM+/- and HER+/-, with no numbers; the next swipe closes it. Unit tests cover the motion and the card's fit; Playwright checks the three demos move, reduced motion holds still, and the card waits 6 s without a time-out. The round test's time-out moved from item 4 to item 5.

- 2026-12-24, 5.16: The trip, such as "Bali, 1 week", now shows under the item name during every swipe (the bag type stays under the bag) and under the title on the airport floor. A unit test fits every destination and length in all three packs on one line with no weight text (longest is "Hong Kong with family, 5 days" at 173 px); Playwright reads the trip line and the bag type on each of 19 swipes and on the floor. Test fixes: the slow Phase 4 run waits out the floor tap guard and allows 12 s to reach the verdict under load (the 5 s scale limit is still measured in scale.spec), and the head-to-head flip test no longer requires a couple gap above 50.

- 2026-12-24, 5.15: After every swipe and every time-out, the item's joke shows in a bubble just above the next item with a tail towards the judge who says it, for 1.5 s or until the next swipe. On the swipe that starts the rush it shows once the 0.8 s TAXI RUSH! banner clears. A unit test fits every joke in all three packs between the judges and the item; a Playwright trip with a time-out checks each item's own joke is on screen after each of its 20 swipes, above the next item, with no weight or score text and feedback still under 100 ms. The no-numbers and secret-weight tests now allow item jokes, which are fixed pack text.

- 2026-12-24, 5.14: The rush banner now grows upwards from just above the item, so a two-line rush line no longer runs onto it; passport stamp names are wrapped and placed to stay inside their border. A unit test measures every `rush_trip` and `rush_home` line and every stamp name in all three packs against their boxes, and the rush Playwright run reads the drawn banner text and finds it all above the item.

- 2026-12-24, 5.13: A small Home button sits beside Roll again and Save card on the results and head-to-head screens (Send to partner and Roll again stay the main buttons). Playwright at 360×640 goes from results to the title, Passport and Today's trip by touch, mouse and keyboard, and from a head-to-head link to Passport by touch; screenshots show nothing cut off.

- 2026-12-24, 5.12: The scale now ignores swipes and arrow keys and ignores taps for its first 0.8 s; the airport floor ignores taps for its first 250 ms. A Playwright run that keeps swiping every 150 ms after the last item still shows the settled weight and the OVER/UNDER verdict, a tap after 0.8 s still skips to the verdict, and the keyboard-only run still passes (Enter after 0.8 s). Older tests that tapped the scale at once now use a shared `skipScale` helper.

- 2026-12-24, beta test: At the owner's request, added tasks 5.12 to 5.22 and proposals P1 to P5 from a phone-sized playtest. No game code changed.

- 2026-12-23, 5.8: At the owner's request, published to GitHub Pages at https://sylchw.github.io/pack-it-or-chuck-it/ from a `gh-pages` branch holding only the `SITE_URL=https://sylchw.github.io/pack-it-or-chuck-it/ npm run build` output (build of develop 84fe3a0). The live page loads the title with no errors and serves preview.png.
- 2026-12-23, launch checks and STOP: Measured the launch items. A second player on a 360 px touch phone goes from the link to the head-to-head in 28 s (target under 3 min); the whole trip plays by mouse at 360×640 and 1440×900, by touch, and by keyboard only; the same codes deal identically in Chromium and WebKit; the balance test averages 61 or more per destination (target 50); `npm run check` fails on asset files and outside requests; the share card was read at thumbnail size; Roll again to first item is 3.3 s (target 5). Stamp notices shortened to fit. Phase 5 exit checks ticked where seen working; the chat-app preview, sound by ear and in-app browsers need the owner's published site and phone. Only owner tasks are left in Phase 5, so the loop stops here (STOP created, loop rule 7).

- 2026-12-23, 5.7: README.md: run it, change a joke, publish the static folder. Every command was run: `npm install`, `npm run dev` (pages `/?sheet` and `/?font` load), `npx playwright install chromium webkit`, `npm run check`, `npm run e2e`, `npx vitest run tests/content.test.ts` (after editing and restoring the golf joke), `SITE_URL=https://example.com/ npm run build` (absolute og:image) and `npm run preview` (page and preview.png load).

- 2026-12-23, 5.2: Sound pass: a simple looping bass-and-lead tune during runs that plays half again as fast in the rush, plus new sounds for a gold item appearing, the airport floor and a new stamp; every moment in section 1 now has a sound. Playwright plays a full trip and confirms each moment's sound was triggered, and the mute setting survives a reload (since 1.10). Test browsers are kept silent, so the music has not been heard by ear yet.

- 2026-12-23, 5.5: Comfort pass. Keyboard: Tab, Shift+Tab or Up move a blinking outline with an arrow between each screen's buttons (title, pick, results, head-to-head including the flip area, floor items, passport, Skip and Mute in play), and Enter or Space presses it; other screens take Enter as a tap. Reduced motion turns off the gap's screen shake, the dice wobble and the title bob. The scale says OVER or UNDER in words, not only red or green. Playwright plays Moving Day, a trip, the scale and the floor with the keyboard only and reduced motion on.

- 2026-12-23, 5.4: Link preview: the build adds a description, Open Graph title/description/image and a large-image card tag, and draws `preview.png` (1200×630) in Node from the game's own sprites and font, encoded by a small PNG writer; the dev server serves it too. Set `SITE_URL` at build time for an absolute image URL (some chat apps need one). A test builds the site and checks all three; the repo still has no image files.

- 2026-12-23, 5.1: Share card: Save card on the results and head-to-head screens draws a 1080×1920 PNG (the 180×320 grid at 6×) with the game name, the gap at 6× size, the verdict or couple label, both judges' scores, one argument and the game's address; it uses the share sheet for files where supported, otherwise downloads. A unit test checks every element is present and on the card; Playwright saves a real 1080×1920 PNG, and a 270×480 thumbnail of it was checked by eye.

- 2026-12-23, 5.3: Today's trip on the title: the seed is the first 24 bits of mulberry32's first output for the Singapore date (e.g. 20270115), giving a normal shareable dice code. Unit tests show it is the same across time zones and changes at 16:00 UTC (midnight in Singapore); Playwright opens it in Sydney and London time zones and gets the same code and deal. No streaks.

- 2026-12-23, 5.6: Launch rules in `npm run check`: a unit test fails on any image, audio or font file in the repo and on network calls or outside script, style or font URLs in source; a Playwright run (`npm run check:launch`) plays a whole trip and fails on any request to another origin or any non-module request after loading.

- 2026-12-23, 4.10: Phase 4 playthrough: a fast run (0.3 s swipes) earns 2 or more cards, is saved at the scale, reveals in under 6.5 s and rolls again in under 5 s; a slow run (3.7 s swipes) times out, earns no cards and still finishes. No page errors. Phase 4 exit checks ticked.

- 2026-12-23, 4.9: Balance test with cards: players take the speed mix in section 12 (2.3/1.5/1.0 s, 25/50/25%), run the real meter, cards, scale and floor. All three packs pass every row: 20/30 kg clear 30 to 40%, saved 34 to 37%, floor 24 to 32%; 7 kg floor 41 to 50%; perfect 17 to 18%; cards by speed 0.9/1.9/2.6; pack/keep/throw everything 15/24 at most. One proposal filed on how the "pack everything" row treats the floor.

- 2026-12-23, 4.8: Passport stamps: 18 per pack (6 destinations, 5 verdicts, 7 special) earned from each round's facts, saved by id on the device, a "New stamp: ... (n of 18)" notice after the reveal (and on the head-to-head), and a Passport page from the title with "???" for missing ones. Playwright: stamps survive a reload, and a full Moving Day runs with no errors when localStorage throws. Toasts now wrap to two lines.

- 2026-12-23, 4.7: Roll again goes straight to a new roll; the dice start packing on their own 1.4 s after landing (a tap still skips). Playwright measures 3.3 s from tapping Roll again to the first item, and the new deal differs. Also fixed: forgive cards had leaked into the couple gap; it now uses plain swipe scores only, with a test.

- 2026-12-23, 4.6: Score reveal in five steps: HIM counts up with his face changing, then HER, then `forgive` cards flip and fix both scores, then THE GAP slams in with a screen shake and the biggest sound, then the verdict stamps on; 5.3 s with forgive cards, and a tap jumps to the end. Forgive cards cancel each judge's costliest swipe. The head-to-head now replays each code's weigh-in for the perfect pack and forgive cards (fixes the 3.11 gap).

- 2026-12-23, 4.5: Gold items shimmer inside a gold frame and say COUNTS DOUBLE; they score double for both judges (since 1.5); golden rolls land gold dice with the pack's `golden` line. Playwright opens a golden code on a phone and a desktop and both get the same 4 gold items, matching `dealTrip`.

- 2026-12-23, 4.4: Cards at the scale (built in 3.6): `pocket`, `wear` and `allowance` play one at a time in the order earned, only while the bag is over. New tests drive the scale screen and confirm each card shows its text and the `saved` line when it rescues the bag, that no card plays when the bag is already under, and that an unsaved bag shows `over` with the kg over.

- 2026-12-23, 4.3: Bonus cards: the 3 offered cards come from the seeded deal (Moving Day uses the pack's two forgive cards); filling the meter pops up the card's text for 0.8 s and adds a face-up card to the hand under HIM. Playwright opens one code in two browsers and gets the same offer, then earns the first card and reads "BONUS CARD" on screen.

- 2026-12-23, 4.2: Taxi rush on the last 5 trip items and last 3 Moving Day items: a 0.8 s TAXI RUSH! banner with the pack's `rush_trip` line and a horn, above the item so it never covers it; timer 2.5 s; meter points double, and a streak in the rush does not double again (unit test). Playwright sees the rush start on item 16 of a trip and item 10 of Moving Day, and a rush item times out within 2.7 s. Streak and card lines moved below the bonus bar so they never overlap the banner.

- 2026-12-23, 3.11: Dice playthrough in Chromium and WebKit: five codes deal identical trips and 20-item orders in both browsers (matching `dealTrip`), and a HIM/HER pair goes roll, trip, scale, floor, results, share, then head-to-head. Phase 3 exit checks ticked. Known gap: head-to-head scores include card bonuses but not a perfect pack's +10 (the couple gap ignores both, as designed).

- 2026-12-23, 3.7: Airport floor: packed items in a grid without weights, a 10 s bar and a watching queue; tapping dumps an item and slams its weight ("3-IN-1 SHAMPOO -0.5 KG"); the round ends once under the limit, or staff remove the heaviest items with the `staff` line. Dumped items are coded as 3 and score as THROW; Playwright decodes the result code and finds them there, for both player dumps and staff removals.

- 2026-12-23, 3.6: The scale: the bag thumps down, the number climbs and slows, wobbles, then weight cards play one at a time in the order earned (the item or allowance shown) until it passes, ending on the pack's `clear`, `saved`, `over` (with kg over) or `perfect` line; perfect adds 10 to both scores. Worst case with three cards is 4.75 s; a tap jumps to the end. Tests cover exactly on, just under and just over the limit, and Playwright measures under 5 s.

- 2026-12-23, 3.5: During a trip the bag shows only its type ("20 kg") and gets fatter with every packed item regardless of weight. Playwright plays 19 trip items and finds no kg value, decimal, total, limit or warning text on screen; a unit test checks the bag grows with each packed item.

- 2026-12-23, 3.4: Dice screen: WHERE, HOW LONG and BAG tumble and land in turn, then the trip in one sentence (golden rolls show the pack's `golden` line); a tap only skips the tumble. Skip to the dice on the title and in Moving Day leads through the player pick and swipe hint to the dice, then a 20-item trip with the bag type shown. Playwright confirms a new visitor reaches the dice without Moving Day and the same code always gives the same roll.

- 2026-12-23, 4.1: Bonus meter with the timing bands, streaks from the 3rd quick swipe, rush and streak doubling without stacking, meter full at 80/50, 3/2 card cap, rising streak notes, BONUS bar and card slots on screen; earned cards go into the result code. Unit tests cover every band, both card limits and a streak starting and breaking. Also merged, not yet ticked: weigh-in rules for 3.6/3.7/4.4 and forgive scoring for 4.6.
- 2026-12-23, 3.8: Pictures for the first 20 core items (sub-agent branch `art/3.8-core-1`, squash-merged); a test confirms all 42 core items have pictures. Weakest: outfits, straightener, heels, adaptor, powerbank, undies_daily. Automated test browsers are now silent.

- 2026-12-23, 3.10: Pictures for the 15 Singapore trip items (sub-agent branch `art/3.10-singapore`, squash-merged); a test confirms every Singapore trip and Moving Day item has one. Weakest: umbrella, golf, noodles, masks.
- 2026-12-23, 3.9: Pictures for core items 21 to 42 that had none (sub-agent branch `art/3.9-core-2`, squash-merged); a test confirms none show placeholders. Weakest: iron, holeyundies, houseplant, same_shorts, speaker.

- 2026-12-23, 3.3: Balance test with 80% judge-following players, no cards, floor dumps by lowest value per kg, 4,000 runs per pack. Average gaps: 7 kg 57 to 61, 20/30 kg 66 to 70, lowest destination 61 (aussie_asian Bali), Moving Day 83 to 85. All three packs meet the "no cards" and Moving Day rows.

- 2026-12-23, 3.2: Dealing: trip values from overrides, five groups dealt 2/7/4/4/3 in table order, shuffle, gold picks (1 from Hers and His, or 2 from each on a golden roll), then 3 of 6 bonus items. 3,000 seeds per pack reach all 12 destination and length pairs and always deal 20 distinct items.

- 2026-12-23, 3.1: Scenario roll draws destination, length (three faces each of A and B), bag (7, 7, 20, 20, 20, 30) and the golden roll from the seed, and builds the trip tags. Over 5,000 seeds per pack every face lands and 8 to 12% of rolls are golden; tests cover `hot`, `cold`, `domestic`, `short`, `long` and override order.

- 2026-12-23, 2.7: Two-player playthrough in separate browser sessions (HIM on 1440×900, HER on 390×844): share link, partner result hidden until the end, head-to-head with every argument flipped, Send it back, and HIM sees the same head-to-head. No page errors or outside requests. Phase 2 exit checks ticked.

- 2026-12-23, 2.6: Enter a code on the title: a hidden text input over a pixel-drawn field (so phones open their keyboard), Enter or Play this code, and both error messages. Playwright types a code in lower case with O for 0 and I for 1 and reaches the player pick; mistyped and old codes show their messages.

- 2026-12-23, 2.5: A link holding both results (`#scenario-first-second`) opens the head-to-head directly. Playwright: first player plays as HER, second as HIM via the link, and the link sent back shows the first player the same couple gap, labels and arguments without replaying.

- 2026-12-23, 2.4: Send to partner opens the share menu where `navigator.share` exists, otherwise copies the link and says so; the 7-character code is always shown in the Send button. Playwright covers both routes. Send it back on the head-to-head uses the same path.

- 2026-12-23, 2.3: Head-to-head: couple gap from pre-bonus scores with its label, both players' HIM and HER scores, and up to five arguments flipped one tap at a time, worst last. Labels are HIM/HER only for a him and her pairing, otherwise PLAYER 1/2; tests cover him and her, two hims, two hers and just judge me, and the layout fits the stage.

- 2026-12-23, 2.2: Links `#SCENARIO[-FIRST[-SECOND]]` open the player pick (with the locked notice when a partner has played), then a one-screen swipe hint for anyone who has never swiped, then the same deck. A two-browser Playwright run checks no score, gap or bare number appears before the end; bad and old codes show their messages.

- 2026-12-23, 2.1: Scenario (7 chars, 35 bits) and result (10 chars, 50 bits) codes in Crockford base32 with weighted checksums; 1,000 random Moving Day runs round-trip with identical scores, and 97.2% of single-character mistakes in scenario codes are caught.

- 2026-12-23, 1.14: Phase 1 playthrough at 390×844 and 1440×900 (title, pick, 12 items by drag, keys and buttons, results) with no console errors or outside requests; screenshots in `playtest/`. Fixed the last swipe skipping its reaction. Phase 1 exit checks ticked; sound is checked by which sound was triggered, not by ear.

- 2026-12-23, 1.13: Build reads `ACTIVE_PACK` from tasks.md; Singapore Moving Day deals 12 items with pictures for its 4, shows the BTO setup line, the pack's action labels, `rush_home` and its verdict titles. Playwright checks the deck and the text on screen.

- 2026-12-23, 1.12: Title (Start: Moving Day and Skip to the dice from the first visit, Roll the dice first once Moving Day is done or skipped), player pick remembered on the device with a change button, Moving Day coaching lines and a Skip button; a new player reaches the first item in 2 taps, and any swipe is accepted with no timer during coaching. The dice route to a holding screen until 3.4.
- 2026-12-23, 1.11: Results screen: verdict title, both judges and scores, THE GAP at 4× (largest text), pack-like line, three most argued swipes with lines, and Send/Roll again/Save buttons; tests draw the worst-case content and check nothing leaves the 180×320 stage; screenshot at 360 wide.
- 2026-12-23, 1.10: Item flies off by action, Web Audio thud/clunk/splash, judges' faces react for 400 ms, 15 ms buzz, mute button saved on the device; Playwright measures feedback under 100 ms and confirms only item names and labels are drawn during a run.
- 2026-12-23, 1.9: Round engine and play scene: one item at a time, timer bar (none for the first 3 Moving Day items, 2.5 s rush), time-outs count as KEEP, then a placeholder results screen; Playwright run with 6 swipes and 2 time-outs reaches results.
- 2026-12-23, 1.8: 16×16 grids for the 8 shared Moving Day items, 32×32 HIM and HER judges with pleased, shocked and disgusted faces (drawn by `tools/draw_sprites.py`); `/?sheet` pages every picture with its id and a magenta check placeholder for missing ones.
- 2026-12-23, 1.7: Pointer swipes (touch and mouse), arrow keys and three labelled buttons, with a 250 ms guard; Playwright performs PACK, KEEP and THROW with each method at `/?controls`, including real touch events.
- 2026-12-23, 1.6: mulberry32 (matches the published seed-1 value), Fisher-Yates shuffle, Moving Day draw (shuffle then forgive bonuses); same seed same order, 50 seeds give 50 orders.
- 2026-12-23, 1.5: Scoring for both judges (normal and `home` rows), gold doubling, +5/+10 extras, gap, pack-like %, verdict rules and most-argued ranking; tests cover both worked examples and every verdict rule.
- 2026-12-23, 1.4: Build reads packs/*.md through a Vite plugin (`virtual:content`) and checks values, kg, lengths, ids, tags, effects, moments, verdicts, Moving Day groups and dealable groups per destination; broken copies fail naming file and item.
- 2026-12-23, 1.3: 5×7 font for printable ASCII plus ×, word wrap; tests check every pack name fits one line and every line fits three lines within 168 px; sheet at `/?font`.
- 2026-12-23, 1.2: 180×320 stage scaled by whole device pixels and centred, pointer-to-stage mapping; Playwright checks every pixel of a test pattern at 360@3x, 390@3x and 1440@1x/2x.
- 2026-12-23, 1.1: TypeScript, Vite, Vitest and Playwright set up; `npm run check` runs tsc, vitest and vite build; Playwright smoke test (`npm run e2e`) sees the dev page.
