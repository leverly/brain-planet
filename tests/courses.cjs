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
  src("voyages.js"),src("studio.js"),
  "const names=range(10+voyages.length)",
  src("boards.js"),
  src("lessons.js"),
  src("nine.js"),
  src("nine-boards.js"),
  src("tracks.js"),
  src("seeds.js"),
  src("campaign.js"),
];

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
  assert.deepEqual(
    sizes.slice(0, 10),
    [17, 60, 60, 100, 72, 38, 24, 24, 20, 40],
  );
  assert.equal(TOTAL, 651);
  assert.equal(new Set(routes[0].map((p) => p.title)).size, sizes[0]);
  assert.deepEqual(
    routes[5].map((p) => p.count),
    range(38).map((k) => k + 3),
  );
  for (const [i, row] of routes.entries()) {
    assert.equal(row.length, sizes[i] + (i === 2 ? 2 : 0));
    assert.equal(new Set(sources[i]).size, sources[i].length);
    for (let l = 0; l < sizes[i]; l++) {
      const p = row[l],
        prev = row[l - 1];
      assert(p.title);
      if (i === 0) assert.equal(new Set(p.order).size, p.n ** 2);
      if (i === 1) {
        assert.equal(p.hand.reduce((a, b) => a + b) === 24, l < 3);
        if (l >= 30 && l < 40)
          assert(!solve24(p.hand, "chain") && solve24(p.hand, "int"));
        if (l >= 40) assert(!withoutDivision(p.hand));
        assert.equal(!solve24(p.hand, "int"), l >= 50);
      }
      if (i === 2) assert.equal(p.moves, 1 + Math.floor(l / 20));
      if (i === 3) {
        assert.equal(p.n, l < 8 ? 4 : l < 40 ? 6 : 9);
        if (l >= 28 && l < 40) assert(p.hidden > 0);
        if (l >= 40) {
          const a = Array.from(p.puzzle, Number),
            sol = Array.from(p.solution, Number);
          assert.equal(solutions(a), 1);
          assert(rate(a, sol));
          if (p.skill === 3 || p.skill === 5)
            assert(!rate(a, sol, false, true));
          if (p.skill >= 4) assert(!rate(a, sol, true, false));
        }
      }
      if (i === 7) assert.equal(p.sequence, l >= 12);
      if (i === 9) assert.equal(p.silhouette, l >= 30);
      if (!l) continue;
      if (i === 0 || i === 3) assert(p.n >= prev.n);
      if (i === 4) assert(p.count >= prev.count);
      if (i === 6)
        assert(
          p.pairs >= prev.pairs && p.hunt >= prev.hunt && p.delay < prev.delay,
        );
      if (i === 7 && p.sequence === prev.sequence)
        assert(p.count >= prev.count && p.duration < prev.duration);
      if (i === 8) assert(p.targets >= prev.targets && p.rounds >= prev.rounds);
      if (i === 9) assert(p.preset <= prev.preset && p.rotate >= prev.rotate);
    }
  }
  const results = range(10).map((i) => {
    const unique = new Set();
    return routes[i].slice(0, sizes[i]).map((p, l) => {
      puzzleSeed = stageSeed(i, l);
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
                (Math.floor(i / (n === 9 ? 27 : 2 * n)) ===
                  Math.floor(j / (n === 9 ? 27 : 2 * n)) &&
                  Math.floor((i % n) / (n === 9 ? 3 : n / 2)) ===
                    Math.floor((j % n) / (n === 9 ? 3 : n / 2)));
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
          result = [p.n, ...(p.sequence ? stars : stars.sort((a, b) => a - b))];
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
      assert(!unique.has(key), "duplicate " + i + "-" + l);
      unique.add(key);
      return key;
    });
  });
  console.log(
    results.map((a) => a.length),
    "distinct playable challenges",
  );
}
vm.runInNewContext([...code, "(" + validate.toString() + ")()"].join("\n"), {
  ...require("./nine.cjs"),
  fs,
  assert,
  console,
});
