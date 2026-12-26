const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert/strict");
const src = (file) => fs.readFileSync(__dirname + "/../" + file, "utf8");
const code = [
  src("art.js"),
  src("games.js").split("const rules")[0],
  src("cards.js"),
  src("puzzles.js"),
  src("shapes.js"),
  "const names=range(10)",
  src("boards.js"),
  src("lessons.js"),
  src("campaign.js"),
];
if (!process.argv.includes("--write")) code.push(src("seeds.js"));
function validate() {
  // Exhaust the legal pair reductions without division. A solution here
  // would bypass the intended skill in the last two sets of ten hands.
  function withoutDivision(cards) {
    if (cards.length === 1) return cards[0] === 24;
    for (let i = 0; i < cards.length; i++)
      for (let j = i + 1; j < cards.length; j++) {
        const a = cards[i],
          b = cards[j],
          rest = cards.filter((_, k) => k !== i && k !== j);
        if (
          [a + b, a - b, b - a, a * b].some((x) =>
            withoutDivision([...rest, x]),
          )
        )
          return true;
      }
    return false;
  }
  for (const l of range(60)) {
    const [focus, math, chess, sdk, oral, slide, memory, stars, find, tiles] =
      routes.map((row) => row[l]);
    const previous = routes.map((row) => row[l - 1]);
    assert.equal(new Set(focus.order).size, focus.n ** 2);
    assert.equal(math.hand.reduce((a, b) => a + b) === 24, l < 3);
    if (l >= 30 && l < 40)
      assert(!solve24(math.hand, "chain") && solve24(math.hand, "int"));
    if (l >= 40) assert(!withoutDivision(math.hand));
    assert.equal(!solve24(math.hand, "int"), l >= 50);
    assert.equal(chess.moves, 1 + Math.floor(l / 20));
    assert.equal(sdk.n, l < 10 ? 4 : 6);
    if (l >= 40) assert(sdk.hidden >= 1);
    assert.equal(stars.sequence, l >= 30);
    assert.equal(find.targets, l < 25 ? 1 : l < 50 ? 2 : 3);
    assert.equal(tiles.silhouette, l >= 50);
    if (!l) continue;
    assert(focus.n >= previous[0].n && sdk.count >= previous[3].count);
    assert(oral.count >= previous[4].count && slide.count >= previous[5].count);
    assert(
      memory.pairs >= previous[6].pairs && memory.hunt >= previous[6].hunt,
    );
    if (stars.sequence === previous[7].sequence)
      assert(
        stars.count >= previous[7].count &&
          stars.duration < previous[7].duration,
      );
    assert(
      find.rounds >= previous[8].rounds &&
        tiles.preset <= previous[9].preset &&
        tiles.rotate >= previous[9].rotate,
    );
  }
  const results = range(10).map((i) => {
    const unique = new Set();
    return routes[i].slice(0, 60).map((p) => {
      for (let r = 0; r < 500; r++) {
        const seed = write
          ? ((i + 1) * 4129117 + (p.l + 1) * 35171 + r * 783107) >>> 0
          : seeds[i][p.l];
        puzzleSeed = seed;
        let result;
        switch (i) {
          case 0:
            result = shuffle(range(p.n * p.n)).map((x) => p.order[x]);
            break;
          case 1:
            assert(solve24(p.hand));
            result = p.hand;
            break;
          case 2: {
            const board = stageChess(p);
            result = board.slice();
            function prove(a, step) {
              const { moves } = tacticalStep(p, a, step);
              assert(moves.length);
              for (const j of moves) {
                assert(!a[j]);
                const next = a.slice();
                next[j] = 1;
                if (step === p.moves - 1) {
                  if (p.tier === 1) assert(!winningMoves(next, p.n, 2).length);
                  else
                    assert(
                      chessScores(next, p.n, j, 1).some((x) => x.length >= 5),
                    );
                } else {
                  const blocks = winningMoves(next, p.n, 1);
                  assert(!winningMoves(next, p.n, 2).length);
                  assert(
                    step === 0 && p.setup
                      ? blocks.length === 1
                      : blocks.length >= 2,
                  );
                  const reply = tacticalStep(p, a, step).reply(j);
                  assert(blocks.includes(reply));
                  next[reply] = 2;
                  prove(next, step + 1);
                }
              }
            }
            prove(board, 0);
            break;
          }
          case 3: {
            const { a, n, blank, sol } = sudoku(p.tier, p);
            result = a.slice();
            assert.equal(blank.length, p.count);
            for (let i = 0; i < a.length; i++)
              for (let j = i + 1; j < a.length; j++) {
                const peer =
                  i % n === j % n ||
                  Math.floor(i / n) === Math.floor(j / n) ||
                  (Math.floor(i / (2 * n)) === Math.floor(j / (2 * n)) &&
                    Math.floor((i % n) / (n / 2)) ===
                      Math.floor((j % n) / (n / 2)));
                if (peer) assert.notEqual(sol[i], sol[j]);
              }
            let hidden = 0;
            for (let k = 0; k < blank.length; k++) {
              const move = sudokuStep(a, n);
              assert(move);
              assert.equal(sol[move.i], move.v);
              a[move.i] = move.v;
              if (move.unit) hidden++;
            }
            assert.equal(hidden, p.hidden);
            assert.deepEqual(a, sol);
            break;
          }
          case 4:
            result = courseMath(p).map((q) => {
              assert.equal(
                eval(
                  q.q
                    .replaceAll("×", "*")
                    .replaceAll("÷", "/")
                    .replaceAll("−", "-"),
                ),
                q.v,
              );
              assert.equal(new Set(q.choices).size, 4);
              return q.q;
            });
            break;
          case 5: {
            const { a, path, n } = slideBoard(p.tier, p);
            result = a.slice();
            assert.equal(
              a.reduce((s, x, i) => s + (x ? distance(i, x - 1, n) : 0), 0),
              p.count,
            );
            assert.equal(path.length, p.count);
            break;
          }
          case 6:
            result = pairLayout(p);
            break;
          case 7: {
            const stars = starLocations(p);
            result = [
              p.n,
              ...(p.sequence ? stars : stars.sort((a, b) => a - b)),
            ];
            break;
          }
          case 8:
            result = oddSet(p);
            break;
          case 9:
            result = tangramLayout(p).shape;
            break;
        }
        const key = JSON.stringify(result);
        if (!unique.has(key)) {
          unique.add(key);
          return seed;
        }
        if (!write) throw Error("duplicate " + i + "-" + p.l);
      }
      throw Error("bad seed " + i + "-" + p.l);
    });
  });
  if (write)
    fs.writeFileSync(
      "seeds.js",
      "// Reproducible boards selected by tests/courses.cjs --write\nconst seeds=" +
        JSON.stringify(results) +
        ";\n",
    );
  console.log(
    results.map((a) => a.length),
    "distinct playable challenges",
  );
}
vm.runInNewContext([...code, "(" + validate.toString() + ")()"].join("\n"), {
  write: process.argv.includes("--write"),
  fs,
  assert,
  console,
});
