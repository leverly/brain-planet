// Independent uniqueness check with a two-solution cutoff. Used only offline.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const root = __dirname + "/../";
const step = vm.runInNewContext(
  fs.readFileSync(root + "nine.js", "utf8") + "\nnineStep",
);
let seed = 3729201;
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed * n) / 4294967296);
}
function shuffled(a) {
  a = a.slice();
  for (let k = a.length - 1; k > 0; k--) {
    const j = rand(k + 1);
    [a[j], a[k]] = [a[k], a[j]];
  }
  return a;
}
const range = (n) => Array.from({ length: n }, (_, k) => k);
const count = range(512).map((x) => x.toString(2).split("1").length - 1);
const r = range(81).map((x) => Math.floor(x / 9)),
  c = range(81).map((x) => x % 9),
  b = range(81).map((x) => Math.floor(x / 27) * 3 + Math.floor(c[x] / 3));
function solutions(a, build = false) {
  const rows = Array(9).fill(0),
    cols = rows.slice(),
    boxes = rows.slice(),
    empty = [];
  for (let i = 0; i < 81; i++)
    if (a[i]) {
      const x = 1 << (a[i] - 1);
      if ((rows[r[i]] | cols[c[i]] | boxes[b[i]]) & x) return 0;
      rows[r[i]] |= x;
      cols[c[i]] |= x;
      boxes[b[i]] |= x;
    } else empty.push(i);
  function visit(k) {
    if (k === empty.length) return 1;
    let index,
      mask,
      min = 10;
    for (let j = k; j < empty.length; j++) {
      const i = empty[j],
        bits = 511 & ~(rows[r[i]] | cols[c[i]] | boxes[b[i]]);
      if (!bits) return 0;
      if (count[bits] < min) {
        index = j;
        mask = bits;
        min = count[bits];
        if (min === 1) break;
      }
    }
    const i = empty[index];
    empty[index] = empty[k];
    empty[k] = i;
    let total = 0;
    while (mask) {
      let options = mask;
      for (let x = build ? rand(count[mask]) : 0; x > 0; x--)
        options &= options - 1;
      const bit = options & -options;
      rows[r[i]] |= bit;
      cols[c[i]] |= bit;
      boxes[b[i]] |= bit;
      if (build) a[i] = 32 - Math.clz32(bit);
      total += visit(k + 1);
      if (build && total) return 1;
      rows[r[i]] ^= bit;
      cols[c[i]] ^= bit;
      boxes[b[i]] ^= bit;
      if (total >= 2) break;
      mask ^= bit;
    }
    empty[k] = empty[index];
    empty[index] = i;
    return total;
  }
  return visit(0);
}
function rate(a, sol, locks = true, pairs = true) {
  const board = a.slice();
  let hidden = 0,
    lock = 0,
    pair = 0;
  while (board.includes(0)) {
    const m = step(board, undefined, locks, pairs);
    if (!m) return;
    assert.equal(m.v, sol[m.i]);
    board[m.i] = m.v;
    if (m.unit) hidden++;
    for (const d of m.steps)
      if (d.type === "lock") lock++;
      else pair++;
  }
  return { hidden, lock, pair };
}
function build() {
  const pools = Array.from({ length: 6 }, () => []);
  for (let t = 0; t < 1800; t++) {
    const sol = Array(81).fill(0);
    assert(solutions(sol, true));
    const a = sol.slice(),
      sample = 26 + rand(24);
    let holes = 0,
      added = false;
    for (const i of shuffled(range(81))) {
      a[i] = 0;
      if (solutions(a) !== 1) {
        a[i] = sol[i];
        continue;
      }
      holes++;
      if (holes !== sample && holes < 50) continue;
      const score = rate(a, sol);
      if (!score) break;
      const { hidden, lock, pair } = score;
      const needPair = pair && !rate(a, sol, true, false);
      const needLock = lock && !rate(a, sol, false, true);
      const bucket =
        needPair && needLock
          ? 5
          : needPair
            ? 4
            : needLock && !pair
              ? 3
              : lock || pair
                ? -1
                : hidden >= 5
                  ? 2
                  : hidden
                    ? 1
                    : 0;
      if (bucket < 0 || (bucket <= 2 && added) || (bucket > 2 && holes < 50))
        continue;
      if (bucket <= 2) added = true;
      pools[bucket].push({
        n: 9,
        puzzle: a.join(""),
        solution: sol.join(""),
        count: holes,
        ...score,
        skill: bucket,
      });
      if (bucket >= 3) break;
    }
    if (t % 100 === 99) {
      console.log(t + 1, pools.map((a) => a.length).join(" "));
      if (pools.every((p) => new Set(p.map((q) => q.solution)).size >= 25))
        break;
    }
  }
  const selected = [],
    seen = new Set();
  const quotas = [10, 10, 12, 10, 10, 8];
  for (const [skill, pool] of pools.entries()) {
    pool.sort((a, b) => a.count - b.count || a.hidden - b.hidden);
    const [lo, hi] = [
      [26, 42],
      [40, 49],
      [48, 53],
      [50, 55],
      [51, 56],
      [52, 57],
    ][skill];
    for (let j = 0; j < quotas[skill]; j++) {
      const progress = j / (quotas[skill] - 1),
        target = lo + (hi - lo) * progress;
      const cost = (p) =>
        Math.abs(p.count - target) * 4 +
        Math.abs(
          p.hidden -
            ([0, 1, 5, 5, 5, 5][skill] +
              [0, 3, 12, 14, 14, 18][skill] * progress),
        ) *
          0.32 +
        Math.abs(p.lock + p.pair - 1 - progress * 5) * 0.45;
      const candidate = pool
        .filter((p) => !seen.has(p.solution))
        .sort((a, b) => cost(a) - cost(b))[0];
      if (!candidate) throw Error("Insufficient puzzles at " + skill);
      seen.add(candidate.solution);
      selected.push(candidate);
    }
  }
  console.log(
    selected
      .map((x) => [x.count, x.hidden, x.lock, x.pair].join("/"))
      .join(" "),
  );
  fs.writeFileSync(
    root + "nine-boards.js",
    "// Generated with node tests/nine.cjs\nconst nineBoards=" +
      JSON.stringify(selected) +
      ";\n",
  );
}
if (require.main === module) build();
module.exports = { solutions, rate };
