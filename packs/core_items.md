# Core items (shared by every pack)

These items go into the trip pool of all three packs. Each pack adds its own on top.

How to read the tables:

- **Need**: how much people agree the item is a need. Positive is a need, negative is a want. Always an even number from -10 to +10. For a split item it is how much the people who want it want it.
- **Split**: `yes` when people often disagree about the item: some pack it, others would never. Nobody and nothing decides which side is right.
- **Overrides**: replaces Need (and Split, when the word `split` follows) when the trip has that tag, such as `cold 10` or `long 10 split`. Tags are `hot`, `cold`, `domestic`, `short` (3 days or less) and `long` (10 days or more). If two match, the last one listed wins.
- **Tags**: `cloth` means it can be worn on the plane. `home` means it belongs at home, so KEEP can be the right answer.
- **Line**: the joke shown after the swipe. Lines are about the item, never about what the player did, so they work after any swipe.
- Limits: names 22 characters, lines 54 characters.

## Trip items

| id | Name | kg | Need | Split | Overrides | Tags | Line |
|---|---|---|---|---|---|---|---|
| passport | Passport | 0.1 | 10 | | domestic -4 | | I thought you had it. |
| charger | Phone charger | 0.2 | 10 | | | | Someone always borrows one by day two. |
| wallet | Wallet and cards | 0.2 | 10 | | | | The one thing I checked twice. |
| toothbrush | Toothbrush | 0.1 | 10 | | | | We are not sharing. |
| meds | Regular medication | 0.2 | 8 | | | | Packed none. Will ask to share yours. |
| walkshoes | Comfy walking shoes | 1.5 | 8 | | | cloth | One pair. For everything. Including dinner. |
| adaptor | Travel adaptor | 0.2 | 8 | | domestic -6 | | I buy a new one at every airport. |
| powerbank | Power bank | 0.5 | 8 | | | | One is for gaming. One is for maps. |
| undies_daily | Undies, one per day | 0.5 | 8 | | | cloth | Per day? Every day? |
| coat | Big warm coat | 4.0 | -10 | | cold 10 | cloth | It has to match the photos. |
| swimwear | Swimwear | 0.3 | 4 | yes | hot 8 | cloth | The hotel might have a spa. |
| skincare | 9-step skincare | 3.0 | 10 | yes | | | Soap has one step. |
| makeup | Makeup bag | 2.0 | 10 | yes | | | You said you were ready an hour ago. |
| straightener | Hair straightener | 1.5 | 8 | yes | | | The humidity will win. |
| outfits | 5 just-in-case outfits | 6.0 | 8 | yes | long 10 split | cloth | In case of what? |
| heels | Heels for one dinner | 2.0 | 6 | yes | | cloth | I will be carrying these by 9pm. |
| ringlight | Ring light | 2.5 | 4 | yes | | | The sunset will not light itself. |
| sunscreen | Sunscreen | 0.4 | 10 | yes | cold 6 split | | I don't burn. I go red, then brown. |
| pillowcase | Silk pillowcase | 0.2 | 6 | yes | | | The hotel has pillows. With cases. |
| firstaid | Mini first aid kit | 0.5 | 6 | | | | Guess who always needs the plasters. |
| couplefit | Matching couple outfit | 2.0 | 8 | yes | | cloth | Nobody can ever see these photos. |
| one_undies | One spare undies | 0.1 | 8 | yes | | cloth | Front, back, inside out. Four days. |
| threeinone | 3-in-1 shampoo | 0.5 | 8 | yes | | | Three jobs. None done well. |
| cables | Bag of mystery cables | 2.0 | 6 | yes | | | One of these fits something. |
| console | Handheld console | 1.5 | 8 | yes | | | So this is a holiday for two. |
| protein | Tub of protein powder | 4.0 | 6 | yes | | | Please explain this to customs. |
| drone | Drone | 2.5 | 6 | yes | | | Six minutes of footage. All of trees. |
| speaker | Portable speaker | 2.5 | 6 | yes | | | The whole beach did not ask. |
| jersey | Football jersey | 0.3 | 8 | yes | | cloth | This is my smart-casual. |
| laptop | Laptop for one email | 3.0 | 4 | yes | | | You said you were on leave. |
| same_shorts | Same shorts all week | 0.4 | 8 | yes | cold 4 split | cloth | They reset overnight. |
| novel | Hardback novel | 1.0 | -4 | | | | Page 12 since 2023. |
| towel | Full-size bath towel | 1.5 | -4 | | | | Hotels. Have. Towels. |
| iron | Travel iron | 1.5 | -6 | | | | Creases fall out if you believe. |
| boardgame | Board game | 1.5 | -4 | | | | Last time we did not speak for a day. |
| yogamat | Yoga mat | 1.5 | -4 | | | | It has never been unrolled. |
| detergent | Laundry powder | 1.0 | -4 | | long 8 split | | You will want clean socks by week two. |
| gamingpc | Gaming PC | 9.0 | 10 | yes | | home | It gets lonely. |
| teddy | Childhood teddy | 0.5 | 10 | yes | | home | The name is Mr Buttons. |
| loveletters | Box of love letters | 1.0 | 6 | | | home | Wait. Are these from me? |
| holeyundies | Lucky undies, 3 holes | 0.1 | 8 | yes | | home | Unbeaten since 2015. |
| houseplant | Houseplant | 2.0 | 8 | yes | | home | It has been dead since March. |
| earplugs | Earplugs | 0.1 | 8 | | | | Snoring is the real travel companion. |
| ziplock | Zip-lock bags | 0.2 | 6 | | | | Leaks are a when, not an if. |
| waterbottle | Steel water bottle | 0.9 | 6 | | | | Empty at security. Full by the gate. |
| padlock | Padlock | 0.3 | 4 | | | | Guards the bag. Not the key. |
| whistle | Safety whistle | 0.1 | 2 | yes | | | Only ever blown by accident. |
| ducttape | Roll of duct tape | 0.5 | 6 | yes | | | Fixes shoes, bags and moods. |
| headtorch | Head torch | 0.3 | 6 | yes | | | Looks silly. Works in the dark. |
| sewkit | Sewing kit | 0.2 | 6 | yes | | | One button. Always the one that fails. |
| poncho | Rain poncho | 0.4 | 6 | yes | hot 4 split | | Dry for ten minutes, sweaty for the rest. |
| notebook | Travel notebook | 0.4 | 4 | yes | | | Blank on day one. Blank on day ten. |
| playcards | Deck of playing cards | 0.2 | -2 | | | | Three cards missing since the airport. |
| flipflops | Flip-flops | 0.6 | -2 | | hot 4 | cloth | Loud on every tile floor. |
| sanitiser | Hand sanitiser | 0.2 | 8 | | | | Smells like a hospital with a lemon. |
| lipbalm | Lip balm | 0.1 | 6 | | cold 8 | | Found in three pockets, none of them mine. |
| rainjacket | Rain jacket | 0.6 | 6 | | hot 2, domestic 4 | cloth | It only rains when it is in the bag. |
| bugspray | Insect repellent | 0.3 | 6 | | hot 8 | | The bugs have read the label too. |
| laundrybag | Laundry bag | 0.2 | 6 | | long 8 | | Where the clean and dirty meet. |
| tripsnacks | Snacks for the trip | 0.8 | 6 | | ride 8 | | Gone before the car leaves the driveway. |
| neckpillow | Travel pillow | 0.4 | 8 | yes | long 10 split | | Looks like a lifebuoy, sleeps like a plank. |
| eyemask | Eye mask | 0.1 | 6 | yes | | | Sleeps through the snacks, the landing, everything. |
| sparephone | Spare phone | 0.2 | 6 | yes | | | One for photos, one for panic. |
| sunglasses | Sunglasses | 0.1 | 8 | yes | hot 10 split, cold 4 split | cloth | Cool on the face, lost by lunch. |
| hairdryer | Hairdryer | 0.8 | 6 | yes | | | The hotel one has the strength of a sigh. |
| planeslippers | Slippers for the plane | 0.3 | 6 | yes | long 8 split | cloth | Soft feet at 35,000 feet. |
| kettle | Travel kettle | 0.9 | 6 | yes | | | Boils water and starts arguments about plugs. |
| tripod | Phone tripod | 0.5 | 6 | yes | | | Tiny legs, huge ambitions. |
| packcubes | Packing cubes | 0.6 | 8 | yes | long 10 split | | Neat cubes, then it all comes out anyway. |
| handfan | Hand fan | 0.1 | 6 | yes | hot 8 split | | Pure arm workout, zero breeze. |
| reusablebag | Reusable shopping bag | 0.2 | -2 | | | | Still folded, still feeling smug. |
| miniumbrella | Mini umbrella | 0.4 | -2 | | domestic 0 | | Folds small, inverts big. |
| selfiestick | Selfie stick | 0.3 | -4 | | | | Reach for greatness, or the ceiling fan. |
| buckethat | Bucket hat | 0.2 | -2 | | hot 2 | cloth | Shade for the head, shame for the photos. |
## Moving Day shared items (tutorial)

Moving Day has no scale, so there is no kg column. These 8 plus 4 from the active pack make the 12-item deck.
Before a pack is chosen, Moving Day runs with just these 8.
`l1_gamingpc`, `l1_teddy` and `l1_cables` reuse the pictures for `gamingpc`, `teddy` and `cables`.

| id | Name | Need | Split | Tags | Line |
|---|---|---|---|---|---|
| l1_documents | Important documents | 10 | | | They are in a drawer. Somewhere. |
| l1_sheets | Second set of sheets | 10 | yes | | You wash them and put them back on. |
| l1_pillows | 14 decorative pillows | 8 | yes | | Where do they go at night? The floor. |
| l1_gamingpc | Gaming PC | 10 | yes | | It has its own seatbelt. |
| l1_cables | Drawer of old cables | 8 | yes | | The day I bin it, I will need it. |
| l1_mattress | Mattress | 10 | | | I was fine with the floor. |
| l1_phonebox | Empty phone box | 8 | yes | home | Resale value. |
| l1_teddy | Childhood teddy | 10 | yes | home | It has seen everything. |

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
