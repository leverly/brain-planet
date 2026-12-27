const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const code = ["voyages", "studio", "studio-play", "workshop"]
  .map((f) => fs.readFileSync(__dirname + "/../" + f + ".js", "utf8"))
  .join("\n");
function runTests() {
  let n = 0;
  for (const [k, v] of voyages.slice(4).entries())
    for (const p of v.stages) {
      const seed = (k + 15) * 4129117 + (p.l + 1) * 35171,
        label = v.name + " " + (p.l + 1);
      for (let phase = 0; phase <= (k === 26 ? 1 : 0); phase++) {
        const path = studioPath(k, p.l, seed, phase),
          s = { seed, phase, first: 2, moves: [] };
        const view = () => Studio.build(p, s);
        for (const x of path) {
          const q = view();
          assert(!q.ok, label + " premature");
          assert(
            Workshop.render(p, s, q, true).includes('data-sx="' + x + '"'),
            label + " no input " + x,
          );
          assert(
            !/undefined|NaN/.test(Workshop.render(p, s, q, true) + q.goal),
            label,
          );
          s.moves.push(x);
        }
        assert(view().ok, label + " " + path.join(","));
        // Try a full-length alternate ending with another available control.
        const prefix = path.slice(0, -1),
          before = Studio.build(p, { ...s, moves: prefix });
        const ids = Array.from(
          Workshop.render(p, { ...s, moves: prefix }, before, true).matchAll(
            /data-sx="(\d+)"/g,
          ),
          (x) => Number(x[1]),
        );
        assert(
          ids.some(
            (x) =>
              x !== path.at(-1) &&
              !Studio.build(p, { ...s, moves: prefix.concat(x) }).ok,
          ) ||
            (k === 27 && p.l === 2),
          label + " missing negative case",
        );
        for (const bad of (k === 21
          ? [[], path.slice(0, -1).concat((path.at(-1) + 1) % 6)]
          : [[], path.map(() => 0), path.map(() => 1)]
        ).filter((b) => b.join() !== path.join()))
          assert(
            !Studio.build(p, { ...s, moves: bad }).ok,
            label + " repeated " + bad,
          );
        const changed = path.slice();
        changed.pop();
        assert(
          !Studio.build(p, { ...s, moves: changed }).ok,
          label + " missing input",
        );
      }
      n++;
    }
  assert.equal(n, 108);
  console.log(
    "Validated " +
      n +
      " studio stages: reachable controls, positive traces, prefix, empty and constant-input checks.",
  );
}
vm.runInNewContext(
  "const games=[],plate=()=>'',seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),svg=(a,b)=>b;" +
    code +
    "\n" +
    require("./studio-paths.cjs").toString() +
    "\n(" +
    runTests.toString() +
    ")()",
  { console, assert },
);
