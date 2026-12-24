# Game design

The exact rules. All numbers marked *tunable* live in one constants file.

## 0. Redesign, 24 December 2026

These rules come from the owner and override sections 1, 3, 8, 10 and 12 where they disagree. Sections 2, 4, 5, 6, 7, 9, 11 and 13 still apply, with the changes below.

**No judges, no solo score.** There is no HIM or HER judge. The `HIM` and `HER` columns in `packs/` stay, renamed in meaning to *style A* and *style B*: two hidden packing styles used only to deal a mix of items people agree and disagree on (section 6) and to simulate players (section 12). They are never shown, named or scored. Jokes are shown without a speaker; the `HIM:` or `HER:` prefix on a line is dropped on screen. There is no player pick: the result code's player field is always 0.

**After a solo run** the results screen shows, top to bottom: the bag's fate (`clear`, `saved`, `perfect` or `over`, with the pack's line), how many items were packed, kept and chucked, three of the player's swipes with their jokes, any new stamp, and the buttons **Send to a friend** (main), **Roll again**, **Save card** and **Home**. A short line says "Send this trip to a friend to see how alike you pack." No number appears that compares the player with anyone.

**The comparison** appears when a second player finishes the same scenario, and on the sent-back link.

- Each dealt item is scored on the two players' final actions. A dumped or staff-removed item counts as THROW. The same action scores 1. KEEP against PACK or THROW scores ½. PACK against THROW scores 0. Gold items count double.
- **Similarity** = 100 × points ÷ (number of items, gold counting twice), rounded. It is the biggest text on the screen.
- `forgive` cards: each one turns that player's biggest disagreement into a match ("Partner act blur, never see"). Work them out after the airport floor.
- Weight still matters: an item one player dumped at the airport counts as THROW, so a heavy bag changes the comparison.

| Similarity | Label |
|---|---|
| 0 to 39 | Pack separately |
| 40 to 59 | Healthy debate |
| 60 to 79 | Same wavelength |
| 80 to 100 | Same suitcase |

- **Tonight's arguments:** up to five items they swiped differently, PACK against THROW first, then those with a KEEP, ties in dealt order. They flip over one at a time, smallest first, so the worst comes last. Each shows the item, both swipes and the item's joke: "Golf clubs. You: packed. Them: chucked."
- Also show "You both packed N" and "You both chucked N".
- On the second player's phone the labels are **You** and **Them**. On the sent-back link the first player opens it, so **You** is the first player.
- The pack's verdict titles are not shown. The five verdict stamps are replaced by the four labels above plus **Twins** (100%).

**Spicy mode (18+).**

- On the first visit, before the title, ask "Are you 18 or older?" with **Yes** and **No**. Yes then asks "Turn on spicy items?" with **Yes** and **Not now**. Both answers are saved on the phone, and the title has a small **Spicy: on/off** switch for adults. No always means spicy stays off.
- Spicy items live in `packs/spicy.md`, are shared by every pack, and follow the same table rules. They are cheeky couples' items with a joke. Never explicit pictures, never dangerous or threatening.
- The scenario code carries a spicy flag. With it set, about 1 trip in 3, decided by the seed, deals one spicy item in place of one "both want" item. The spicy item is drawn last, so trips without one keep the normal deal. Moving Day never has spicy items.
- Opening a spicy code on a phone that has not confirmed 18+ asks the age question first. If the answer is No, show "This trip has an 18+ item. Ask for a different code." and go to the title.

**Backpack only.** A new bag on the dice for budget airlines: one backpack under the seat, no overhead bin. Limit 7 kg, with 2.5 kg already in it (the backpack and its pump; tuned in 7.8). The vacuum pump squashes clothes: every `cloth` item counts half its weight, rounded down to whole tenths. The bag die becomes: 7 kg, backpack only, 20 kg, 20 kg, 20 kg, 30 kg. The dice say "Backpack only", and during the swipes the bag is labelled "Backpack".

**The tutorial** card after the three taught swipes explains the comparison instead of judges: there is no score yet, the scale still weighs the bag, quick swipes earn cards that can save it, and sending the trip to a friend shows how alike you pack.

**Codes.** The content version goes up to 2, so codes from before the redesign show the older-version message. The scenario code keeps 35 bits: the seed becomes 23 bits and the freed bit is the spicy flag.

**Balance (replaces the gap rows in section 12).** Two simulated players follow their own style's best action 80% of the time. A style A player and a style B player must average 35% to 65% similarity in every destination; two players of the same style must average 75% or more. The weight rows of section 12 (clear, saved, floor, perfect, cards by speed) still apply, with the backpack bag's floor rate between 35% and 65%.

## 1. Flow

1. **Title** → **Start: Moving Day** or **Skip to the dice**. Both show from the very first visit.
2. **Player pick:** tap **Him**, **Her** or **Just judge me**. The phone remembers it for the next round, with a small button to change it.
3. **Moving Day**, the tutorial, then its results.
4. **Roll the dice** → 20 items → **taxi rush** on the last five → **the scale** → **airport floor** if overweight → **results**.
5. **Share the code.** Your partner plays the same scenario, then sees the **head-to-head**.

- **The dice are never locked.** Anyone who has not swiped before sees a one-screen swipe hint first.
- After Moving Day has been finished or skipped once, **Roll the dice** becomes the main button on the title. Moving Day stays there as a smaller one, and can always be replayed and shared.
- Opening a shared link goes to the player pick, then the swipe hint if needed, then the scenario.

**Moving Day teaches one thing at a time.** It has 12 fixed items, no weight and takes about 40 seconds.

| Items | What is new | What the player sees |
|---|---|---|
| 1 to 3 | The three swipes, with no timer | "Swipe right to pack", then "down to leave at mum's", then "left to chuck". These are hints, and any swipe counts |
| 4 to 9 | The timer and bonus meter | "Be quick. Quick swipes fill the meter." |
| 10 to 12 | The rush | The pack's `rush_home` line |

A small **Skip** button stays in the corner throughout and goes straight to the dice. The scale is not taught here, so the first trip to the airport is a surprise.

There are no rerolls. A new roll is available after finishing, or by going back to the title.

**Something exciting should happen every few seconds.** Each moment is short, and a tap skips any animation that is not timed play.

| Moment | How often | Longest it may take |
|---|---|---|
| Swipe lands: thud, judges react | every item | 0.4 s, never delays the next item |
| Streak: "on fire" | after 3 quick swipes in a row | overlaps play |
| Bonus card earned | about 1 to 3 times a run | 0.8 s |
| Gold item appears | once a trip, 4 times on a golden roll | overlaps play |
| Taxi rush | last 5 items | 0.8 s to announce |
| The scale | every trip | 5 s |
| Airport floor | about 1 trip in 3, more with a 7 kg bag | 10 s |
| Score reveal | every run | 6 s |
| New passport stamp | often at first, then rarer | 1 s |

## 2. The three actions

| Action | Phone | Computer | Moving Day | On a trip |
|---|---|---|---|---|
| PACK | swipe right | right arrow | goes to the new place | goes in the bag |
| KEEP | swipe down | down arrow | stays at mum's | stays at home |
| THROW | swipe left | left arrow | gone forever | gone forever |

- Dragging with a mouse works like a swipe. Three labelled buttons at the bottom do the same thing.
- One item shows at a time, with its name and picture. **Never show its weight.** Weights stay secret until the airport.
- If the timer runs out, the item counts as KEEP and earns no meter points.
- Input is ignored for the first 250 ms of each item, so a double swipe cannot skip one. *Tunable.*

## 3. Scoring (style values, see section 0)

Each item has a value from each judge, from -10 (pure want) to +10 (absolute need). Values are always even, so halves are whole numbers. `v` is that judge's value and `|v|` is its size without the sign.

| Item type | Judge thinks | PACK | KEEP | THROW |
|---|---|---|---|---|
| Normal | need (v above 0) | +v | -v/2 | -v |
| Normal | want (v below 0) | -\|v\| | +\|v\|/2 | +\|v\| |
| `home` | treasure (v above 0) | -v/2 | +v | -v |
| `home` | junk (v below 0) | -\|v\| | -\|v\|/2 | +\|v\| |

**Judge's score** = 100 × (points from that judge) ÷ (sum of `|v|` for every item dealt), rounded, plus 5 for each bonus card earned, plus 10 for a perfect pack (section 7). Before those extras, it runs from -100 to 100.

**Gold items** count double: double both the points and `|v|` for that item, for both judges.

**The gap** = the difference between the HIM score and the HER score.

Worked example, hair straightener (HIM -8, HER +8):

| Swipe | HIM judge | HER judge |
|---|---|---|
| PACK | -8 | +8 |
| KEEP | +4 | -4 |
| THROW | +8 | -8 |

Worked example, childhood teddy (`home`, HIM -4, HER +10):

| Swipe | HIM judge | HER judge |
|---|---|---|
| PACK | -4 | -5 |
| KEEP | -2 | +10 |
| THROW | +4 | -10 |

## 4. Timer, streaks, bonus meter and bonus cards

| Setting | Value (*tunable*) |
|---|---|
| Time per item | 4 s on trips, 5 s in Moving Day, no limit for the first 3 Moving Day items |
| Taxi rush | The last 5 items on trips and the last 3 in Moving Day get 2.5 s each |
| Meter points | 10 if swiped within 1.2 s, 6 within 2.2 s, 3 within 3.5 s, otherwise 0. The first 3 Moving Day items earn none |
| Streak | From the 3rd swipe in a row within 1.2 s, until a slower one |
| Double points | During a streak or the taxi rush. The two do not stack |
| Meter is full at | 80 on trips, 50 in Moving Day. It then empties and awards a bonus card |
| Most bonus cards per run | 3 on trips, 2 in Moving Day |

- Speed only fills the meter. It never changes an item's score, so fast random swiping still scores badly.
- Each swipe in a streak plays a slightly higher note, so a long streak sounds like it is building to something.
- The taxi rush is announced with the pack's `rush_home` or `rush_trip` line, and the music speeds up.

Each bonus card adds 5 to both judges' scores, which leaves the gap alone, and has one effect:

| Effect | What it does | When it is played |
|---|---|---|
| `pocket` | The heaviest packed item of 1 kg or less weighs nothing | On the scale |
| `wear` | The heaviest packed `cloth` item weighs nothing | On the scale |
| `allowance +N` | The weight limit goes up by N kg | On the scale |
| `forgive` | For each judge, the swipe that cost the most points counts as 0 | During the score reveal |

- Earned cards stay visible in the player's hand, face up, so they walk up to the scale hoping one will save them.
- Each pack lists six bonus items. A dice run draws three of them, in seeded order, so both players are offered the same ones and only quick players earn them.
- Moving Day has no scale, so it uses only the pack's two `forgive` items.
- Without a chosen pack, Moving Day awards the 5 points with the text "Bonus!".
- Two `forgive` cards cancel the two worst swipes. Work them out after the airport floor.

## 5. Dice

Three dice roll together, once.

| Die | Faces |
|---|---|
| WHERE | The six destinations in the active pack |
| HOW LONG | Three faces of the destination's Length A, three of Length B |
| BAG | 7 kg, 7 kg, 20 kg, 20 kg, 20 kg, 30 kg |

**Golden roll:** 1 roll in 10, decided by the seed, lands gold and has 4 gold items instead of 1. The code reproduces it, so a golden code is worth sending to friends.

Trip tags come from the destination (`hot`, `cold`, `domestic`) and the length (`short` is 3 days or less, `long` is 10 days or more). Work out each item's values from its overrides before dealing.

## 6. Dealing 20 items

Sort the pool (core trip items plus pack items) into groups using the values for this trip. A value of 0 counts as a want.

| Group | Rule | Deal |
|---|---|---|
| Home | has the `home` tag | 2 |
| Both need | HIM and HER above 0 | 7 |
| Hers | only HER above 0 | 4 |
| His | only HIM above 0 | 4 |
| Both want | neither above 0 | 3 |

Then shuffle all 20. Do not swap this for a plain random draw. The 7 shared needs keep the judges believable, because everyone needs a passport. The 8 items they disagree on create the gap. Moving Day follows the same idea with 4 shared needs, 4 of his and 4 of hers.

**Gold items:** pick 1 item from the Hers and His groups together. On a golden roll, pick 2 from each group. A gold item shimmers and says "COUNTS DOUBLE" when it appears. Moving Day has none.

## 7. The scale and the airport floor

| Bag | Limit | Already in the bag ("the boring basics") |
|---|---|---|
| 7 kg | 7 kg | 2 kg |
| 20 kg | 20 kg | 12.5 kg |
| 30 kg | 30 kg | 22.5 kg |
| Backpack only | 7 kg | 2.5 kg (clothes count half) |

The basics are *tunable*. They are set so that passing, being saved by a card and being sent to the floor are all likely.

**While swiping, the player knows the limit but not the weight.** Show the bag type, such as "20 kg", and nothing else: no item weights, no running total, no warning. The bag gets fatter with each packed item, whatever the item weighs, so it is a tease and not a clue.

**The scale:** up to 5 seconds.

1. The bag thumps onto the scale. The number climbs, slows near the limit and wobbles before it settles.
2. If it is at or under the limit, the bag passes.
3. If it is over, play the bonus cards that affect weight, one at a time in the order earned, and stop as soon as the bag passes.
4. If it is still over, go to the airport floor.

| Result | When | Line to show |
|---|---|---|
| Perfect pack | Passes with the settled weight less than 1 kg under the limit | `perfect`, and add 10 to both judges' scores |
| Saved | A card brought it under | `saved` |
| Clear | Any other pass | `clear` |
| Over | Still over after every card | `over`, with how many kg over |

A bag that is saved can also be a perfect pack. Show `saved`, then `perfect`. Cards that were not needed still give their 5 points.

**Airport floor:** 10 seconds. The bag is open on the floor and a queue of pixel people watches. Packed items show in a grid **without weights**. Tap an item to dump it, and its weight slams onto the screen as the scale drops: "GOLF CLUBS -9.0 KG!" or a sad little "NECK FAN -0.3". Dumping has no undo. The round ends as soon as the bag is under the limit. If time runs out, show the `staff` line and remove the heaviest items until it is.

A dumped item is scored as THROW. That is the joke: the thing you could not leave behind is now in an airport bin.

Work out bag weight fresh each time from what is currently packed. Add weights as whole tenths of a kilogram, so rounding cannot change a result between devices.

## 8. Results screen (replaced by section 0)

**The reveal comes first,** in up to 6 seconds, with a tap to skip to the end:

1. HIM's score counts up or down to its final number, and his face changes with it.
2. HER's score does the same.
3. `forgive` cards flip and fix the scores.
4. **THE GAP** slams in with the screen shake and the biggest sound in the game.
5. The verdict title stamps on.

**Then the full screen shows,** top to bottom:

1. Verdict title from the active pack.
2. The two judges with their scores, for example HIM 64 and HER -22.
3. **THE GAP: 86**, the biggest text on the screen.
4. "You pack 78% like HIM." Look only at items where the judges' best actions differ, then count how many swipes matched each. Leave the line out if none matched either.
5. The three most argued-over swipes: largest difference between the points each judge gave. Show the item, the swipe and its line, said by the judge named in the pack.
6. Any new passport stamp, with progress such as "7 of 18" (section 13).
7. Buttons: **Send to partner**, **Roll again**, **Save card**. All three are reachable without scrolling.

Verdict rules, first match wins. Use final scores:

| Rule | When |
|---|---|
| BALANCED | both scores are 50 or more |
| CHAOS | both scores are below 0 |
| HIS | HIM score is ahead by 40 or more |
| HERS | HER score is ahead by 40 or more |
| MIDDLE | anything else |

## 9. Share code

Written in Crockford base32 (no I, L, O or U), 5 bits per character, first field in the highest bits. Accept lower case, and read O as 0 and I or L as 1.

**Scenario code: 7 characters, 35 bits.** Short enough to read out loud.

| Field | Bits | Notes |
|---|---|---|
| Content version | 4 | Goes up by 1 whenever items, values or dealing change after launch |
| Pack | 2 | 0 none, 1 singapore, 2 aussie, 3 aussie_asian |
| Level | 1 | 0 Moving Day, 1 dice |
| Seed | 24 | |
| Checksum | 4 | Catches typing mistakes |

**Result code: 10 more characters, 50 bits.** Added to links after someone has played.

| Field | Bits | Notes |
|---|---|---|
| Player | 2 | 0 just judge me, 1 him, 2 her |
| 20 actions | 40 | In dealt order. 0 PACK, 1 KEEP, 2 THROW, 3 packed then dumped. Fill unused slots with 0 |
| Bonus items earned | 2 | 0 to 3 |
| Checksum | 6 | Covers the scenario code too |

- Links look like `/#K7P2M4Q` or `/#K7P2M4Q-0123456789`. The part after `#` never reaches a server.
- Scores are never stored in the code. They are worked out again from the actions, so the head-to-head can list every disagreement.
- A code from another content version shows "This code is from an older version. Roll a new one."
- A bad checksum shows "That code doesn't look right. Check it and try again."

**Randomness:** use mulberry32 seeded with the 24-bit seed, never `Math.random`, for anything both players must share. Draw in this order: destination, length, bag, golden roll, dealt items by group (in the section 6 table order), shuffle, gold items, bonus items. Moving Day draws only shuffle, then bonus items. After launch, adding a draw anywhere but the end breaks old codes and needs a new content version.

Gold items, golden rolls, perfect packs and which cards were played all follow from the seed, the actions and the number of cards earned, so they need no space in the code. To replay the weigh-in from a code, count actions 0 and 3 as packed. To score it, count action 3 as THROW.

## 10. Head-to-head (replaced by section 0)

Shown to the second player after they finish. Before that, say "Your partner has played. Their result is locked until you finish."

1. **Couple gap:** the average of how far apart the two players are on the HIM score and on the HER score. Use the scores before the +5 and +10 extras, so being quick or lucky does not change how different the couple looks.

| Couple gap | Label |
|---|---|
| 0 to 20 | Same brain |
| 21 to 50 | Healthy debate |
| 51 to 90 | Separate suitcases |
| 91 or more | Separate flights |

2. Both players' two scores, side by side.
3. **Tonight's arguments:** up to five items they swiped differently, ranked by how much the points differ across both judges. For example: "Sunscreen. HIM: threw it. HER: packed it." Flip them over one at a time on tap, smallest disagreement first, so the couple can react to each one and the worst comes last.
4. **Send it back:** a link with the second player's result, so the first player can see the same screen without replaying. The link holds both result codes: `/#scenario-first-second`.

Label the players HIM and HER when one picked each. Otherwise use PLAYER 1 and PLAYER 2.

## 11. Look, sound and tech

**Screen:** a 180×320 pixel portrait stage, scaled up by whole device pixels with smoothing off. On a computer, the stage sits in the middle with a code-drawn room behind it.

**Pictures:** every item is a 16×16 grid of characters in source, using one shared 16-colour palette, drawn at 4×. Judges are 32×32 with three faces: pleased, shocked, disgusted. An item with the same id in two packs shares one picture.

**Swipe feedback:** within 100 ms of a swipe, the item flies off with a thud, splash or shelf clunk to match the action, and both judges in the top corners react for about 400 ms. Phones that support it also give a short buzz. Never show numbers during a run.

**Text:** a 5×7 pixel font defined in source, about 30 characters per line. Text on share cards follows the same font.

**Sound:** short beeps and thuds made with Web Audio, starting after the first tap. Include a mute button that remembers its setting. The game must make sense with sound off.

**Comfort:** never rely on colour alone (always pair it with a word or arrow), and tone down shaking and flashing when the device asks for reduced motion.

**Build:** TypeScript, Vite and Canvas 2D with no runtime libraries. Vitest for rules, Playwright for playing through at 390×844 and 1440×900. The output is a static folder that any web host can serve.

**Content:** the build reads the tables in `packs/*.md` directly, so the owner can change a joke or value by editing the markdown. The build fails with a clear message if a value is odd or out of range, a name is over 22 characters, a line, bonus text or moment text is over 54, an id repeats within a pool, or a group is too small to deal from.

**One allowed generated image:** chat apps need a real image file for link previews. The build draws it from the same sprite code. It is build output and is never saved in the repo.

## 12. Balance test

Two simulated players follow one style's best action 80% of the time and otherwise pick one of the other two at random. On the airport floor they dump what their style values least for its weight. Swipe times are random around 2.3 s for a slow player, 1.5 s for an average one and 1 s for a fast one, with half the players average and a quarter each slow and fast.

These rules were simulated against the current item tables (task 7.8). Ranges cover all three packs.

| Check | Simulated result | Automated test must show |
|---|---|---|
| Similarity, style A against style B, each destination, no cards | 56% to 59% | 35% to 65% |
| Similarity, two players of the same style, no cards | 80% | 75% or more |
| 20 and 30 kg bags, with cards: clear | 37% to 44% | 20% to 45% |
| 20 and 30 kg bags, with cards: saved | 29% to 34% | 20% to 45% |
| 20 and 30 kg bags, with cards: airport floor | 22% to 30% | 20% to 45% |
| 7 kg bag, with cards: airport floor | 39% to 48% | 35% to 60% |
| Backpack only, with cards: airport floor | 37% to 50% | 35% to 65% |
| Perfect pack | 17% to 18% | 8% to 25% |
| Bonus cards per trip: slow, average, fast | 0.9, 1.9, 2.6 | each speed earns more than the one before |
| Pack, keep or throw everything | -34 to 23 with either style | below 35 |

The old gap rows are gone with the judges. Real players have not been tested, so expect to tune values after the first playtests.

## 13. Reasons to go again

**The next round is one tap away.** From **Roll again** to the first item takes 5 seconds or less: the dice tumble, the trip appears in one sentence, and it starts.

**Passport stamps.** Each pack has a passport with 18 stamps: 6 for destinations, 5 for similarity (Pack separately, Healthy debate, Same wavelength, Same suitcase, and Twins at 100%), earned on the comparison screen, and 7 special ones listed in `packs/core_items.md`. Finishing a round can earn several. Missing special stamps show as "???" with a dark outline. Progress is saved on that phone only, by stamp id, and the game still works if the browser refuses to save.

**Today's trip.** A title button gives everyone in the world the same roll for the day, so couples and followers can compare without sending a code first.

- The day is the date in Singapore (UTC+8), so it changes at the same moment everywhere.
- The seed is the first 24 bits of the first mulberry32 output, seeded with the date as a number such as 20270115.
- It makes a normal scenario code and can be shared and replayed like any other.
- There is no streak to lose for missing a day.
