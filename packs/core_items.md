# Core items (shared by every pack)

These items go into the trip pool of all three packs. Each pack adds its own on top.

How to read the tables:

- **HIM / HER**: how much that judge thinks the item is a need. Positive is a need, negative is a want. Always an even number from -10 to +10.
- **Overrides**: replaces the HIM/HER values when the trip has that tag. Tags are `hot`, `cold`, `domestic`, `short` (3 days or less) and `long` (10 days or more). If two match, the last one listed wins.
- **Tags**: `cloth` means it can be worn on the plane. `home` means it belongs at home, so KEEP can be the right answer (see scoring in `game_design.md`).
- **Line**: the joke shown on the results screen, and which judge says it. Lines are about the item, never about what the player did, so they work after any swipe.
- Limits: names 22 characters, lines 54 characters.

## Trip items

| id | Name | kg | HIM | HER | Overrides | Tags | Line |
|---|---|---|---|---|---|---|---|
| passport | Passport | 0.1 | 10 | 10 | domestic -4/-4 | | HIM: I thought you had it. |
| charger | Phone charger | 0.2 | 10 | 10 | | | HER: He will borrow mine by day two. |
| wallet | Wallet and cards | 0.2 | 10 | 10 | | | HIM: The one thing I checked twice. |
| toothbrush | Toothbrush | 0.1 | 8 | 10 | | | HER: We are not sharing. |
| meds | Regular medication | 0.2 | 6 | 10 | | | HER: He packed none. He will ask me for some. |
| walkshoes | Comfy walking shoes | 1.5 | 8 | 8 | | cloth | HIM: One pair. For everything. Including dinner. |
| adaptor | Travel adaptor | 0.2 | 8 | 8 | domestic -6/-6 | | HIM: I buy a new one at every airport. |
| powerbank | Power bank | 0.5 | 8 | 6 | | | HER: His is for gaming. Mine is for maps. |
| undies_daily | Undies, one per day | 0.5 | 4 | 10 | | cloth | HIM: Per day? Every day? |
| coat | Big warm coat | 4.0 | -10 | -10 | cold 8/10 | cloth | HER: It has to match the photos. |
| swimwear | Swimwear | 0.3 | -4 | 4 | hot 8/8 | cloth | HER: The hotel might have a spa. |
| skincare | 9-step skincare | 3.0 | -8 | 10 | | | HIM: Soap has one step. |
| makeup | Makeup bag | 2.0 | -6 | 10 | | | HIM: You said you were ready an hour ago. |
| straightener | Hair straightener | 1.5 | -8 | 8 | | | HIM: The humidity will win. |
| outfits | 5 just-in-case outfits | 6.0 | -10 | 8 | long -8/10 | cloth | HIM: In case of what? |
| heels | Heels for one dinner | 2.0 | -10 | 6 | | cloth | HIM: I will be carrying these by 9pm. |
| ringlight | Ring light | 2.5 | -10 | 4 | | | HER: The sunset will not light itself. |
| sunscreen | Sunscreen | 0.4 | -4 | 10 | cold -6/6 | | HIM: I don't burn. I go red, then brown. |
| pillowcase | Silk pillowcase | 0.2 | -8 | 6 | | | HIM: The hotel has pillows. With cases. |
| firstaid | Mini first aid kit | 0.5 | 2 | 8 | | | HER: Guess who always needs the plasters. |
| couplefit | Matching couple outfit | 2.0 | -10 | 8 | | cloth | HIM: Nobody can ever see these photos. |
| one_undies | One spare undies | 0.1 | 8 | -8 | | cloth | HIM: Front, back, inside out. Four days. |
| threeinone | 3-in-1 shampoo | 0.5 | 8 | -10 | | | HER: Three jobs. None done well. |
| cables | Bag of mystery cables | 2.0 | 6 | -8 | | | HIM: One of these fits something. |
| console | Handheld console | 1.5 | 8 | -6 | | | HER: So this is a holiday for two. |
| protein | Tub of protein powder | 4.0 | 6 | -8 | | | HER: Please explain this to customs. |
| drone | Drone | 2.5 | 6 | -6 | | | HER: Six minutes of footage. All of trees. |
| speaker | Portable speaker | 2.5 | 6 | -6 | | | HER: The whole beach did not ask. |
| jersey | Football jersey | 0.3 | 8 | -8 | | cloth | HIM: This is my smart-casual. |
| laptop | Laptop for one email | 3.0 | 4 | -8 | | | HER: You said you were on leave. |
| same_shorts | Same shorts all week | 0.4 | 8 | -8 | cold 4/-10 | cloth | HIM: They reset overnight. |
| novel | Hardback novel | 1.0 | -6 | -2 | | | HER: Page 12 since 2023. |
| towel | Full-size bath towel | 1.5 | -4 | -6 | | | HER: Hotels. Have. Towels. |
| iron | Travel iron | 1.5 | -8 | -4 | | | HIM: Creases fall out if you believe. |
| boardgame | Board game | 1.5 | -4 | -4 | | | HER: Last time we did not speak for a day. |
| yogamat | Yoga mat | 1.5 | -8 | -2 | | | HIM: It has never been unrolled. |
| detergent | Laundry powder | 1.0 | -6 | -4 | long -2/8 | | HER: You will want clean socks by week two. |
| gamingpc | Gaming PC | 9.0 | 10 | -4 | | home | HIM: It gets lonely. |
| teddy | Childhood teddy | 0.5 | -4 | 10 | | home | HER: His name is Mr Buttons. |
| loveletters | Box of love letters | 1.0 | 2 | 10 | | home | HIM: Wait. Are these from me? |
| holeyundies | Lucky undies, 3 holes | 0.1 | 8 | -10 | | home | HIM: Unbeaten since 2015. |
| houseplant | Houseplant | 2.0 | -2 | 8 | | home | HIM: It has been dead since March. |

## Moving Day shared items (tutorial)

Moving Day has no scale, so there is no kg column. These 8 plus 4 from the active pack make the 12-item deck.
Before a pack is chosen, Moving Day runs with just these 8.
`l1_gamingpc`, `l1_teddy` and `l1_cables` reuse the pictures for `gamingpc`, `teddy` and `cables`.

| id | Name | HIM | HER | Tags | Line |
|---|---|---|---|---|---|
| l1_documents | Important documents | 10 | 10 | | HIM: They are in a drawer. Somewhere. |
| l1_sheets | Second set of sheets | -6 | 10 | | HIM: You wash them and put them back on. |
| l1_pillows | 14 decorative pillows | -10 | 8 | | HIM: Where do they go at night? The floor. |
| l1_gamingpc | Gaming PC | 10 | -4 | | HER: It has its own seatbelt. |
| l1_cables | Drawer of old cables | 8 | -8 | | HIM: The day I bin it, I will need it. |
| l1_mattress | Mattress | 8 | 10 | | HIM: I was fine with the floor. |
| l1_phonebox | Empty phone box | 8 | -8 | home | HIM: Resale value. |
| l1_teddy | Childhood teddy | -4 | 10 | home | HER: He has seen everything. |

## Special passport stamps

Every pack uses these 7, plus one stamp for each of its destinations and verdict titles.

| id | Name | How to earn it |
|---|---|---|
| perfect_pack | Bang on | Get a perfect pack |
| light_traveller | Carry-on legend | Pass the scale with a 7 kg bag, without the floor |
| saved | Saved by a card | A bonus card brings an overweight bag under |
| bin_donor | Airport bin donor | Dump 4 or more items on the airport floor |
| golden | Golden roll | Finish a golden roll |
| on_fire | Hands of lightning | 8 quick swipes in a row |
| no_passport | Good luck at customs | Throw away the passport on an overseas trip |
