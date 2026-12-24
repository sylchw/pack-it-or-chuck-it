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
| passport | Passport | 0.1 | 10 | 10 | domestic -4/-4 | | I thought you had it. |
| charger | Phone charger | 0.2 | 10 | 10 | | | Someone always borrows one by day two. |
| wallet | Wallet and cards | 0.2 | 10 | 10 | | | The one thing I checked twice. |
| toothbrush | Toothbrush | 0.1 | 8 | 10 | | | We are not sharing. |
| meds | Regular medication | 0.2 | 6 | 10 | | | Packed none. Will ask to share yours. |
| walkshoes | Comfy walking shoes | 1.5 | 8 | 8 | | cloth | One pair. For everything. Including dinner. |
| adaptor | Travel adaptor | 0.2 | 8 | 8 | domestic -6/-6 | | I buy a new one at every airport. |
| powerbank | Power bank | 0.5 | 8 | 6 | | | One is for gaming. One is for maps. |
| undies_daily | Undies, one per day | 0.5 | 4 | 10 | | cloth | Per day? Every day? |
| coat | Big warm coat | 4.0 | -10 | -10 | cold 8/10 | cloth | It has to match the photos. |
| swimwear | Swimwear | 0.3 | -4 | 4 | hot 8/8 | cloth | The hotel might have a spa. |
| skincare | 9-step skincare | 3.0 | -8 | 10 | | | Soap has one step. |
| makeup | Makeup bag | 2.0 | -6 | 10 | | | You said you were ready an hour ago. |
| straightener | Hair straightener | 1.5 | -8 | 8 | | | The humidity will win. |
| outfits | 5 just-in-case outfits | 6.0 | -10 | 8 | long -8/10 | cloth | In case of what? |
| heels | Heels for one dinner | 2.0 | -10 | 6 | | cloth | I will be carrying these by 9pm. |
| ringlight | Ring light | 2.5 | -10 | 4 | | | The sunset will not light itself. |
| sunscreen | Sunscreen | 0.4 | -4 | 10 | cold -6/6 | | I don't burn. I go red, then brown. |
| pillowcase | Silk pillowcase | 0.2 | -8 | 6 | | | The hotel has pillows. With cases. |
| firstaid | Mini first aid kit | 0.5 | 2 | 8 | | | Guess who always needs the plasters. |
| couplefit | Matching couple outfit | 2.0 | -10 | 8 | | cloth | Nobody can ever see these photos. |
| one_undies | One spare undies | 0.1 | 8 | -8 | | cloth | Front, back, inside out. Four days. |
| threeinone | 3-in-1 shampoo | 0.5 | 8 | -10 | | | Three jobs. None done well. |
| cables | Bag of mystery cables | 2.0 | 6 | -8 | | | One of these fits something. |
| console | Handheld console | 1.5 | 8 | -6 | | | So this is a holiday for two. |
| protein | Tub of protein powder | 4.0 | 6 | -8 | | | Please explain this to customs. |
| drone | Drone | 2.5 | 6 | -6 | | | Six minutes of footage. All of trees. |
| speaker | Portable speaker | 2.5 | 6 | -6 | | | The whole beach did not ask. |
| jersey | Football jersey | 0.3 | 8 | -8 | | cloth | This is my smart-casual. |
| laptop | Laptop for one email | 3.0 | 4 | -8 | | | You said you were on leave. |
| same_shorts | Same shorts all week | 0.4 | 8 | -8 | cold 4/-10 | cloth | They reset overnight. |
| novel | Hardback novel | 1.0 | -6 | -2 | | | Page 12 since 2023. |
| towel | Full-size bath towel | 1.5 | -4 | -6 | | | Hotels. Have. Towels. |
| iron | Travel iron | 1.5 | -8 | -4 | | | Creases fall out if you believe. |
| boardgame | Board game | 1.5 | -4 | -4 | | | Last time we did not speak for a day. |
| yogamat | Yoga mat | 1.5 | -8 | -2 | | | It has never been unrolled. |
| detergent | Laundry powder | 1.0 | -6 | -4 | long -2/8 | | You will want clean socks by week two. |
| gamingpc | Gaming PC | 9.0 | 10 | -4 | | home | It gets lonely. |
| teddy | Childhood teddy | 0.5 | -4 | 10 | | home | The name is Mr Buttons. |
| loveletters | Box of love letters | 1.0 | 2 | 10 | | home | Wait. Are these from me? |
| holeyundies | Lucky undies, 3 holes | 0.1 | 8 | -10 | | home | Unbeaten since 2015. |
| houseplant | Houseplant | 2.0 | -2 | 8 | | home | It has been dead since March. |
| earplugs | Earplugs | 0.1 | 6 | 8 | | | Snoring is the real travel companion. |
| ziplock | Zip-lock bags | 0.2 | 4 | 6 | | | Leaks are a when, not an if. |
| waterbottle | Steel water bottle | 0.9 | 6 | 6 | | | Empty at security. Full by the gate. |
| padlock | Padlock | 0.3 | 4 | 4 | | | Guards the bag. Not the key. |
| whistle | Safety whistle | 0.1 | 2 | -4 | | | Only ever blown by accident. |
| ducttape | Roll of duct tape | 0.5 | 6 | -4 | | | Fixes shoes, bags and moods. |
| headtorch | Head torch | 0.3 | 6 | 0 | | | Looks silly. Works in the dark. |
| sewkit | Sewing kit | 0.2 | -2 | 6 | | | One button. Always the one that fails. |
| poncho | Rain poncho | 0.4 | 0 | 6 | hot -2/4 | | Dry for ten minutes, sweaty for the rest. |
| notebook | Travel notebook | 0.4 | -6 | 4 | | | Blank on day one. Blank on day ten. |
| playcards | Deck of playing cards | 0.2 | -2 | -4 | | | Three cards missing since the airport. |
| flipflops | Flip-flops | 0.6 | -2 | -2 | hot 4/4 | cloth | Loud on every tile floor. |
## Moving Day shared items (tutorial)

Moving Day has no scale, so there is no kg column. These 8 plus 4 from the active pack make the 12-item deck.
Before a pack is chosen, Moving Day runs with just these 8.
`l1_gamingpc`, `l1_teddy` and `l1_cables` reuse the pictures for `gamingpc`, `teddy` and `cables`.

| id | Name | HIM | HER | Tags | Line |
|---|---|---|---|---|---|
| l1_documents | Important documents | 10 | 10 | | They are in a drawer. Somewhere. |
| l1_sheets | Second set of sheets | -6 | 10 | | You wash them and put them back on. |
| l1_pillows | 14 decorative pillows | -10 | 8 | | Where do they go at night? The floor. |
| l1_gamingpc | Gaming PC | 10 | -4 | | It has its own seatbelt. |
| l1_cables | Drawer of old cables | 8 | -8 | | The day I bin it, I will need it. |
| l1_mattress | Mattress | 8 | 10 | | I was fine with the floor. |
| l1_phonebox | Empty phone box | 8 | -8 | home | Resale value. |
| l1_teddy | Childhood teddy | -4 | 10 | home | It has seen everything. |

## Special passport stamps

Every pack uses these 7, plus one stamp for each of its destinations and the 5 similarity stamps from the comparison screen.

| id | Name | How to earn it |
|---|---|---|
| perfect_pack | Bang on | Get a perfect pack |
| light_traveller | Carry-on legend | Pass the scale with a 7 kg bag, without the floor |
| saved | Saved by a card | A bonus card brings an overweight bag under |
| bin_donor | Airport bin donor | Dump 4 or more items on the airport floor |
| golden | Golden roll | Finish a golden roll |
| on_fire | Hands of lightning | 8 quick swipes in a row |
| no_passport | Good luck at customs | Throw away the passport on an overseas trip |
