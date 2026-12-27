// Test all four new courses, including the easier rule variants that would
// let players bypass a skill. No DOM or generated answers are needed.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
function validate() {
  const [light, bot, star, idiom] = voyages.map((v) => v.stages);
  assert.deepEqual(
    voyages.map((v) => v.stages.length),
    [26, 28, 18, 16],
  );
  for (const v of voyages) {
    assert.equal(new Set(v.stages.map((p) => p.uid)).size, v.stages.length);
    for (const p of v.stages) assert(p.title && p.rule);
  }
  for (const p of [...light, ...bot]) {
    const cells = [p.start, p.goal, ...p.walls, ...p.gems];
    assert.equal(new Set(cells).size, cells.length);
    assert(cells.every((k) => k >= 0 && k < p.n ** 2));
  }
  let valid = 0;
  for (const p of light) {
    const answers = beamSolutions(p);
    assert(answers.length, p.uid);
    assert.equal(beamSolutions({ ...p, limit: p.limit - 1 }).length, 0, p.uid);
    if ([0, 2, 5].includes(p.l))
      assert.equal(answers.length, { 0: 1, 2: 3, 5: 4 }[p.l]);
    for (const glass of answers) {
      assert.equal(Object.keys(glass).length, p.limit);
      const trace = beam(p, glass);
      assert(trace.win && trace.lit.size === p.gems.length);
      valid++;
    }
    if (p.gems.length) {
      const shortcut = beamSolutions({
        ...p,
        limit: p.limit - 1,
        gems: [],
      }).find((g) => p.gems.every((k) => !g[k]));
      if (shortcut) assert(!beam(p, shortcut).win);
    }
    // Pick every wrong first placement and follow one clue at a time.
    for (let k = 0; k < p.n ** 2; k++)
      if (mirrorSlot(p, k)) {
        let glass = { [k]: 2 };
        for (let j = 0; !beam(p, glass).win && j <= p.limit + 1; j++) {
          const { cell, mirror } = mirrorAdvice(p, glass, answers);
          assert(mirrorSlot(p, cell));
          if (mirror) glass[cell] = mirror;
          else delete glass[cell];
          assert(Object.keys(glass).length <= p.limit);
        }
        assert(beam(p, glass).win, p.uid);
      }
  }
  // A second search with loop use capped at one. Compare to the runtime
  // planner that keeps both steps for every possible repeated pair.
  function singleLoop(p) {
    const q = [[botHome(p), false, 0]],
      seen = new Set();
    for (let j = 0; j < q.length; j++) {
      const [s, looped, n] = q[j];
      if (docked(p, s)) return true;
      const key = [s.k, s.mask, looped, ...s.pair].join("/");
      if (n >= p.limit || seen.has(key)) continue;
      seen.add(key);
      for (let d = 0; d < (looped ? 4 : 5); d++) {
        const t = botStep(p, s, d);
        if (t) q.push([t, looped || d === 4, n + 1]);
      }
    }
    return false;
  }
  for (const p of bot) {
    const plan = botPlan(p);
    assert.equal(plan?.length, p.limit, p.uid);
    assert(programTrace(p, plan).win);
    assert(!botPlan({ ...p, limit: p.limit - 1 }));
    if (p.repeat) assert.equal(botPlan({ ...p, repeat: false }), null);
    if (p.l >= 24) assert(!singleLoop(p), p.uid);
    for (const g of p.gems)
      assert(
        botPlan({
          ...p,
          gems: p.gems.filter((k) => k !== g),
          limit: p.limit - 1,
        }),
      );
    assert(!botStep(p, botHome(p), 4));
    for (let j = 0; j < plan.length; j++) {
      const from = plan.slice(0, j),
        rest = botPlan(p, from);
      assert(programTrace(p, [...from, ...rest]).win);
    }
  }
  let deadEnds = 0,
    walks = 0;
  for (const p of star) {
    const keys = p.edges.map((e) => e.slice().sort().join(","));
    assert.equal(keys.length, new Set(keys).size);
    for (const [a, b] of p.edges) {
      assert.notEqual(a, b);
      const dist = (a, b) =>
        Math.hypot(...p.points[a].map((x, i) => x - p.points[b][i]));
      for (let j = 0; j < p.points.length; j++)
        if (j !== a && j !== b)
          assert(dist(a, j) + dist(j, b) > dist(a, b) + 0.001, p.uid);
    }
    // Depth-first enumeration, independent of the parity rule used for hints.
    const memo = new Map();
    function solve(k, mask) {
      if (!mask) return true;
      const key = mask * 32 + k;
      if (!memo.has(key))
        memo.set(
          key,
          p.edges.some(
            ([a, b], j) =>
              mask & (1 << j) &&
              (k === a || k === b) &&
              solve(k === a ? b : a, mask ^ (1 << j)),
          ),
        );
      return memo.get(key);
    }
    const all = (1 << p.edges.length) - 1;
    const starts = traceChoices(p, []);
    assert(starts.length > 0);
    assert.deepEqual(
      starts,
      p.points.map((_, i) => i).filter((i) => solve(i, all)),
      p.uid,
    );
    for (const start of starts) {
      let t = [start],
        mask = all;
      while (mask) {
        const next = traceChoices(p, t);
        const from = t.at(-1);
        const options = p.edges.flatMap(([a, b], j) => {
          if (!(mask & (1 << j)) || (from !== a && from !== b)) return [];
          const k = from === a ? b : a;
          if (solve(k, mask ^ (1 << j))) return [k];
          deadEnds++;
          return [];
        });
        assert.deepEqual(next, options, p.uid);
        mask ^=
          1 <<
          p.edges.findIndex((e) => e.includes(next[0]) && e.includes(from));
        t.push(next[0]);
      }
      assert(!untraced(p, t).length && !untraced(p, t.reverse()).length);
      walks++;
    }
  }
  assert(deadEnds > 0);
  let words = 0;
  for (const p of idiom) {
    let prev = p.first;
    assert.equal(p.items.length, p.l < 3 ? 2 : p.l < 12 ? 3 : 4);
    for (const { word, task, tip, options } of p.items) {
      assert(
        typeof word === "string" &&
          word.length === 4 &&
          typeof task === "string" &&
          tip.length > 0,
        p.uid,
      );
      assert.equal(word[0], prev.at(-1));
      prev = word;
      assert.equal(new Set(options.map(([w]) => w)).size, 3);
      assert(
        options.every(
          ([w, why]) =>
            w.length === 4 && (w[0] !== word[0] || w === word || why),
        ),
      );
      assert.equal(options.filter(([w]) => w === word).length, 1);
      assert.equal(
        options.filter(([w]) => w[0] === word[0]).length,
        p.l < 3 ? 1 : p.l < 8 ? 2 : 3,
      );
      assert.equal(task.includes("____"), p.l >= 12);
      words++;
    }
  }
  console.log("88 关通过", { valid, walks, deadEnds, words });
}
vm.runInNewContext(
  ["voyages.js", "explore.js"]
    .map((f) => fs.readFileSync(__dirname + "/../" + f, "utf8"))
    .join("\n") +
    "\n(" +
    validate.toString() +
    ")()",
  { assert, console },
);
