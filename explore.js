// Pure rules for the second collection. Coordinates are row-major. Up, right,
// down and left use indices 0..3 in both grid games.
function neighbor(n, k, d) {
  const r = Math.floor(k / n) + [-1, 0, 1, 0][d],
    c = (k % n) + [0, 1, 0, -1][d];
  return r < 0 || r >= n || c < 0 || c >= n ? -1 : r * n + c;
}
const reflect = (d, m) => (m === 1 ? d ^ 1 : m === 2 ? 3 - d : d);
function beam(p, glass) {
  let k = p.start,
    d = 1;
  const path = [k],
    seen = new Set(),
    lit = new Set();
  while (true) {
    const next = neighbor(p.n, k, d);
    if (next === -1) return { path, d, edge: true, lit };
    path.push(next);
    if (next === p.goal)
      return { path, lit, win: lit.size === p.gems.length, arrived: true };
    if (p.walls.includes(next)) return { path, lit };
    if (seen.has(next * 4 + d)) return { path, lit, loop: true };
    seen.add(next * 4 + d);
    if (p.gems.includes(next)) lit.add(next);
    k = next;
    d = reflect(d, glass[k]);
  }
}
function mirrorSlot(p, k) {
  return (
    k !== p.start && k !== p.goal && !p.walls.includes(k) && !p.gems.includes(k)
  );
}
// Branch only where the ray can travel. A cell traversed straight must remain
// empty on a later crossing. A fixed mirror can be used in either direction.
function beamSolutions(p) {
  const answers = [],
    fixed = {},
    seen = new Set();
  function follow(k, d, left, mask) {
    const next = neighbor(p.n, k, d);
    if (next < 0 || p.walls.includes(next) || seen.has(next * 4 + d)) return;
    if (next === p.goal) {
      if (mask === (1 << p.gems.length) - 1)
        answers.push(
          Object.fromEntries(Object.entries(fixed).filter(([, m]) => m)),
        );
      return;
    }
    seen.add(next * 4 + d);
    const gem = p.gems.indexOf(next);
    if (gem !== -1) mask |= 1 << gem;
    if (!mirrorSlot(p, next) || next in fixed || !left)
      follow(next, reflect(d, fixed[next]), left, mask);
    else {
      for (const m of [0, 1, 2]) {
        fixed[next] = m;
        follow(next, reflect(d, m), left - Number(!!m), mask);
      }
      delete fixed[next];
    }
    seen.delete(next * 4 + d);
  }
  follow(p.start, 1, p.limit, 0);
  return answers;
}
function mirrorAdvice(p, glass, solutions) {
  // Prefer a solution preserving the most pieces. Suggest a single rotation,
  // removal or placement in beam order, never a wholesale reset.
  const cost = (s) =>
    Object.keys({ ...glass, ...s }).filter((k) => glass[k] !== s[k]).length;
  const best = solutions.reduce((a, b) => (cost(a) <= cost(b) ? a : b));
  const path = beam(p, best).path;
  const extra = Object.keys(glass).find((k) => !best[k]);
  const cell =
    extra !== undefined ? +extra : path.find((k) => best[k] !== glass[k]);
  return cell === undefined ? null : { cell, mirror: best[cell] || 0 };
}

const arrows = ["↑", "→", "↓", "←", "×2"];
function botStep(p, s, command) {
  if (command === 4 && (!p.repeat || s.pair.length < 2)) return null;
  const moves = command === 4 ? s.pair : [command];
  let k = s.k,
    mask = s.mask;
  const steps = [];
  for (const d of moves) {
    const t = neighbor(p.n, k, d);
    if (t < 0 || p.walls.includes(t)) return null;
    const b = p.gems.indexOf(t);
    if (b >= 0) mask |= 1 << b;
    k = t;
    steps.push({ k, mask });
  }
  return { k, mask, steps, pair: [...s.pair, ...moves].slice(-2) };
}
const botHome = (p) => ({ k: p.start, mask: 0, pair: [] });
const docked = (p, s) => s.k === p.goal && s.mask === (1 << p.gems.length) - 1;
function programTrace(p, program) {
  let state = botHome(p);
  const frames = [{ ...state, pc: -1 }];
  for (const [pc, cmd] of program.entries()) {
    const next = botStep(p, state, cmd);
    if (!next) return { frames, blocked: pc };
    next.steps.forEach((step) => frames.push({ ...step, pc }));
    state = next;
  }
  return { frames, state, win: docked(p, state) };
}
// Breadth-first search by slots rather than physical distance. Two arrivals
// can share a position and still have different usable loop instructions.
function botPlan(p, prefix = []) {
  const { state } = programTrace(p, prefix);
  if (!state) return null;
  const q = [[state, []]],
    seen = new Set();
  for (let j = 0; j < q.length; j++) {
    const [s, path] = q[j];
    if (docked(p, s)) return path;
    const key = [s.k, s.mask, p.repeat ? s.pair.join("") : ""].join(":");
    if (seen.has(key) || path.length + prefix.length >= p.limit) continue;
    seen.add(key);
    for (let cmd = 0; cmd < (p.repeat ? 5 : 4); cmd++) {
      const next = botStep(p, s, cmd);
      if (next) q.push([next, [...path, cmd]]);
    }
  }
  return null;
}

// Euler's trail criterion applied to the *remaining* edges. At each junction
// it accepts all valid trails, including the reverse of the designer's path.
function untraced(p, trail) {
  return p.edges.filter(
    ([a, b]) =>
      !trail.some(
        (k, i) =>
          i > 0 &&
          ((k === a && trail[i - 1] === b) || (k === b && trail[i - 1] === a)),
      ),
  );
}
function canTrace(edges, start) {
  if (!edges.length) return true;
  const graph = {};
  for (const [a, b] of edges) {
    (graph[a] ??= []).push(b);
    (graph[b] ??= []).push(a);
  }
  const odd = Object.keys(graph).filter((k) => graph[k].length % 2);
  if (
    !graph[start] ||
    (odd.length && (odd.length !== 2 || graph[start].length % 2 === 0))
  )
    return false;
  const seen = new Set([start]);
  for (const k of seen) for (const t of graph[k]) seen.add(t);
  return seen.size === Object.keys(graph).length;
}
function traceChoices(p, trail) {
  const left = untraced(p, trail),
    k = trail.at(-1);
  if (!trail.length)
    return p.points.map((_, i) => i).filter((i) => canTrace(left, i));
  return left
    .filter((edge) => edge.includes(k))
    .map(([a, b]) => (k === a ? b : a))
    .filter((t) => canTrace(untraced(p, [...trail, t]), t));
}
