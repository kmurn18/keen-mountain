# Keen Mountain: design notes (FULL SPOILERS)

**Premise.** Every so often the mountain keeps the last guest of the winter, until they ring it
goodnight from the summit. You dozed off in the lounge. It is February 1974, and everyone is gone.

**Feel.** First person, fixed views, instant cuts. Click to look closer, arrows to turn, collect and
use items. Little text. Four animals (owl, bear, wolf, hare) run through the whole mountain.

## Areas
Lounge → Ski shop → Plaza → Lift booth → Chairlift ride → Summit → Patrol hut → (bells) → Ending

## Puzzle chain
| # | Puzzle | Where the clue is | Answer | Gives |
|---|---|---|---|---|
| 1 | Bar cabinet, four animal dials | Trail map (east wall): trace each animal's trail to its sign | owl ■, bear ◆◆, wolf ●, hare ◆ | Matches |
| 2 | Fire: log + matches | basket by the hearth | – | Frost clears from the window |
| 3 | Ice block from the bucket, set on the lit hearth | – | – | Shop key |
| 4 | Shop locker, four ski-pattern wheels | Ski rack against the numbered wall. The yellow ski is missing (it is by the lounge doors) | green 8, blue 3, yellow 5, red 7 | Shovel |
| 5 | Dig out the shop's outer door | – | shovel | Plaza |
| 6 | Wax chest, five waxes in order | Forecast board (plaza) + wax chart (shop) | violet, yellow, green, red, blue | Goggles + fuse |
| 7 | Cuckoo clock | Calendar gives the date and sunset (lounge), lift sign gives "40 min before sunset" (plaza) | 4:50 | Lift key |
| 8 | Booth door, seven sliding pegs | Ski tracks round the gates, only visible from the thawed lounge window | L R R L R L L | Booth |
| 9 | Fuse panel, rotate the tiles | self-contained, needs the fuse | all three lamps lit | Lift power |
| 10 | Hut door, four snowflake discs | Signs on the lift towers during the ride; discs are labelled III, I, IV, II | per tower | Hut |
| 11 | Switch grid on the hut cabinet | Lit lodge windows through the telescope | 3×5 pattern | Star chart |
| 12 | Strongbox, four animal wheels | Star chart names the figures, the sky has the star counts | see data.js | Bell hammer + log page |
| 13 | The four bells | Four hidden marks seen only through the goggles: lounge, shop, plaza, hut | owl hare · bear owl · wolf hare · bear wolf | Ending |

## Red herrings (exactly three, by design)
1. **Room 9 key**: on the front desk. The key board only goes up to 8, and it opens nothing.
2. **The numbers on the radio**: the shop radio reads out four digits. They fit no lock.
3. **Biscuit**: a missing-dog poster, paw prints in the plaza, a collar under the snow. No use anywhere.

Hints never point at a herring. All three are named on the end screen.

## Rules
- No dead ends: every area stays reachable and no needed item can be lost.
- All puzzle answers live in `js/data.js`, so clues and locks are drawn from the same values.
