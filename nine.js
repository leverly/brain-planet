// Standard Sudoku. The generator and the in-game hint button share the
// same deductions. Never read the solution to decide which move to teach.
const nineStep = (() => {
  const cells = Array.from({ length: 81 }, (_, i) => i);
  const units = Array.from({ length: 27 }, () => []);
  const groups = cells.map((i) => {
    const row = Math.floor(i / 9),
      col = i % 9;
    const ids = [
      row,
      9 + col,
      18 + Math.floor(row / 3) * 3 + Math.floor(col / 3),
    ];
    for (const id of ids) units[id].push(i);
    return ids;
  });
  const label = (g) =>
    "第 " + ((g % 9) + 1) + [" 行", " 列", " 宫"][Math.floor(g / 9)];
  const digit = (bit) => 32 - Math.clz32(bit);
  const single = (m) => m && !(m & (m - 1));
  function findMove(masks, preferred) {
    const i = single(masks[preferred]) ? preferred : masks.findIndex(single);
    if (i >= 0) return { i, v: digit(masks[i]) };
    for (let j = 0; j < units.length; j++) {
      let once = 0,
        multi = 0;
      for (const k of units[j]) {
        multi |= once & masks[k];
        once |= masks[k];
      }
      const only = once & ~multi;
      if (only) {
        const bit = only & -only;
        return {
          i: units[j].find((k) => masks[k] & bit),
          v: digit(bit),
          unit: ["行", "列", "宫"][Math.floor(j / 9)],
        };
      }
    }
  }
  // If every home for a digit in one unit also lies inside another unit,
  // the remainder of the latter cannot contain that digit.
  function lock(masks) {
    for (let g = 0; g < 27; g++) {
      for (let bit = 1; bit <= 256; bit <<= 1) {
        let common = -1;
        for (const k of units[g]) {
          if (!(masks[k] & bit)) continue;
          const [r, c, b] = groups[k];
          common &= g < 18 ? 1 << b : (1 << r) | (1 << c);
          if (!common) break;
        }
        if (common <= 0) continue;
        const h = digit(common & -common) - 1;
        let changed = false;
        for (const k of units[h]) {
          if (!groups[k].includes(g) && masks[k] & bit) {
            masks[k] &= ~bit;
            changed = true;
          }
        }
        if (changed)
          return {
            type: "lock",
            text:
              label(g) +
              "的 " +
              digit(bit) +
              " 只在" +
              label(h) +
              "，后者其余格排除它。",
          };
      }
    }
  }
  function pair(masks) {
    for (let g = 0; g < 27; g++) {
      for (const i of units[g]) {
        const m = masks[i],
          low = m & -m;
        if (!single(m ^ low)) continue;
        const j = units[g].find((k) => k > i && masks[k] === m);
        if (j === undefined) continue;
        let changed = false;
        for (const k of units[g])
          if (k !== i && k !== j && masks[k] & m) {
            masks[k] &= ~m;
            changed = true;
          }
        if (changed)
          return {
            type: "pair",
            text:
              label(g) +
              "有两格都只剩下 " +
              digit(low) +
              " 和 " +
              digit(m ^ low) +
              "，其他格可排除这两个数。",
          };
      }
    }
  }
  return (board, preferred, allowLocks = true, allowPairs = true) => {
    const used = Array(27).fill(0);
    for (const i of cells)
      if (board[i]) for (const u of groups[i]) used[u] |= 1 << (board[i] - 1);
    const masks = groups.map(([r, c, b], k) =>
      board[k] ? 0 : 511 & ~(used[r] | used[c] | used[b]),
    );
    const steps = [];
    for (;;) {
      const move = findMove(masks, preferred);
      if (move) return { ...move, steps };
      const deduction =
        (allowLocks && lock(masks)) || (allowPairs && pair(masks));
      if (!deduction) return;
      steps.push(deduction);
    }
  };
})();
