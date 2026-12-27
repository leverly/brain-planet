const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const code = fs.readFileSync(__dirname + "/../journey.js", "utf8");
const { p, record, rewards, TOTAL } = vm.runInNewContext(
  "const range=n=>Array.from({length:n},(_,i)=>i);" +
    ["voyages.js","studio.js", "nine-boards.js", "tracks.js"]
      .map((n) => fs.readFileSync(__dirname + "/../" + n, "utf8"))
      .join("\n") +
    "\n" +
    code.slice(0, code.indexOf("function loadStars")) +
    ";({p:prices,record,rewards:sizes.flatMap((size,i)=>range(size).map(l=>prices.clear[rewardBand(i,l)])),TOTAL})",
);
for (const strategy of ["独立通关", "每关一提示", "每关三提示", "每关五提示"]) {
  const hints = ["独立通关", "每关一提示", "每关三提示", "每关五提示"].indexOf(
    strategy,
  );
  let topups = 0,
    w = { balance: 0, log: [] },
    trace = [];
  record(w, p.initial, "初始");
  record(w, p.daily, "签到");
  for (let i = 0; i < TOTAL; i++) {
    const pay = (cost, title) => {
      if (w.balance < cost) {
        topups++;
        record(w, p.rescue, "补给");
      }
      record(w, -cost, title);
    };
    pay(p.start, "开局");
    for (let n = 0; n < [0, 1, 3, 5][hints]; n++) pay(p.hint, "提示");
    record(w, rewards[i], "过关");
    if ([9, 99, TOTAL - 1].includes(i)) trace.push(w.balance);
  }
  assert.equal(
    w.balance,
    p.initial +
      p.daily +
      topups * p.rescue +
      rewards.reduce((a, b) => a + b) -
      TOTAL * (p.start + p.hint * [0, 1, 3, 5][hints]),
  );
  console.log(
    strategy,
    "第 10、100、" + TOTAL + " 关后",
    trace,
    "补给",
    topups,
  );
}
