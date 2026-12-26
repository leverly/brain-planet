// Offline only: accept puzzles by proving a logical route, then order by its demands.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const root = __dirname + "/../",
  src = (n) => fs.readFileSync(root + n + ".js", "utf8");
const code = [
  src("games").split("const rules")[0],
  src("puzzles"),
  src("lessons"),
  src("cards"),
  src("shapes"),
  "const names=[]",
  src("nine-boards"),
  src("tracks"),
  src("campaign"),
];
function build() {
  puzzleSeed = 912381;
  function solve(a, n) {
    const b = a.slice();
    let hidden = 0,
      depth = 0,
      first;
    while (b.includes(0)) {
      const m = sudokuStep(b, n);
      if (!m) return;
      if (!depth) first = m.singles?.length || 0;
      depth++;
      if (m.unit) {
        hidden++;
        b[m.i] = m.v;
      } else for (const i of m.singles) b[i] = solution[i];
    }
    return { depth, hidden, first };
  }
  let solution;
  const sudokus = [];
  const pools = [
    [4, 3, 10, 10],
    [6, 11, 15, 10],
    [6, 16, 18, 10],
    [6, 19, 21, 10],
    [6, 22, 23, 10],
    [6, 24, 25, 10],
  ];
  for (const [n, lo, hi, count] of pools) {
    const pool = [];
    for (let t = 0; t < (lo < 19 ? 40 : lo < 22 ? 160 : 950); t++) {
      solution = [];
      function fill(i) {
        if (i === n * n) return true;
        const r = Math.floor(i / n),
          c = i % n;
        for (const v of shuffle(range(n))) {
          if (
            solution.some(
              (x, k) =>
                x === v + 1 &&
                (k % n === c ||
                  Math.floor(k / n) === r ||
                  (Math.floor(k / (n * 2)) === Math.floor(r / 2) &&
                    Math.floor((k % n) / (n / 2)) === Math.floor(c / (n / 2)))),
            )
          )
            continue;
          solution.push(v + 1);
          if (fill(i + 1)) return true;
          solution.pop();
        }
        return false;
      }
      assert(fill(0));
      const a = solution.slice();
      for (const i of shuffle(range(n * n))) {
        a[i] = 0;
        const clues = a.filter((x) => !x).length;
        const test = solve(a, n);
        if (!test) {
          a[i] = solution[i];
          continue;
        }
        if (clues >= lo)
          pool.push({
            n,
            count: clues,
            puzzle: a.join(""),
            solution: solution.join(""),
            ...test,
          });
        if (clues === hi) break;
      }
    }

    for (let k = 0; k < count; k++) {
      const blanks = lo + Math.floor((k * (hi - lo + 1)) / count);
      const candidates = pool.filter(
        (p) =>
          p.count === blanks &&
          (lo < 19 ? !p.hidden : lo === 19 ? p.hidden < 2 : p.hidden > 0) &&
          !sudokus.some((s) => s.puzzle === p.puzzle),
      );
      candidates.sort(
        (a, b) => a.hidden - b.hidden || a.depth - b.depth || b.first - a.first,
      );
      if (!candidates.length) throw Error("No puzzle at " + lo + "/" + blanks);
      const rate =
        lo === 22
          ? 0.08 + 0.042 * k
          : lo === 24
            ? 0.58 + 0.045 * k
            : lo === 16 || lo === 19
              ? 0.48 + 0.05 * k
              : 0.12 + (0.77 * k) / (count - 1);
      const idx = Math.floor(rate * (candidates.length - 1));
      const choice = candidates[idx];
      sudokus.push(choice);
    }
  }
  console.log(
    "Sudoku blanks/dependency rounds/hidden singles",
    sudokus.map((s) => [s.count, s.depth, s.hidden].join("/")).join(" "),
  );
  const chess = [];
  for (let l = 0; l < 60; l++) {
    const n = l < 20 ? 9 : 11;
    const tier =
      l < 5
        ? 0
        : l < 10
          ? 1
          : l < 20
            ? (l * 7) % 11 < 5
              ? 1
              : 0
            : l < 30 || (l >= 40 && l < 50)
              ? 2
              : 3;
    const pairs = 4 + Math.floor(l / 2.7);
    const p = {
      n,
      tier,
      moves: l < 20 ? 1 : l < 40 ? 2 : 3,
      setup: l >= 40,
      readBoard: l >= 10 && l < 20,
    };
    for (let trial = 0; trial < 4000; trial++) {
      let a, line;
      if (l < 40) {
        const ch = l < 3 ? 0 : 1;
        a = stageChess({
          tier,
          ch,
          n,
          step: Math.max(0, 2 * (pairs - 4 - ch)),
          l,
        });
        if (
          l >= 20 &&
          range(a.length).some(
            (j) =>
              attackPoints(a, n, j).length > 1 && !meetsGoal(a, n, j, tier),
          )
        )
          continue;
      } else {
        a = Array(n * n).fill(0);
        const [u, v] = shuffle(directions),
          cx = 4 + rand(n - 8),
          cy = 4 + rand(n - 8);
        const d = rand(2) ? 1 : -1,
          f = rand(2) ? 1 : -1;
        const point = (i, j) =>
          cx +
          d * i * u[0] +
          f * j * v[0] +
          (cy + d * i * u[1] + f * j * v[1]) * n;
        if (u[0] * v[0] + u[1] * v[1] !== 0) continue;
        const x = point(-1, 0),
          y = point(0, 0);
        const black = [
          point(-2, 0),
          point(1, 0),
          point(-1, -2),
          point(-1, -1),
          point(-1, 1),
        ];
        const white = [point(-1, -3)];
        const keep = [x, y, point(-1, 2), point(2, 0)];
        if (tier === 2) keep.push(point(-3, 0));
        else {
          if (!u[0] || !u[1]) {
            black.push(point(1, 1), point(-2, -2));
            white.push(point(-3, -3), point(-3, 0));
            keep.push(point(2, 2));
          } else continue;
        }
        black.forEach((i) => (a[i] = 1));
        white.forEach((i) => (a[i] = 2));
        const empty = shuffle(
          range(a.length).filter((j) => !a[j] && !keep.includes(j)),
        );
        for (let j = black.length; j < pairs; j++) a[empty.pop()] = 1;
        for (let j = white.length; j < pairs; j++) a[empty.pop()] = 2;
        if (
          a.some(
            (v, j) => v && chessScores(a, n, j, v).some((x) => x.length >= 5),
          )
        )
          continue;
        if (winningMoves(a, n, 1).length || winningMoves(a, n, 2).length)
          continue;
        if (a.some((_, j) => attackPoints(a, n, j).length > 1)) continue;
        const starts = forcingStarts(a, n, tier);
        if (!starts.some((s) => s[0] === x && s[2] === y)) continue;
        line = starts;
      }
      const b = a.slice();
      for (let k = 0; k < p.moves; k++) {
        const step = tacticalStep({ ...p, line }, b, k);
        assert(step.moves.length);
        b[step.moves[0]] = 1;
        if (k < p.moves - 1) {
          assert(winningMoves(b, n, 1).includes(step.reply(step.moves[0])));
          b[step.reply(step.moves[0])] = 2;
        }
      }
      chess.push({ ...p, layout: a.join(""), line });
      break;
    }
    if (chess.length !== l + 1) throw Error("No chess " + l);
  }
  console.log("Chess", chess.length);
  return { sudokus, chess };
}
const data = vm.runInNewContext(
  [...code, "(" + build.toString() + ")()"].join("\n"),
  { assert, console },
);
fs.writeFileSync(
  root + "boards.js",
  "// Generated with node tests/generate.cjs\nconst gradedBoards=" +
    JSON.stringify(data) +
    ";\n",
);
