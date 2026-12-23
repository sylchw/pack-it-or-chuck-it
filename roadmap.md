# Roadmap

Phases run in order. Each one ends with something a real person can play. Tick an exit check only when it has been seen working, not when the code is written.

The couple's link comes before the dice on purpose. Moving Day plus a head-to-head is the smallest version two people can argue over, so it gets tested first.

## Phase 1: Moving Day is playable

One person can play the tutorial from title to results, and swiping already feels good.

- [x] Swipe, mouse drag, arrow keys and buttons all work
- [x] The first 3 items teach the swipes with no timer
- [x] Every swipe gets a sound and a reaction from both judges within 100 ms
- [x] Both judges' scores match the worked examples in `game_design.md`
- [x] The results screen shows the verdict, both scores, the gap and three argued-over swipes
- [x] The full 12-item deck from the chosen pack is in
- [x] An automated playthrough passes at phone and desktop sizes

**Owner looks at:** the sprite sheet page. Can you tell what each item is without its name? Then play it five times. Is swiping satisfying by itself?

## Phase 2: Couples can compare

Two people can play the same Moving Day and see the head-to-head.

- [x] A link carries the scenario and the first player's result
- [x] The second player cannot see that result until they finish
- [x] The head-to-head shows the couple gap, both sets of scores, and tonight's arguments one flip at a time
- [x] The second player can send a link back
- [x] A typed 7-character code works, and a mistyped one gives a helpful message

**Owner looks at:** play it with a partner. Did you argue about at least one item?

## Phase 3: Dice, the scale and the airport floor

The full game loop works for every destination in the chosen pack.

- [x] Three dice roll with no way to pick or reroll
- [x] Skip to the dice works from the first visit and from inside the tutorial
- [x] The same code deals the same 20 items in the same order in every tested browser
- [x] Item values change with the trip, for example the coat in Bali and in Japan
- [x] No weight or warning appears anywhere before the scale
- [x] The scale builds suspense, and an overweight bag goes to the airport floor
- [x] The gap checks in the balance test pass for every destination
- [x] Every item in the chosen pack has its own picture

**Owner looks at:** the scale and the airport floor. Do people lean in? Is it funny on video with no explanation?

## Phase 4: Rushes and rewards

Quick decisions pay off, and one round makes you want another.

- [x] Streaks and the taxi rush double the meter
- [x] Bonus cards wait in the player's hand and can save a bag at the scale
- [x] Gold items and golden rolls work and survive the share code
- [x] The score reveal ends on the gap, takes 6 seconds or less and can be skipped
- [x] The next round starts within 5 seconds of tapping Roll again
- [x] Passport stamps are saved on the phone
- [x] The whole balance test passes, including clear, saved and floor

**Owner looks at:** does the time pressure feel fun or stressful? Did anyone roll again without being asked? Adjust the timers here.

## Phase 5: Ready for creators

Strangers can find it, play it and post it.

- [x] The share card is 1080×1920, readable at a glance, and shows the game's address
- [ ] Links show a picture and title when pasted into chat apps (tags and picture are in the build; needs a published site to check in a real chat app)
- [ ] Sound works, and so does mute (every moment triggers a sound and mute is saved; not yet heard on a real device)
- [x] Today's trip is the same for two phones in different time zones
- [ ] It works inside the Instagram and TikTok in-app browsers (owner checks on a real phone)
- [ ] Every item under "Launch is done when" in `north_star.md` is met

**Owner does:** choose a web host, publish the site, and watch three couples play.

**The loop stops here** until the owner picks another pack.

## Phase 6: The other two packs

Repeat for each pack the owner asks for. The engine should not need to change.

- [ ] The pack's level, items, bonuses and verdicts are in, with pictures
- [ ] The balance test passes for all its destinations
- [ ] Codes open the right pack for the person receiving them

## Ideas for later

Not planned. Do not build without the owner asking.

- **Guess your partner:** swipe the way you think they would, then compare. A smaller version asks three quick bets, such as "Did they pack the golf clubs?", just before the head-to-head.
- **More dice twists:** in-laws are coming, you leave in 10 minutes, it is a wedding trip.
- **Same trip, different pack:** compare how a Singaporean and an Australian couple pack for Bali.
- **Creator codes:** a fixed scenario that a creator's followers all play.
