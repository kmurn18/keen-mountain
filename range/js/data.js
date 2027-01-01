// Every puzzle answer in RANGE. Clues and locks both read from here.
// The night: Thursday 17 April 1958, June's seventeenth birthday. Lightning at 9:14.

// 1. Roll-top desk. Each wheel's plate is a head count; the tally gives the outfit and its brand in words.
// A mark is [letter, modifiers...]. `side` is the bar: L before the letter, R after it.
export const M = (l, o = {}) => ({ l, ...o });
export const DESK = [
  { head: 41, name: 'Voss', brand: 'Lazy V Bar', opts: [M('V', { bar: 'R' }), M('V', { lazy: 1, bar: 'L' }), M('V', { fly: 1, lazy: 1 }), M('V', { lazy: 1, bar: 'R' }), M('V', { rock: 1, bar: 'R' }), M('V', { lazy: 1 })], a: 3 },
  { head: 18, name: 'Dunn', brand: 'Box Rocking D', opts: [M('D', { box: 1 }), M('D', { rock: 1, bar: 'L' }), M('D', { box: 1, lazy: 1 }), M('D', { rock: 1 }), M('D', { fly: 1, box: 1 }), M('D', { box: 1, rock: 1 })], a: 5 },
  { head: 27, name: 'Keller', brand: 'Flying K', opts: [M('K', { rock: 1 }), M('K', { fly: 1, bar: 'R' }), M('K', { fly: 1 }), M('K', { lazy: 1, fly: 1 }), M('K', { bar: 'L' }), M('K', { box: 1 })], a: 2 },
  { head: 33, name: 'Pruett', brand: 'Bar Lazy P', opts: [M('P', { lazy: 1, bar: 'R' }), M('P', { bar: 'L' }), M('P', { lazy: 1, rock: 1 }), M('P', { lazy: 1 }), M('P', { lazy: 1, bar: 'L' }), M('P', { bar: 'R', rock: 1 })], a: 4 },
];
export const TALLY = [['Keller', 27, 'Flying K'], ['Hollis', 64, 'Rocking H'], ['Pruett', 33, 'Bar Lazy P'], ['Voss', 41, 'Lazy V Bar'], ['Tully', 9, 'Box T'], ['Dunn', 18, 'Box Rocking D']];

// 2. Edith's clock. The long clock stopped at 8:50 and loses 6 minutes a day, set right Sundays at 9.
export const LONG = [8, 50], LOSES = 6, STRUCK = [9, 14];
// 3. June's door: her height the year Blue came and the year he died. Born 17 April 1941.
export const BORN = 1941, CAME = 7, WENT = 13;
export const HEIGHTS = { 1945: 39, 1946: 41, 1947: 44, 1948: 47, 1949: 49, 1950: 52, 1951: 54, 1952: 56, 1953: 59, 1954: 61, 1955: 63, 1956: 64, 1957: 65 };
export const JUNE_DOOR = [...String(HEIGHTS[BORN + CAME]), ...String(HEIGHTS[BORN + WENT])].map(Number);

// 4. Fuse box: watts over 110 is amps, then the next fuse up.
export const SIZES = [10, 15, 20, 25, 30];
export const LOADS = [
  { n: 'RANGE', l: [['Oven', 1900], ['Four burners', 1290]] }, { n: 'PARLOR', l: [['Six lamps, 100 each', 600], ['Radio', 280]] },
  { n: 'PUMP', l: [['Motor', 2640]] }, { n: 'UPSTAIRS', l: [['Five lamps, 100 each', 500], ['Heater', 1480]] }, { n: 'KITCHEN', l: [['Four lamps, 100 each', 400], ['Icebox', 330], ['Iron', 700]] },
];
export const FUSES = LOADS.map(c => SIZES.find(s => s >= c.l.reduce((a, b) => a + b[1], 0) / 110));

// 5. The range. Supper at six, twenty minutes' rest, 35 minutes a pound, four pounds.
export const ROAST = { supper: 18 * 60, rest: 20, perLb: 35, lb: 4, temp: 325 };
const hm = m => [Math.floor(m / 60) % 12 || 12, m % 60];
export const STOP = hm(ROAST.supper - ROAST.rest), START = hm(ROAST.supper - ROAST.rest - ROAST.perLb * ROAST.lb), TEMPS = [0, 250, 275, 300, 325, 350, 375, 400];

// 6. Stars over June's bed: four rows of Morse. With the exchange it makes the telephone number.
export const EXCHANGE = 'MEridian 4', LAST4 = [7, 3, 0, 5];
export const MORSE = ['-----', '.----', '..---', '...--', '....-', '.....', '-....', '--...', '---..', '----.'];
export const PHONE = '634' + LAST4.join('');
// 7. June's song, in two halves of sheet music; the voice says to play it backwards.
export const SONG = ['G4', 'E4', 'A4', 'D5', 'C5', 'F4', 'B4', 'D4'], PLAY = [...SONG].reverse();
// 8. Doll's house at 9:14.
export const PLACES = ['bedroom', 'landing', 'june', 'parlor', 'kitchen', 'cellar', 'porch', 'barn'];
export const DOLLS = { walt: 'cellar', edith: 'kitchen', ray: 'june', june: 'barn' };

// 9. Where it strikes: five counts to the mile, on a six by six township.
export const TOWN = 4, RNG = 7, AT = { house: [5, 0], school: [4, 3], mill: [1, 5] }, STRIKE = [1, 3];
export const COUNTS = { house: 25, school: 15, mill: 10 };
export const section = (x, y) => y * 6 + (y % 2 ? x + 1 : 6 - x);
export const BARN = [TOWN, RNG, ...String(section(...STRIKE))].map(Number);
// 10. Tool cabinet: scoops of feed, in stall order from the barn door.
export const STALLS = ['Dolly', 'Pepper', 'Ash', 'Queenie'], SCOOPS = { Pepper: 2, Ash: 3, Dolly: 6, Queenie: 5 };
export const CABINET = STALLS.map(n => SCOOPS[n]);
// 11. Distributor: firing order, the way the rotor turns. Towers are numbered clockwise from the marked one.
export const FIRING = [1, 5, 3, 6, 2, 4], TOWERS = [FIRING[0], ...FIRING.slice(1).reverse()];
// 12. Cold start: 45 degrees outside. One push for each 5 under 60, and one more, because she's a Hollis.
export const DEGREES = 45, PUMPS = (60 - DEGREES) / 5 + 1, CHOKE = 1, GEARS = ['1', '2', '3', 'R', 'N'];
// 13. Gate key: the peaches of the spring Blue died.
export const JARS = ['Peaches', 'Plums', 'Beans', 'Tomatoes'], JAR_YEARS = [1951, 1952, 1953, 1954, 1955, 1956], GATE_JAR = ['Peaches', BORN + WENT];

// 14. The drive. Section corners, one mile apart. Twelve miles to the one gallon.
export const MILES = 12, GATE = [5, 1], OUT = [0, 4];
const line = (n, ...p) => { const e = []; for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [X, Y] = p[i], dx = Math.sign(X - x), dy = Math.sign(Y - y); while (x !== X || y !== Y) { e.push([n, [x, y], [x + dx, y + dy]]); x += dx; y += dy; } } return e; };
export const ROADS = [
  ...line('Ranch Road', [5, 1], [5, 5]), ...line('County 9', [6, 2], [0, 2]), ...line('School Road', [3, 0], [3, 6]), ...line('Mill Road', [1, 2], [1, 6]),
  ...line('Highway spur', [4, 4], [0, 4]), ...line('Dunn Lane', [4, 2], [4, 4]), ...line('South Road', [5, 5], [1, 5]), ...line('Voss Cutoff', [2, 2], [2, 5]),
];
const id = (a, b) => [a, b].map(p => p.join()).sort().join('|');
export const edge = (a, b) => ROADS.find(([, p, q]) => id(p, q) === id(a, b));
export const CREEK = [[2.9, -.2], [2.75, .7], [2.45, 1.3], [2.4, 2.1], [2.15, 2.5], [1.8, 2.75], [1.45, 3.3], [1.5, 4], [1.62, 4.5], [1.45, 5], [1.55, 5.6], [1.4, 6.2]];
// Shut tonight: the first two are on the radio, the third is on the notice at the gate.
export const SHUT = { water: [[4, 2], [5, 2]], bridge: [[1, 4], [2, 4]], poles: [[2, 5], [3, 5]] };
export const shut = (a, b) => Object.keys(SHUT).find(k => id(...SHUT[k]) === id(a, b));
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // north, east, south, west
