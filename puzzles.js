// Reconstruct each ticket's original puzzle independently of animation randomness.
let puzzleSeed;
function randomIndex(n) {
  puzzleSeed = (Math.imul(1664525, puzzleSeed) + 1013904223) >>> 0;
  return Math.floor((n * puzzleSeed) / 4294967296);
}
const sign24 = ["＋", "−", "×", "÷"];
function format24(n) {
  for (let b = 1; b < 100; b++)
    if (Math.abs(Math.round(n * b) - n * b) < 1e-7)
      return b === 1 ? String(Math.round(n)) : Math.round(n * b) + "/" + b;
  return String(+n.toFixed(4));
}
function solve24(cards, mode = "all", depth = 0, last = -1) {
  if (cards.length === 1) return Math.abs(cards[0] - 24) < 1e-7 ? [] : null;
  for (let i = 0; i < cards.length; i++)
    for (let j = 0; j < cards.length; j++) {
      if (
        i === j ||
        (mode === "chain" && depth > 0 && i !== last && j !== last)
      )
        continue;
      const a = cards[i],
        b = cards[j];
      for (const op of [0, 2, 1, 3]) {
        if (
          ((op === 0 || op === 2) && i > j) ||
          (op === 3 && Math.abs(b) < 1e-8)
        )
          continue;
        const result = [a + b, a - b, a * b, a / b][op];
        if (mode !== "all" && !Number.isInteger(result)) continue;
        const rest = cards.slice();
        rest[i] = result;
        rest.splice(j, 1);
        const tail = solve24(rest, mode, depth + 1, i - Number(i > j));
        if (tail) return [{ i, j, op, result }, ...tail];
      }
    }
  return null;
}
const directions = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];
function lineInfo(a, n, j, color, dir) {
  const [dx, dy] = dir,
    ends = [];
  let length = 1;
  for (let d of [-1, 1]) {
    let x = (j % n) + d * dx,
      y = Math.floor(j / n) + d * dy;
    while (x >= 0 && x < n && y >= 0 && y < n) {
      const index = y * n + x;
      if (a[index] !== color) {
        if (!a[index]) ends.push(index);
        break;
      }
      length++;
      x += d * dx;
      y += d * dy;
    }
  }
  return { length, ends };
}
function chessScores(a, n, j, player) {
  return directions.map((dir) => lineInfo(a, n, j, player, dir));
}
function meetsGoal(a, n, j, l) {
  if (a[j]) return false;
  const lines = chessScores(a, n, j, l === 1 ? 2 : 1);
  if (l < 2) return lines.some((v) => v.length >= 5);
  if (l === 2) return lines.some((v) => v.length === 4 && v.ends.length === 2);
  const attack = lines.filter((v) => v.length === 4 && v.ends.length);
  return attack.length >= 2 && new Set(attack.flatMap((v) => v.ends)).size >= 2;
}
function chessPuzzle(l) {
  const a = Array(81).fill(0),
    spin = rand(4),
    mirror = rand(2);
  const setup = [
    [
      [2, 4, 1],
      [3, 4, 1],
      [4, 4, 1],
      [6, 4, 1],
      [4, 5, 2],
      [3, 3, 2],
      [5, 5, 2],
      [2, 5, 2],
    ],
    [
      [2, 2, 2],
      [3, 3, 2],
      [5, 5, 2],
      [6, 6, 2],
      [4, 2, 1],
      [4, 3, 1],
      [3, 5, 1],
      [2, 4, 1],
    ],
    [
      [2, 4, 1],
      [3, 4, 1],
      [5, 4, 1],
      [5, 3, 1],
      [4, 5, 2],
      [3, 3, 2],
      [2, 5, 2],
      [5, 2, 2],
    ],
    [
      [2, 4, 1],
      [3, 4, 1],
      [5, 4, 1],
      [4, 2, 1],
      [4, 3, 1],
      [4, 5, 1],
      [1, 4, 2],
      [4, 1, 2],
      [3, 3, 2],
      [5, 5, 2],
      [6, 3, 2],
      [2, 6, 2],
    ],
  ][l];
  const shiftX = rand(3) - 1,
    shiftY = rand(3) - 1;
  for (let [x, y, v] of setup) {
    if (mirror) x = 8 - x;
    for (let k = 0; k < spin; k++) [x, y] = [8 - y, x];
    a[(y + shiftY) * 9 + x + shiftX] = v;
  }
  return a;
}
function bestStone(a, n, player) {
  let best = -Infinity,
    index;
  a.forEach((v, i) => {
    if (v) return;
    let score =
      -Math.abs((i % n) - (n - 1) / 2) -
      Math.abs(Math.floor(i / n) - (n - 1) / 2);
    for (let c of [player, 3 - player]) {
      const lines = chessScores(a, n, i, c);
      for (let { length, ends } of lines)
        score +=
          length >= 5
            ? c === player
              ? 1e8
              : 1e7
            : ends.length
              ? Math.pow(8, length) * ends.length
              : 0;
    }
    if (score > best) {
      index = i;
      best = score;
    }
  });
  return index;
}
function sudoku(l, course) {
  if (course?.puzzle) return sudokuLesson(course);
  const n = course?.n ?? (l < 2 ? 4 : 6),
    m = n / 2,
    total = course?.count ?? [4, 8, 12, 19][l];
  const rows = shuffle(range(m)).flatMap((j) => shuffle([j * 2, j * 2 + 1]));
  const cols = shuffle([0, 1]).flatMap((j) =>
    shuffle(range(m)).map((k) => k + m * j),
  );
  const d = shuffle(range(n)).map((x) => x + 1);
  const sol = rows.flatMap((r) =>
    cols.map((c) => d[((r % 2) * m + Math.floor(r / 2) + c) % n]),
  );
  const peer = (i, j) =>
    i % n === j % n ||
    Math.floor(i / n) === Math.floor(j / n) ||
    (Math.floor(i / (2 * n)) === Math.floor(j / (2 * n)) &&
      Math.floor((i % n) / m) === Math.floor((j % n) / m));
  // Reverse the removal order to obtain a proof by single candidates.
  for (let t = 0; t < 48; t++) {
    const a = sol.slice(),
      blank = [];
    for (let i of shuffle(range(n * n))) {
      const used = new Set(a.filter((v, j) => v && i !== j && peer(i, j)));
      if (used.size === n - 1) {
        a[i] = 0;
        blank.unshift(i);
      }
      if (blank.length === total) return { sol, a, blank, n, peer };
    }
  }
  // Verified fallback layouts in the same row and column permutation.
  const cells =
    n === 4
      ? [2, 9, 14, 12, 5, 7, 0, 1]
      : [
          12, 22, 19, 5, 32, 28, 1, 17, 35, 7, 25, 23, 10, 21, 34, 24, 26, 11,
          27, 33,
        ];
  const a = sol.slice(),
    blank = [];
  for (let i of cells.slice(0, total)) {
    let j = rows.indexOf(Math.floor(i / n)) * n + cols.indexOf(i % n);
    a[j] = 0;
    blank.unshift(j);
  }
  return { sol, a, blank, n, peer };
}
function arithmetic(l, count = 5) {
  const rows = [];
  while (rows.length < count) {
    const x = 2 + rand(8),
      y = 2 + rand(8),
      op = rand(2);
    let q, v, tip;
    if (l < 2) {
      const sum = l === 0 ? 4 + rand(7) : 11 + rand(10),
        part = 1 + rand(Math.min(9, sum - 1)),
        other = sum - part;
      v = op ? sum : other;
      q = op ? other + " + " + part : sum + " − " + part;
      tip = op
        ? l && other < 10
          ? "先从 " + part + " 里拿 " + (10 - other) + "，凑成 10。"
          : "从 " + other + " 往后数 " + part + " 个数。"
        : "想一想，" + part + " 加多少等于 " + sum + "？";
    } else if (l === 2) {
      v = op ? x * y : x;
      q = op ? x + " × " + y : x * y + " ÷ " + y;
      tip = op
        ? "先算 " + (x - 1) + " × " + y + "，再加 " + y + "。"
        : "想一想，" + y + " 乘几得到 " + x * y + "？";
    } else {
      const z = 1 + rand(Math.min(9, x * y - 1));
      v = op ? x * y + z : x * y - z;
      q = op ? z + " + " + x + " × " + y : x + " × " + y + " − " + z;
      tip =
        "先算 " +
        x +
        " × " +
        y +
        " = " +
        x * y +
        "，再" +
        (op ? "加" : "减") +
        " " +
        z +
        "。";
    }
    if (rows.some((r) => r.q === q)) continue;
    const pool = shuffle(
      [
        ...new Set([v + 1, v - 1, v + 2, v - 2, v + y, v - y, v + 3, v - 3]),
      ].filter((x) => x >= 0 && x !== v && x <= [10, 20, 81, 90][l]),
    );
    rows.push({ q, v, tip, choices: shuffle([v, ...pool.slice(0, 3)]) });
  }
  return rows;
}
function adjacent(i, n) {
  return [
    i - n,
    i + n,
    ...(i % n ? [i - 1] : []),
    ...(i % n < n - 1 ? [i + 1] : []),
  ].filter((j) => j >= 0 && j < n * n);
}
const distance = (i, j, n) =>
  Math.abs((i % n) - (j % n)) + Math.abs(Math.floor(i / n) - Math.floor(j / n));
const targetBoard = (n) => range(n * n).map((i) => (i + 1) % (n * n));
function slideBoard(l, course) {
  const n = course?.n ?? (l === 3 ? 4 : 3),
    total = course?.count ?? [3, 8, 14, 18][l],
    a = targetBoard(n),
    path = [];
  // Each move increases the Manhattan lower bound by 1. Reversal attains it.
  function grow(b) {
    if (path.length === total) return true;
    for (let j of shuffle(adjacent(b, n))) {
      const x = a[j];
      if (distance(b, x - 1, n) <= distance(j, x - 1, n)) continue;
      a[b] = x;
      a[j] = 0;
      path.push(b);
      if (grow(j)) return true;
      a[j] = x;
      a[b] = 0;
      path.pop();
    }
    return false;
  }
  if (!grow(n * n - 1)) throw Error("缺少可达局面");
  return { a, path, n };
}
function nextSlide(a, n, path) {
  const b = a.indexOf(0);

  // Search a bounded neighbourhood for a shorter route after a detour.
  const h = a.reduce((s, x, i) => s + (x ? distance(i, x - 1, n) : 0), 0);
  let budget = 18000;
  function search(space, prev, score, depth) {
    if (!score) return [];
    if (depth < score || --budget < 0) return false;
    for (const i of adjacent(space, n)) {
      if (i === prev) continue;
      const x = a[i],
        delta = distance(space, x - 1, n) - distance(i, x - 1, n);
      a[space] = x;
      a[i] = 0;
      const ok = search(i, space, score + delta, depth - 1);
      a[i] = x;
      a[space] = 0;
      if (ok) {
        ok.push(i);
        return ok;
      }
    }
    return false;
  }
  let limit = h;
  for (; limit < path.length && budget > 0; limit += 2) {
    const found = search(b, -1, h, limit);
    if (found) {
      // Commit the entire shorter path. Every recommended move now pops one step.
      path.splice(0, path.length, ...found);
      return path.at(-1);
    }
  }
  return path.at(-1);
}
const silhouettes = [
  [
    "M0 3L2 3L2 1Z",
    "M2 1L2 3L4 3Z",
    "M1 3L2 3L2 4Z",
    "M2 3L3 3L3 4L2 4Z",
    "M3 3L4 3L3 4Z",
    "M0 3L1 3L2 4L1 4Z",
    "M2 1L2 -1L3 0Z",
  ],
  [
    "M1 0L1 2L3 2Z",
    "M1 0L3 0L3 2Z",
    "M0 2L1 1L1 2Z",
    "M1 2L2 2L2 3L1 3Z",
    "M3 1L4 2L3 2Z",
    "M1 3L2 3L3 4L2 4Z",
    "M1 0L2 -1L3 0Z",
  ],
];
