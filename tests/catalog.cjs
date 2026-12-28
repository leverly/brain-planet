// Run the local scripts in index order. Only the bindings used at load time
// are stubbed here. Rendering, sound and real input belong in browser tests.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const read = (name) =>
  fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const events = { addEventListener() {} };
const context = vm.createContext({
  window: events,
  document: {
    ...events,
    querySelector: () => events,
    documentElement: { style: { setProperty() {} } },
  },
  Audio: class {},
  localStorage: { getItem: () => null, setItem() {} },
  setInterval() {},
  assert,
  console,
});
const scripts = read("index.html").matchAll(
  /<script\b[^>]*\bsrc=["']([^"'?#]+)[^"']*["']/gi,
);
for (const [, filename] of scripts) {
  vm.runInContext(read(filename), context, { filename });
}

function check() {
  const tables = {
    cat,
    ages,
    focusSkills,
    bg,
    worlds,
    rules,
    games,
    sources,
    sizes,
    routes,
    levels,
    done: data.done,
  };
  for (const [name, table] of Object.entries(tables)) {
    assert.equal(
      table.length,
      names.length,
      name + " 的项目数与大厅游戏数不一致",
    );
  }
  assert.equal(new Set(names).size, names.length, "游戏名称重复");
  const keys = new Set();
  const result = [];
  const models = buildModels();
  assert(!/undefined|NaN/.test(models), "练习插画有无效数据");
  for (const [i, name] of names.entries()) {
    assert(types[cat[i]] && cat[i] > 0, name + " 缺少分类");
    assert(focusSkills[i], name + " 缺少练习重点");
    assert(
      models.includes(`id="exercise-${i}"`) &&
        modelPanel(i).includes(`href="#exercise-${i}"`),
      name + " 缺少对应的练习插画",
    );
    const ageRange = /^(\d+)–(\d+)$/.exec(ages[i]);
    assert(
      ageRange &&
        +ageRange[1] >= 7 &&
        +ageRange[2] <= 15 &&
        +ageRange[1] <= +ageRange[2],
      name + " 适龄范围无效",
    );
    assert(
      bg[i] && worlds[i]?.[0] && rules[i] && typeof games[i] === "function",
      name + " 缺少场景、规则或玩法",
    );
    const cover = art(i);
    assert(
      cover.includes("<svg") && !/undefined|NaN/.test(cover),
      name + " 封面有无效数据",
    );
    const length = sizes[i];
    assert(Number.isInteger(length) && length > 0, name + " 关数无效");
    assert.equal(
      levels[i].length,
      routes[i].length,
      name + " 标题与路线未对齐",
    );
    assert(levels[i].length >= length, name + " 单人关卡缺失");
    for (const l of range(levels[i].length)) {
      const label = name + " #" + (l + 1);
      const key = keyOf(i, l);
      assert(!keys.has(key), label + " 存档标识冲突 " + key);
      keys.add(key);
      assert(levels[i][l] && gameRules(i, l), label + " 缺标题或说明");
      if (l >= length) continue;
      assert(Number.isInteger(stageSeed(i, l)), label + " 缺少题面种子");
      const wallet = { next: { [i]: l }, won: {} };
      for (const candidate of range(length)) {
        assert.equal(
          playable(i, candidate, wallet),
          candidate === l,
          label + " 单人入口可达性错误 " + (candidate + 1),
        );
      }
    }
    result.push([name, length]);
  }
  assert.equal(collection.at(-1)[0], TOTAL, "最终徽章与单人关卡总数不符");
  return result;
}
const catalog = vm.runInContext("(" + check.toString() + ")()", context);
// Use the existing game/count table so a stale README fails with a named row.
const readme = read("README.md");
const counts = new Map();
const section = readme.split("## 每款游戏的难度安排")[1]?.split("\n##")[0];
assert(section, "README 缺少每款游戏的难度安排");
for (const [, game, number] of section.matchAll(
  /^\|\s*([^|\n]+?)\s*\|\s*(\d+)\s*\|/gm,
)) {
  assert(!counts.has(game), game + " 在 README 关数表中重复");
  counts.set(game, Number(number));
}
for (const [game, number] of catalog) {
  assert.equal(
    counts.get(game),
    number,
    game + " 在 README 关数表中缺失或数量过期",
  );
}
const total = catalog.reduce((n, [, count]) => n + count, 0);
assert.equal(counts.size, catalog.length, "README 关数表含已下架游戏");
const summary = readme.match(/(\d+) 款游戏共 (\d+) 个单人关卡/);
assert.equal(Number(summary?.[1]), catalog.length, "README 游戏总数过期");
assert.equal(Number(summary?.[2]), total, "README 单人关卡总数过期");
console.log(
  "目录、单人入口、存档标识与 README 一致",
  catalog.length,
  "款游戏",
  total,
  "关",
);
