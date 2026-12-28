// One local profile. A ticket belongs to an unfinished round.
const prices = {
  initial: 50,
  daily: 8,
  start: 3,
  hint: 1,
  clear: [5, 6, 7, 8],
  replay: 3,
  duo: 4,
  rescue: 5,
};
// Preserve save slots for the original four difficulties and both local matches.
const oldSlots = [0, 15, 30, 45, 60, 61];
const walletKey = "brainJourney1";
const stamp = () => {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
function record(w, value, title) {
  if (w.balance + value < 0) throw Error("余额不足");
  w.balance += value;
  w.log.unshift({ day: stamp(), value, title, balance: w.balance });
  w.log.length = Math.min(w.log.length, 80);
}
// Keep historical keys for retained puzzles. New 9x9 and calculation
// challenges have a separate namespace, never the two local chess keys.
const oldKey = (i, l) =>
  i + "-" + (oldSlots.includes(l) ? oldSlots.indexOf(l) : "n" + l);
function keyOf(i, l) {
  if (voyageFor(i)) return i + "-" + voyageFor(i).stages[l].uid;
  if (!soloStage(i, l)) return oldKey(i, legacySize + l - sizes[i]);
  const src = sources[i][l];
  return src === undefined
    ? i + "-extra" + (l - sources[i].length)
    : oldKey(i, src);
}
function migrateCourses(w) {
  if (w.courseVersion === 4) return w;
  w.courseVersion = 4;
  w.oldMedals = 0;
  w.next ??= {};
  for (let i = 0; i < firstFleet; i++) {
    const kept = sources[i],
      next = w.next[i];
    let wins = 0;
    for (let old = 0; old < legacySize; old++)
      if (w.won[oldKey(i, old)]) wins++;
    w.oldMedals += wins;
    // The next unplayed skill, or the newly appended puzzles for a graduate.
    if (Number.isInteger(next)) {
      const first = kept.findIndex((src) => src >= next);
      w.next[i] =
        next === 0 && wins === legacySize && kept.length < sizes[i]
          ? kept.length
          : first < 0
            ? kept.length % sizes[i]
            : first;
    }
    // Unfinished tickets keep their paid puzzle, seed, tips and reward.
    for (let old = 0; old < legacySize; old++) {
      const key = oldKey(i, old);
      const t = w.tickets[key];
      if (!t) continue;
      const l = kept.findLastIndex((src) => src <= old);
      const dest = keyOf(i, l);
      t.oldLevel = old;
      t.oldAward = w.won[key] ? prices.replay : prices.clear[band(old)];
      if (key !== dest) {
        w.tickets[dest] = t;
        delete w.tickets[key];
      }
      if (old === next) w.next[i] = l;
    }
  }
  return w;
}
function loadStars() {
  const stored = localStorage.getItem(walletKey);
  if (stored) {
    const saved = JSON.parse(stored);
    if (saved.courseVersion !== 4) {
      migrateCourses(saved);
      localStorage.setItem(walletKey, JSON.stringify(saved));
    }
    return saved;
  }
  const w = {
    courseVersion: 4,
    balance: 0,
    log: [],
    claims: [],
    tickets: {},
    won: {},
    serial: 0,
  };
  record(w, prices.initial, "初次启航");
  localStorage.setItem(walletKey, JSON.stringify(w));
  return w;
}
let stars = loadStars(),
  run = null,
  busy = false,
  helper,
  mistakes = 0;
const ticket = () => keyOf(id, level);
const priceFor = (i, l) => {
  const key = keyOf(i, l);
  if (!soloStage(i, l)) return prices.duo;
  return (
    stars.tickets[key]?.oldAward ??
    (stars.won[key] ? prices.replay : prices.clear[rewardBand(i, l)])
  );
};
const completed = (i) =>
  range(sizes[i]).filter((l) => stars.won[keyOf(i, l)]).length;
const countWins = (i) =>
  data.done[i] +
  Object.entries(stars.won).reduce(
    (n, [key, count]) => n + (key.startsWith(i + "-") ? count : 0),
    0,
  );
const claimed = () => stars.claims.includes(stamp());
const medal = '<span class="medal" aria-hidden="true">★</span>';
const gameLabel = (i, l) =>
  names[i] + " · " + (soloStage(i, l) ? "第 " + (l + 1) + " 关" : levels[i][l]);
function headerStars() {
  return (
    '<div class="bank">' +
    btn(
      medal + '<span id="balance">' + stars.balance + "</span>",
      "wallet()",
      "purse",
    ) +
    btn(
      claimed() ? "已签到" : "签到 +" + prices.daily,
      "checkIn()",
      "sign" + (claimed() ? " signed" : ""),
    ) +
    "</div>"
  );
}
function refreshBank() {
  if ($(".bank")) $(".bank").outerHTML = headerStars();
  if ($(".hudCoins")) $(".hudCoins").innerHTML = medal + stars.balance;
}
let lastDay = stamp();
setInterval(() => {
  if (stamp() !== lastDay) {
    lastDay = stamp();
    refreshBank();
  }
}, 30000);
async function transact(edit, after) {
  if (busy) return setTimeout(() => transact(edit, after), 25);
  busy = true;
  try {
    const update = () => {
      stars = loadStars();
      const result = edit(stars);
      localStorage.setItem(walletKey, JSON.stringify(stars));
      return result;
    };
    const result = navigator.locks
      ? await navigator.locks.request(walletKey, update)
      : update();
    refreshBank();
    after(result);
  } finally {
    busy = false;
  }
}
window.addEventListener("storage", (e) => {
  if (e.key === walletKey) {
    stars = loadStars();
    if (id < 0 && !dlg.open) home();
    else refreshBank();
  }
});
function checkIn() {
  transact(
    (w) => {
      if (claimed()) return false;
      w.claims.push(stamp());
      record(w, prices.daily, "每日签到");
      return true;
    },
    (ok) => {
      if (ok) fx("success");
      wallet(
        ok ? "签到成功，收到 " + prices.daily + " 积分！" : "今天已经签到啦",
      );
    },
  );
}
function wallet(note = "") {
  stars = loadStars();
  modal(
    "<h2>" +
      medal +
      "我的积分　" +
      stars.balance +
      "</h2>" +
      "<p>" +
      (note || "每天签到送 " + prices.daily + " 分，缺席不扣分。") +
      "</p>" +
      (!claimed()
        ? btn("今日签到 +" + prices.daily, "checkIn()", "primary")
        : "") +
      (stars.balance < prices.start ? btn("补充积分", "supply()") : "") +
      btn("知道了", "dlg.close()") +
      '<div class="terms">初始 +' +
      prices.initial +
      "　开新局 −" +
      prices.start +
      "　每条新提示 −" +
      prices.hint +
      "<br>每款游戏按进度分四档，首过分别 +" +
      prices.clear.join(" / +") +
      "，重玩 +" +
      prices.replay +
      "，双人完成 +" +
      prices.duo +
      "。<br>重试、续玩、重看已购提示不扣分。</div>" +
      '<h3>近期收支</h3><div class="ledger">' +
      stars.log
        .map(
          (t) =>
            "<div><small>" +
            t.day.slice(5) +
            "</small><span>" +
            t.title +
            '</span><b class="' +
            (t.value > 0 ? "gain" : "") +
            '">' +
            (t.value > 0 ? "+" : "") +
            t.value +
            "</b><small>余 " +
            t.balance +
            "</small></div>",
        )
        .join("") +
      "</div>",
  );
}
function supply() {
  const num = 2 + Math.floor(Math.random() * 4);
  modal(
    "<h2>补给小站</h2><p>数一数，有几颗星星？答对补 " +
      prices.rescue +
      ' 分。</p><div class="supply">' +
      medal.repeat(num) +
      "</div>" +
      [2, 3, 4, 5].map((i) => btn(i, "refuel(" + (i === num) + ")")).join("") +
      '<p id="retrySupply"></p>' +
      btn("返回", "dlg.close()"),
  );
}
function refuel(ok) {
  if (!ok) {
    $("#retrySupply").textContent = "再数一次吧，不会扣分。";
    return;
  }
  transact(
    (w) => {
      if (w.balance >= prices.start) return false;
      record(w, prices.rescue, "补给小站");
      return true;
    },
    (success) => {
      if (success) fx("success");
      wallet(
        success
          ? "补给成功，收到 " + prices.rescue + " 分！"
          : "积分已经够开一局了。",
      );
    },
  );
}
// Older profiles can have gaps. Start at the first gap once, then always
// advance by one, independently of historical medals or paid tickets.
function currentStage(i, w = stars) {
  const next = w.next?.[i];
  if (Number.isInteger(next) && next >= 0 && next < sizes[i]) return next;
  for (let l = 0; l < sizes[i]; l++) {
    if (!w.won[keyOf(i, l)]) return l;
  }
  return 0;
}
function playable(i, l, w = stars) {
  return (
    Number.isInteger(i) &&
    Number.isInteger(l) &&
    !!levels[i]?.[l] &&
    (soloStage(i, l) ? l === currentStage(i, w) : i === 2)
  );
}
function startAction(i, l = currentStage(i)) {
  const serial = stars.tickets[keyOf(i, l)]?.serial || 0;
  return `begin(${i},${l},${serial})`;
}
function entryText(i, l, title) {
  return stars.tickets[keyOf(i, l)]
    ? "续玩 · " + title
    : title + " · −" + prices.start + " 分";
}
function cardProgress(i) {
  const l = currentStage(i);
  return entryText(i, l, "第 " + (l + 1) + " / " + sizes[i] + " 关");
}
function practicePrompt(i, l) {
  const ticket = stars.tickets[keyOf(i, l)];
  if (ticket && !ticket.version) return "从上次停下的地方继续。";
  if (i === 29 && l === 0 && !ticket)
    return "预算 8 元，桥长 4 米。你会选哪几根木梁？";
  return gameRules(i, l, ticket);
}
function recommend(i) {
  const l = currentStage(i);
  modal(`<div class="recommendation">${modelPanel(i)}
    <h2>${names[i]}</h2><p>${practicePrompt(i, l)}</p>
    ${btn("返回", "dlg.close()")}
    ${btn(cardProgress(i), startAction(i), "primary")}</div>`);
}
function localChess() {
  return `<section class="localChess">${exerciseModel(2)}<h3>五子棋 · 同屏双人</h3>
    ${[9, 13].map((size, j) => btn(entryText(2, sizes[2] + j, size + " 路"), startAction(2, sizes[2] + j))).join("")}
  </section>`;
}
function nextSkill(i, l) {
  if (l >= sizes[i] - 1) return "";
  const existing = stars.tickets[keyOf(i, l + 1)];
  if (existing && existing.version !== 4) return "";
  const change = routes[i][l + 1].preview;
  return change
    ? '<div class="nextSkill"><b>下一关</b>' + change + "</div>"
    : "";
}
function begin(i, l, expected) {
  if (!Number.isInteger(i) || !Number.isInteger(l) || !levels[i]?.[l] || busy)
    return;
  const key = keyOf(i, l);
  transact(
    (w) => {
      if (
        !playable(i, l, w) ||
        (expected && w.tickets[key]?.serial !== expected)
      )
        return "stale";
      if (w.tickets[key]) return w.tickets[key];
      if (w.balance < prices.start) return null;
      record(w, -prices.start, "开局 · " + gameLabel(i, l));
      return (w.tickets[key] = {
        serial: ++w.serial,
        version: 4,
        seed: stageSeed(i, l),
        tips: [],
      });
    },
    (t) => {
      if (t === "stale") return stale();
      if (!t) return supply();
      run = t;
      openGame(i, l);
    },
  );
}
const snap = () => "brainRun-" + run.serial;
function saveRun(obj) {
  if (!ended && run) localStorage.setItem(snap(), JSON.stringify(obj));
}
function resetRun() {
  if (ended) return;
  modal(
    "<h2>重试同一道题？</h2><p>本局从头开始，不扣积分。已购买的提示可以再看。</p>" +
      btn("继续玩", "dlg.close()") +
      btn("重试本局", "restartRun()", "primary"),
  );
}
function restartRun() {
  if (ended) return dlg.close();
  localStorage.removeItem(snap());
  openGame(id, level);
}
function stale() {
  home();
  main.insertAdjacentHTML(
    "afterbegin",
    '<p class="sync-note" role="status">进度和积分已同步，请从大厅继续当前关。</p>',
  );
  $(".sync-note").scrollIntoView({ block: "nearest" });
}
function finish(s, origin, message) {
  const i = id,
    l = level,
    k = ticket(),
    active = run.serial;
  transact(
    (w) => {
      const t = w.tickets[k];
      if (t?.serial !== active || !playable(i, l, w)) return null;
      const amount = priceFor(i, l),
        first = !w.won[k] && soloStage(i, l);
      w.won[k] = (w.won[k] || 0) + 1;
      if (soloStage(i, l)) {
        w.next ??= {};
        w.next[i] = (l + 1) % sizes[i];
      }
      delete w.tickets[k];
      record(w, amount, (first ? "首过" : "完成") + " · " + gameLabel(i, l));
      return {
        first,
        amount,
        tips: t.tips.length,
        badge:
          first &&
          collection.find((b) => b[0] === achieved() && !oldMedal(b[0])),
      };
    },
    (res) => {
      if (res) localStorage.removeItem("brainRun-" + active);
      if (id !== i || level !== l || run?.serial !== active) return;
      // The same saved round can finish in another tab while this one is
      // still playing. Keep the scene and follow the authoritative progress.
      showFinish(i, l, res || { synced: true }, s, message, origin);
    },
  );
}
function registerHelp(key, text, mark) {
  if (helper && helper.key !== String(key)) $("#hint").textContent = "";
  helper = { key: String(key), text, mark };
  updateHint();
}
// Optional diagnostic actions do not contain a solution step or spend points.
function registerGuide(label, action) {
  helper = { label, action };
  updateHint();
}
function updateHint() {
  const owned = helper && run.tips.includes(helper.key);
  const b = $(".clue");
  b.disabled = !helper;
  b.innerHTML =
    helper?.label ??
    (owned
      ? "重看提示"
      : !helper
        ? id === 1 || (id === 12 && !ended)
          ? "先撤销"
          : "请稍等"
        : (mistakes >= 2 ? "看提示 −" : "提示 −") + prices.hint);
  b.classList.toggle("nudge", mistakes >= 2);
}
function requestHint() {
  if (!helper || ended || busy) return;
  if (helper.action) return helper.action();
  const k = ticket(),
    active = run.serial,
    clue = helper;
  transact(
    (w) => {
      const t = w.tickets[k];
      if (t?.serial !== active || !playable(id, level, w)) return "stale";
      if (
        id < 0 ||
        !run ||
        active !== run.serial ||
        ended ||
        helper?.key !== clue.key
      )
        return "skip";
      if (t.tips.includes(clue.key)) return t;
      if (w.balance < prices.hint) return null;
      t.tips.push(clue.key);
      record(w, -prices.hint, "提示 · " + gameLabel(id, level));
      return t;
    },
    (t) => {
      if (id < 0 || run?.serial !== active) return;
      if (t === "skip") return;
      if (t === "stale") return stale();
      if (!t) return supply();
      run = t;
      updateHint();
      if (helper?.key === clue.key) {
        fx("bubble");
        helper.mark?.();
        $("#hint").textContent = helper.text;
      }
    },
  );
}
function ring(...positions) {
  positions.forEach((j) => $(".board")?.children[j]?.classList.add("marked"));
}

const collection = [
  [1, "初次启航", "#fc9654"],
  [4, "星光学员", "#15bda9"],
  [10, "月球探险家", "#508def"],
  [20, "银河领航员", "#804ae0"],
  [40, "星球大师", "#ed6094"],
  [100, "星海船长", "#3488db"],
  [300, "银河先锋", "#506adb"],
  [455, "星际传奇", "#e13379"],
  ...(TOTAL > 543 ? [[543,"万象探索家","#148e96"],[TOTAL,"远航设计师","#9055d4"]] : [[TOTAL,"万象探索家","#148e96"]]),
];
function achieved() {
  return names.reduce((sum, _, i) => sum + completed(i), 0);
}
function insignia([n, label, c]) {
  return svg(
    "0 0 80 85",
    path("M23 44L12 81L26 77L32 85L40 53L49 85L55 77L69 81L57 44Z", c) +
      circle(40, 34, 33, "#f49820") +
      circle(40, 32, 32, "#ffe789") +
      circle(40, 32, 26, c) +
      circle(40, 32, 21, "#ffffff19") +
      path(
        "M40 10L47 24L63 27L51 38L54 54L40 47L26 54L29 38L17 27L33 24Z",
        "#ffd749",
      ) +
      path("M40 10L47 24L63 27L44 32L26 54L29 38L17 27L33 24Z", "#fff1a1") +
      star(62, 12, 0.52, "#fff"),
  );
}
const oldMedal = (n) =>
  (stars.oldMedals || 0) >=
  (n === TOTAL ? Infinity : n === 455 ? legacySize * firstFleet : n);
function growth() {
  const k = achieved(),
    next = collection.find(([n]) => n > k && !oldMedal(n));
  return (
    '<section class="awards"><div><h3>练习徽章　' +
    k +
    " / " +
    TOTAL +
    " 关</h3><p>" +
    (next
      ? "再完成 " + (next[0] - k) + " 个新关卡，点亮「" + next[1] + "」"
      : "所有徽章都点亮了！") +
    '</p><progress value="' +
    k +
    '" max="' +
    TOTAL +
    '"></progress></div><div class="pins">' +
    collection
      .map(
        (b) =>
          '<div class="' +
          (k >= b[0] || oldMedal(b[0]) ? "lit" : "dim") +
          '">' +
          insignia(b) +
          "<strong>" +
          b[1] +
          "</strong><small>" +
          (k >= b[0] || oldMedal(b[0]) ? "已获得" : b[0] + " 关") +
          "</small></div>",
      )
      .join("") +
    "</div></section>"
  );
}
