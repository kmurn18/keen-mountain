# RANGE: design notes (full spoilers)

Thursday 17 April 1958 is June Hollis's seventeenth birthday. Lightning strikes at 9:14 and June is gone, and so is her car. You wake in the parlor of the house, with the table laid for four.

Every answer lives in `range/js/data.js`; the locks and the clue papers both read it from there. Hint texts are in `range/js/hints.js`.

| # | Puzzle | Clues that combine | Answer |
|---|---|---|---|
| 1 | Roll-top desk | Head counts on the desk, the gather tally (upstairs hall), the brand guide on the calendar (kitchen) | Lazy V Bar, Box Rocking D, Flying K, Bar Lazy P |
| 2 | Edith's clock | Stopped long clock (8:50), Walt's card (loses 6 minutes a day, set Sundays at 9), calendar (Thursday), Edith's letter | 9:14 |
| 3 | June's door | Photo (Blue came when June was 7), drawing (Blue died when she was 13), Bible (born 1941), growth board | 4 7 6 1 |
| 4 | Flashlight | Kitchen dresser drawer, dry cells from June's radio | Combine them |
| 5 | Fuse box | Load list (desk), rule inside the fuse box door | 30, 10, 25, 20, 15 |
| 6 | Kitchen range | Supper time (sampler), recipe, butcher's slip | In 3:20, out 5:40, 325 |
| 7 | Telephone | Matchbook (ME 4), glow stars, Morse card (cellar) | 634 7305 |
| 8 | Piano | Two halves of a torn waltz, June's music notes, "start from the end" (telephone) | D B F C D A E G |
| 9 | Doll's house | Walt's pump log, Edith's letter, the sheriff's report | Walt cellar, Edith kitchen, Ray June's room, June barn |
| 10 | Barn doors | Storm log (three counts), almanac (five counts a mile), township map | 4 7 2 0 |
| 11 | Barn cabinet | Feed note, horses photo | 6 2 3 5 |
| 12 | Ignition wires | Manual page, firing order on the engine, rotor arrow | Clockwise 1 4 2 6 3 5 |
| 13 | Gate key | Edith's note, the year Blue died | Peaches 1954 |
| 14 | Cold start | Visor card, barn thermometer, June's log | Neutral, half choke, 4 pushes |
| 15 | The drive | Township map, 12 miles to one gallon, radio news, notice at the gate | S4 W2 N1 W1 S1 W1 N1 W1 |

Red herrings, three of them, all named on the last screen: the glass eye, the count scratched in the wardrobe, and the knocking in the well.

## Tests

- `node range/tests/play.mjs 1200x800` plays the whole game with real clicks. Add a folder name to save pictures. After a full run, `STEPS=17 PART=1/3` (2/3, 3/3) plays thirds side by side from saved steps and checks that they join up.
- `node range/tests/monkey.mjs 7 house` plays at random from `house`, `yard`, `barn` or `road`, looking for dead ends, lost items and moments with no hint.
- `node range/tests/ui.mjs` checks the title, hints, menus, saving and ending.
- `node range/tests/reach.mjs 390x844 3` measures how much of the screen each clickable thing gets, in every view, at one of five stages of the game (0 to 4). Leave the stage off to check them all, which takes several minutes.
