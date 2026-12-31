// Every puzzle answer lives here. Clue art and locks both read these values,
// so changing an answer changes its clue too.
export const ANIMALS = ['owl', 'bear', 'wolf', 'hare'];
export const SHAPES = ['circle', 'square', 'diamond', 'double'];

export const TRAILS = { wolf: 'circle', owl: 'square', hare: 'diamond', bear: 'double' };
export const CABINET = ['owl', 'bear', 'wolf', 'hare']; // dial order

export const SKIS = [
  { id: 'red', color: '#c23b2e', trim: '#f6e7cf', pattern: 'chevron', h: 7 },
  { id: 'yellow', color: '#e7ad2c', trim: '#6b3f14', pattern: 'dots', h: 5 },
  { id: 'blue', color: '#2d6da8', trim: '#e9f1f5', pattern: 'stripes', h: 3 },
  { id: 'black', color: '#2b2b30', trim: '#d9c9a8', pattern: 'bar', h: 6 },
  { id: 'green', color: '#2f8059', trim: '#f0e6c4', pattern: 'zigzag', h: 8 },
  { id: 'white', color: '#e9e4da', trim: '#b6402f', pattern: 'cross', h: 4 },
];
export const LOCKER = ['green', 'blue', 'yellow', 'red'];
export const LOCKER_CODE = LOCKER.map(id => SKIS.find(s => s.id === id).h);

export const WAXES = [
  { id: 'red', color: '#c8382d', range: '25 to 31' },
  { id: 'green', color: '#3c8f57', range: '7 and below' },
  { id: 'yellow', color: '#ecb731', range: '32 and above' },
  { id: 'blue', color: '#2f6fb3', range: '8 to 16' },
  { id: 'violet', color: '#7a4fa3', range: '17 to 24' },
];
export const FORECAST = [['Mon', 19], ['Tue', 34], ['Wed', 3], ['Thu', 27], ['Fri', 12]];
export const waxFor = t => t >= 32 ? 'yellow' : t >= 25 ? 'red' : t >= 17 ? 'violet' : t >= 8 ? 'blue' : 'green';
export const WAX_ORDER = FORECAST.map(d => waxFor(d[1]));

export const TODAY = 18;
export const SUNSETS = [['1 – 7', '5:10'], ['8 – 14', '5:20'], ['15 – 21', '5:30'], ['22 – 28', '5:40']];
export const LAST_CHAIR_BEFORE = 40;
export const CLOCK = { h: 4, m: 50 };

export const GATES = [0, 1, 1, 0, 1, 0, 0]; // 0 = track passes left of the pole, 1 = right

export const TOWERS = [4, 2, 1, 3];       // snowflake on towers I to IV
export const DISC_TOWER = [2, 0, 3, 1];   // which tower each door disc stands for
export const DISCS = DISC_TOWER.map(t => TOWERS[t]);
export const ROMAN = ['I', 'II', 'III', 'IV'];

export const WINDOWS = [
  [0, 1, 0, 0, 1],
  [1, 0, 1, 1, 0],
  [0, 0, 1, 0, 1],
];

// Constellations: points in a unit square, edges between them. Star count = points.
export const STARS = {
  hare: { p: [[.30, .02], [.38, .30], [.58, .05], [.52, .36], [.72, .62], [.34, .72]], e: [[0, 1], [2, 3], [1, 3], [3, 4], [4, 5], [5, 1]] },
  wolf: { p: [[.02, .30], [.22, .12], [.30, .34], [.55, .36], [.80, .34], [.99, .10], [.80, .78], [.34, .80]], e: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7]] },
  owl: { p: [[.22, .08], [.50, .22], [.78, .08], [.84, .55], [.50, .95], [.16, .55], [.50, .55]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6]] },
  bear: { p: [[.03, .42], [.18, .24], [.45, .16], [.74, .20], [.95, .40], [.90, .85], [.66, .60], [.34, .60], [.22, .86]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 8], [7, 0]] },
};
export const BOX = ['wolf', 'hare', 'bear', 'owl'];
export const BOX_CODE = BOX.map(a => STARS[a].p.length);

// Hidden marks, in order: lounge, shop, plaza, hut
export const SONG = [['owl', 'hare'], ['bear', 'owl'], ['wolf', 'hare'], ['bear', 'wolf']];
export const MELODY = SONG.flat();

export const RADIO = ['four', 'one', 'nine', 'six'];

// Fuse panel. Bits: 1 north, 2 east, 4 south, 8 west. Power enters west of row 1;
// lamps hang east of rows 0, 2 and 3. FUSE_SLOT is the missing tile.
export const PANEL = [
  [6, 10, 14, 10],
  [13, 3, 5, 9],
  [5, 7, 3, 10],
  [3, 10, 10, 10],
];
export const FUSE_SLOT = [0, 2];
export const PANEL_START = [[2, 1, 1, 1], [1, 3, 1, 0], [1, 2, 3, 1], [2, 1, 1, 1]];
export const LAMPS = [0, 2, 3];
export const rot = (m, r) => { for (r &= 3; r--;) m = ((m << 1) & 15) | (m >> 3); return m; };
export function flow(turns, hasFuse) {
  const at = (r, c) => (!hasFuse && r === FUSE_SLOT[0] && c === FUSE_SLOT[1]) ? 0 : rot(PANEL[r][c], turns[r][c]);
  const live = PANEL.map(r => r.map(() => false));
  const lamps = LAMPS.map(() => false);
  const q = [];
  if (at(1, 0) & 8) { live[1][0] = true; q.push([1, 0]); }
  while (q.length) {
    const [r, c] = q.pop(), m = at(r, c);
    for (const [bit, dr, dc, back] of [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]]) {
      if (!(m & bit)) continue;
      const R = r + dr, C = c + dc;
      if (C === 4) { const i = LAMPS.indexOf(r); if (i >= 0) lamps[i] = true; continue; }
      if (R < 0 || R > 3 || C < 0 || live[R][C]) continue;
      if (at(R, C) & back) { live[R][C] = true; q.push([R, C]); }
    }
  }
  return { live, lamps, done: lamps.every(Boolean) };
}
