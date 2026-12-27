// Simulate every prior save position and preserve the original paid ticket.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const src = (name) =>
  fs.readFileSync(__dirname + "/../" + name + ".js", "utf8");
const code = [
  src("games").split("const rules")[0],
  src("voyages"),src("studio"),
  "const names=range(10+voyages.length),data={done:names.map(()=>0)}",
  ...[
    "puzzles",
    "cards",
    "shapes",
    "seeds",
    "boards",
    "lessons",
    "nine",
    "nine-boards",
    "tracks",
    "campaign",
  ].map(src),
  src("journey"),
];
function check() {
  const profile = () => ({
    balance: 55,
    claims: ["before"],
    log: [],
    tickets: {},
    won: {},
    next: {},
    serial: 1,
  });
  for (const i of range(10)) {
    for (const l of range(60)) {
      const w = profile(),
        key = oldKey(i, l);
      for (let j = 0; j < l; j++) w.won[oldKey(i, j)] = 1;
      w.next[i] = l;
      const graduated = migrateCourses(JSON.parse(JSON.stringify(w)));
      assert.equal(
        currentStage(i, graduated),
        sources[i].filter((x) => x < l).length,
      );
      w.tickets[key] = {
        version: 3,
        serial: 1,
        tips: ["a"],
        seed: seeds[i][l],
      };
      stars = migrateCourses(w);
      const at = currentStage(i, w),
        t = w.tickets[keyOf(i, at)];
      assert(t);
      assert.equal(t.seed, seeds[i][l]);
      assert.equal(t.oldLevel, l);
      assert.equal(priceFor(i, at), prices.clear[band(l)]);
      assert.deepEqual(courseFor(i, at, t), gradedPlan(i, plan(i, l)));
      assert.equal(countWins(i), l);
      const before = JSON.stringify(stars);
      assert.equal(JSON.stringify(migrateCourses(stars)), before);
    }
  }
  const full = profile();
  for (const i of range(10)) {
    full.next[i] = 0;
    for (let l = 0; l < 60; l++) full.won[oldKey(i, l)] = 1;
  }
  full.tickets["2-4"] = { version: 3, serial: 2, tips: [] };
  stars = migrateCourses(full);
  assert.equal(achieved(), 455 - 72);
  assert.equal(currentStage(3), 40);
  assert.equal(currentStage(4), 60);
  assert.equal(currentStage(0), 0);
  assert.equal(stars.tickets[keyOf(2, sizes[2])].serial, 2);
  assert.equal(priceFor(2, sizes[2]), prices.duo);
  assert.equal(stars.balance, 55);
  assert.equal(stars.claims[0], "before");
  assert(oldMedal(455));
  assert(!oldMedal(TOTAL));
  for (let i = 10; i < sizes.length; i++) assert.equal(currentStage(i), 0);
  console.log(
    "All 600 previous positions, open tickets, old medals, completed games and local chess passed",
  );
}
vm.runInNewContext([...code, "(" + check.toString() + ")()"].join("\n"), {
  assert,
  console,
  window: { addEventListener: () => {} },
  setInterval: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
});
