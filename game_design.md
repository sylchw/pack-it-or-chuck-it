# Game design

The exact rules. All numbers marked *tunable* live in one constants file.

## 0. Redesign, 24 December 2026

These rules come from the owner and override sections 1, 3, 8, 10 and 12 where they disagree. Sections 2, 4, 5, 6, 7, 9, 11 and 13 still apply, with the changes below.

**No judges, no solo score.** There is no HIM or HER judge, and nothing in the game is tied to a gender. Each item in `packs/` has one **Need** value (how much people agree it is a need) and a **Split** flag (people often disagree about it). These are used only to deal a mix of agreed and split items (section 6) and to simulate players (section 12). They are never shown or scored. A solo run has no score at all; the only number is the similarity after two people have packed. The result code's player field is always 0.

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
- A spicy deal always includes at least one adult toy (items tagged `toy` in `packs/spicy.md`), and half the time one other spicy item as well, each in place of a "both want" item.
- A phone with spicy on picks its roll so that its first spicy game has a spicy item and no two games in a row go without one: when the last game had none, it keeps drawing seeds until the deal has one. The code still decides the deal, so a friend opening it sees the same item. Today's trip is shared by everyone and is not picked this way; Moving Day never has spicy items.
- Opening a spicy code on a phone that has not confirmed 18+ asks the age question first. If the answer is No, show "This trip has an 18+ item. Ask for a different code." and go to the title.

**Backpack only.** A new bag on the dice for budget airlines: one backpack under the seat, no overhead bin. Limit 7 kg, with 3.5 kg already in it (the backpack and its pump). The vacuum pump squashes clothes: every `cloth` item counts half its weight, rounded down to whole tenths. The bag die becomes: 7 kg, backpack only, 20 kg, 20 kg, 20 kg, 30 kg. The dice say "Backpack only", and during the swipes the bag is labelled "Backpack".

**The tutorial** card after the three taught swipes explains the comparison instead of judges: there is no score yet, the scale still weighs the bag, quick swipes earn cards that can save it, and sending the trip to a friend shows how alike you pack.

**Ride trips.** A destination tagged `ride` goes by road or ferry, such as Batam by ferry or a Byron Bay road trip. There is no plane weight limit; the trip ends in a ride-hail car that only takes so many bags. The BAG die becomes a RIDE die: small car (2 bags), car (3 bags), car (3 bags), car (3 bags), big car (5 bags), big car (5 bags). The driver counts one bag for every 5 kg packed, so the ride's limit is its bags × 5 kg. The scale becomes THE BOOT: it shows how many bags the driver counts and a carry rating from the settled weight (Light up to 10 kg, Heavy up to 18 kg, Back-breaker above). Over the limit, the airport floor becomes the KERBSIDE, with the driver's lines instead of the airport's.

**Country.** The title has a **From:** button that switches between the packs (Singapore and Aussie). The phone remembers it. New rolls, Today's trip and Moving Day use the chosen pack; a code always opens the pack it was made in. Each pack has 8 destinations, so the passport has 20 stamps. The Aussie-Asian pack is retired to `packs/retired/`.

**Codes.** The content version is 4 (2 for the redesign, 3 for Need and Split, 4 for 8 destinations and ride trips), so older codes show the older-version message. The scenario code keeps 35 bits: the seed becomes 23 bits and the freed bit is the spicy flag.

**Balance (replaces the gap rows in section 12).** Each simulated player has their own taste: for every split item, whether they are one of the people who want it. They follow their taste 80% of the time. Two players who disagree on every split item must average 35% to 65% similarity in every destination; two players who share a taste must average 75% or more. The weight rows of section 12 still apply, with the backpack bag's floor rate between 35% and 65%.

## 1. Flow

1. **Title** → **Start: Moving Day** or **Skip to the dice**. Both show from the very first visit.
2. On the first visit, the age question (section 0).
3. **Moving Day**, the tutorial, then its results.
4. **Roll the dice** → 20 items → **taxi rush** on the last five → **the scale** → **airport floor** if overweight → **results**.
5. **Share the code.** Your partner plays the same scenario, then sees the **head-to-head**.

- **The dice are never locked.** Anyone who has not swiped before sees a one-screen swipe hint first.
- After Moving Day has been finished or skipped once, **Roll the dice** becomes the main button on the title. Moving Day stays there as a smaller one, and can always be replayed and shared.
- Opening a shared link goes to the swipe hint if needed, then the scenario.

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
| Swipe lands: thud and a reaction word | every item | 0.4 s, never delays the next item |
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

## 3. Item values

Each item has a **Need** from -10 (pure want) to +10 (absolute need), always even, and may be marked **Split**: people often disagree about it, so some pack it and others never would. Nothing decides which side is right, and nothing ties a side to a person. A value of 0 counts as a want. `home` items belong at home, so KEEP is the natural swipe for a home item someone needs.

Need and Split are used only for dealing (section 6) and for the simulated players in the balance test (section 12). There is no solo score. Two players are compared by how alike their final swipes are (section 0).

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

Each bonus card has one effect:

| Effect | What it does | When it is played |
|---|---|---|
| `pocket` | The heaviest packed item of 1 kg or less weighs nothing | On the scale |
| `wear` | The heaviest packed `cloth` item weighs nothing | On the scale |
| `allowance +N` | The weight limit goes up by N kg | On the scale |
| `forgive` | The biggest disagreement in the comparison counts as a match | On the comparison |

- Earned cards stay visible in the player's hand, face up, so they walk up to the scale hoping one will save them.
- Each pack lists six bonus items. A dice run draws three of them, in seeded order, so both players are offered the same ones and only quick players earn them.
- Moving Day has no scale, so it uses only the pack's two `forgive` items.
- Without a chosen pack, Moving Day awards the 5 points with the text "Bonus!".
- Two `forgive` cards cancel the two worst swipes. Work them out after the airport floor.

## 5. Dice

Three dice roll together, once.

| Die | Faces |
|---|---|
| WHERE | The eight destinations in the chosen pack |
| HOW LONG | Three faces of the destination's Length A, three of Length B |
| BAG | 7 kg, backpack only, 20 kg, 20 kg, 20 kg, 30 kg; on a `ride` trip it is the RIDE die (section 0) |

**Golden roll:** 1 roll in 10, decided by the seed, lands gold and has 4 gold items instead of 1. The code reproduces it, so a golden code is worth sending to friends.

Trip tags come from the destination (`hot`, `cold`, `domestic`, `ride`) and the length (`short` is 3 days or less, `long` is 10 days or more). Work out each item's values from its overrides before dealing.

## 6. Dealing 20 items

Sort the pool (core trip items plus pack items) into groups using the values for this trip. A value of 0 counts as a want.

| Group | Rule | Deal |
|---|---|---|
| Home | has the `home` tag | 2 |
| Both need | not split, Need above 0 | 7 |
| Split | marked Split | 8 |
| Both want | not split, Need 0 or below | 3 |

Then shuffle all 20. Do not swap this for a plain random draw. The 7 shared needs keep every deal believable, because everyone needs a passport. The 8 split items are where two people's packing differs. Moving Day follows the same idea with 4 shared needs and 8 split items.

**Gold items:** pick 1 split item. On a golden roll, pick 4. A gold item shimmers and says "COUNTS DOUBLE" when it appears. Moving Day has none.

## 7. The scale and the airport floor

| Bag | Limit | Already in the bag ("the boring basics") |
|---|---|---|
| 7 kg | 7 kg | 2.5 kg |
| 20 kg | 20 kg | 14 kg |
| 30 kg | 30 kg | 24 kg |
| Backpack only | 7 kg | 3.5 kg (clothes count half) |
| Small car / car / big car | 10 / 15 / 25 kg (2 / 3 / 5 bags) | 5.5 / 8.5 / 14 kg |

The basics are *tunable*. They are set so that passing, being saved by a card and being sent to the floor are all likely.

**While swiping, the player knows the limit but not the weight.** Show the bag type, such as "20 kg", and nothing else: no item weights, no running total, no warning. The bag gets fatter with each packed item, whatever the item weighs, so it is a tease and not a clue.

**The scale:** up to 5 seconds.

1. The bag thumps onto the scale. The number climbs, slows near the limit and wobbles before it settles.
2. If it is at or under the limit, the bag passes.
3. If it is over, play the bonus cards that affect weight, one at a time in the order earned, and stop as soon as the bag passes.
4. If it is still over, go to the airport floor.

| Result | When | Line to show |
|---|---|---|
| Perfect pack | Passes with the settled weight less than 1 kg under the limit | `perfect` |
| Saved | A card brought it under | `saved` |
| Clear | Any other pass | `clear` |
| Over | Still over after every card | `over`, with how many kg over |

A bag that is saved can also be a perfect pack. Show `saved`, then `perfect`. Cards that were not needed still give their 5 points.

**Airport floor:** 10 seconds. The bag is open on the floor and a queue of pixel people watches. Packed items show in a grid **without weights**. Tap an item to dump it, and its weight slams onto the screen as the scale drops: "GOLF CLUBS -9.0 KG!" or a sad little "NECK FAN -0.3". Dumping has no undo. The round ends as soon as the bag is under the limit. If time runs out, show the `staff` line and remove the heaviest items until it is.

A dumped item is scored as THROW. That is the joke: the thing you could not leave behind is now in an airport bin.

Work out bag weight fresh each time from what is currently packed. Add weights as whole tenths of a kilogram, so rounding cannot change a result between devices.

## 8. Results screen

See section 0.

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
| Player | 2 | Always 0. Kept so older code layouts still parse |
| 20 actions | 40 | In dealt order. 0 PACK, 1 KEEP, 2 THROW, 3 packed then dumped. Fill unused slots with 0 |
| Bonus items earned | 2 | 0 to 3 |
| Checksum | 6 | Covers the scenario code too |

- Links look like `/#K7P2M4Q` or `/#K7P2M4Q-0123456789`. The part after `#` never reaches a server.
- Scores are never stored in the code. They are worked out again from the actions, so the head-to-head can list every disagreement.
- A code from another content version shows "This code is from an older version. Roll a new one."
- A bad checksum shows "That code doesn't look right. Check it and try again."

**Randomness:** use mulberry32 seeded with the 24-bit seed, never `Math.random`, for anything both players must share. Draw in this order: destination, length, bag, golden roll, dealt items by group (in the section 6 table order), shuffle, gold items, bonus items. Moving Day draws only shuffle, then bonus items. After launch, adding a draw anywhere but the end breaks old codes and needs a new content version.

Gold items, golden rolls, perfect packs and which cards were played all follow from the seed, the actions and the number of cards earned, so they need no space in the code. To replay the weigh-in from a code, count actions 0 and 3 as packed. To score it, count action 3 as THROW.

## 10. Head-to-head

See section 0.

## 11. Look, sound and tech

**Screen:** a 180×320 pixel portrait stage, scaled up by whole device pixels with smoothing off. On a computer, the stage sits in the middle with a code-drawn room behind it.

**Pictures:** every item is a 16×16 grid of characters in source, using one shared 16-colour palette, drawn at 4×. An item with the same id in two packs shares one picture.

**Swipe feedback:** within 100 ms of a swipe, the item flies off with a thud, splash or shelf clunk to match the action, and a reaction word shows for about 400 ms. Phones that support it also give a short buzz. Never show numbers during a run.

**Text:** a 5×7 pixel font defined in source, about 30 characters per line. Text on share cards follows the same font.

**Sound:** short beeps and thuds made with Web Audio, starting after the first tap. Include a mute button that remembers its setting. The game must make sense with sound off.

**Comfort:** never rely on colour alone (always pair it with a word or arrow), and tone down shaking and flashing when the device asks for reduced motion.

**Build:** TypeScript, Vite and Canvas 2D with no runtime libraries. Vitest for rules, Playwright for playing through at 390×844 and 1440×900. The output is a static folder that any web host can serve.

**Content:** the build reads the tables in `packs/*.md` directly, so the owner can change a joke or value by editing the markdown. The build fails with a clear message if a value is odd or out of range, a name is over 22 characters, a line, bonus text or moment text is over 54, an id repeats within a pool, or a group is too small to deal from.

**One allowed generated image:** chat apps need a real image file for link previews. The build draws it from the same sprite code. It is build output and is never saved in the repo.

## 12. Balance test

Each simulated player has a taste (section 0) and follows it 80% of the time, otherwise picking one of the other two actions at random. On the airport floor they dump what they value least for its weight. Swipe times are random around 2.3 s for a slow player, 1.5 s for an average one and 1 s for a fast one, with half the players average and a quarter each slow and fast.

These rules were simulated against the current item tables (task 7.8). Ranges cover all three packs.

| Check | Simulated result | Automated test must show |
|---|---|---|
| Similarity, players who disagree on every split item, each destination | 57% to 60% | 35% to 65% |
| Similarity, players with their own random tastes | 68% to 70% | between the two rows around it |
| Similarity, players who share a taste | 80% | 75% or more |
| Swiping everything one way, against a simulated player | 46% to 57% | below 60% |
| 20 and 30 kg bags, with cards: clear | 35% to 41% | 20% to 45% |
| 20 and 30 kg bags, with cards: saved | 31% to 33% | 20% to 45% |
| 20 and 30 kg bags, with cards: airport floor | 26% to 32% | 20% to 45% |
| 7 kg bag, with cards: airport floor | 42% to 49% | 35% to 60% |
| Backpack only, with cards: airport floor | 36% to 40% | 35% to 65% |
| Ride trips, with cards: kerbside | 21% to 29% | 20% to 50%, and all three carry ratings happen |
| Perfect pack | 16% to 17% | 8% to 25% |
| Bonus cards per trip: slow, average, fast | 0.9, 1.9, 2.6 | each speed earns more than the one before |

The old gap rows are gone with the judges, and no row uses a gendered value. Real players have not been tested, so expect to tune values after the first playtests.

## 13. Reasons to go again

**The next round is one tap away.** From **Roll again** to the first item takes 5 seconds or less: the dice tumble, the trip appears in one sentence, and it starts.

**Passport stamps.** Each pack has a passport with 18 stamps: 6 for destinations, 5 for similarity (Pack separately, Healthy debate, Same wavelength, Same suitcase, and Twins at 100%), earned on the comparison screen, and 7 special ones listed in `packs/core_items.md`. Finishing a round can earn several. Missing special stamps show as "???" with a dark outline. Progress is saved on that phone only, by stamp id, and the game still works if the browser refuses to save.

**Today's trip.** A title button gives everyone in the world the same roll for the day, so couples and followers can compare without sending a code first.

- The day is the date in Singapore (UTC+8), so it changes at the same moment everywhere.
- The seed is the first 24 bits of the first mulberry32 output, seeded with the date as a number such as 20270115.
- It makes a normal scenario code and can be shared and replayed like any other.
- There is no streak to lose for missing a day.
