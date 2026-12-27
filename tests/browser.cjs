const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage(),
      problems = [];
    const url =
      process.env.STUDIO_URL ||
      pathToFileURL(resolve(__dirname, "../index.html")).href;
    page.on("pageerror", (e) => problems.push(e.message));
    page.setDefaultTimeout(4000);
    await page.goto(url);
    await page.evaluate(() => {
      localStorage.brain1 = JSON.stringify({
        fav: [2],
        done: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        minutes: 20,
        silent: true,
      });
    });
    await page.reload();
    const funds = () => page.evaluate(() => loadStars().balance);
    assert.equal(await funds(), 50);
    await page.click(".sign");
    await page.click("dialog button");
    await page.click(".signed");
    await page.click("dialog button");
    assert.equal(await funds(), 58);
    await page.click(".sun");
    await page.waitForSelector(".recommendation");
    assert.equal(await funds(), 58);
    await page.click(".recommendation button");
    await page.click(".card");
    await page.waitForSelector(".board");
    assert.equal(await funds(), 55);
    await page.click(".stageTitle");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.equal(await page.locator(".switch button").count(), 1);
    await page.click(".clue");
    await page.waitForFunction(() => $(".clue").innerText.includes("重看"));
    await page.click(".clue");
    assert.equal(await funds(), 54);
    await page
      .locator(".board")
      .getByText("1", { exact: true })
      .first()
      .click();
    await page.reload();
    await page.click(".card");
    await page.waitForSelector(".board");
    assert.equal(await page.locator(".board .ok").count(), 1);
    assert.equal(await funds(), 54);
    await page.click(".reset");
    await page.click("dialog .primary");
    await page.click(".clue");
    assert.equal(await funds(), 54);
    for (let i = 1; i <= 9; i++)
      await page
        .locator(".board")
        .getByText(String(i), { exact: true })
        .click();
    await page.waitForSelector(".prize");
    assert.equal(await funds(), 59);
    assert.equal(await page.evaluate(() => countWins(0)), 3);
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.deepEqual(
      await page.locator(".finish-strip button").allTextContents(),
      ["本关回顾", "下一关 · −3 分"],
    );
    await page.click(".forward");
    await page.waitForFunction(() => level === 1 && !busy);
    assert.equal(await funds(), 56);
    await page.evaluate(() => home());
    await page.click(".fav");
    for (const tabIndex of [1, 2]) {
      await page.locator("nav button").nth(tabIndex).click();
      assert.match(
        await page.locator(".levelPatch").first().innerText(),
        /续玩 · 第 2 \/ 17 关/,
      );
      await page.click(".card");
      await page.waitForFunction(() => id === 0 && level === 1 && !busy);
      assert.equal(await funds(), 56);
      await page.click(".hud button");
    }
    await page.locator("nav button").first().click();
    for (const target of [0, 2, 16]) {
      await page.evaluate((l) => begin(0, l), target);
      await page.waitForSelector(".sync-note");
      assert.equal(await page.locator("dialog[open]").count(), 0);
      assert.equal(await page.evaluate(() => id), -1);
      assert.equal(await funds(), 56);
      await page.evaluate(() => home());
    }
    console.log(
      "migration, check-in, entry, paid hint, refresh, restart and first clear passed",
    );
    await page.addScriptTag({
      content: require("./studio-paths.cjs").toString(),
    });
    const result = await page.evaluate(async () => {
      // Count short-lived interruptions too, including those removed by the
      // time the final buttons become visible.
      const panels = [];
      const watch = new MutationObserver((changes) => {
        for (const change of changes) {
          if (
            change.attributeName === "open" &&
            change.target.tagName === "DIALOG" &&
            change.oldValue === null
          )
            panels.push("dialog");
          for (const el of change.addedNodes)
            if (el.matches?.(".projection, [aria-modal=true]"))
              panels.push(el.className);
        }
      });
      watch.observe(document.body, {
        subtree: true,
        childList: true,
        attributeFilter: ["open"],
        attributeOldValue: true,
      });
      const wait = async () => {
        while (busy) await new Promise((resolve) => setTimeout(resolve, 2));
      };
      const err = (x, msg) => {
        if (!x) throw Error(id + "-" + level + " " + msg);
      };
      const clear = [keyOf(0, 0)];
      // Accelerate the two presentation timers only. Inputs still exercise game actions and storage.
      later = (fn) => fn();
      for (let i = 0; i < names.length; i++)
        for (let l = i === 0 ? 1 : 0; l < levels[i].length; l++) {
          const start = stars.balance,
            amount = priceFor(i, l);
          if (l >= sizes[i])
            document
              .querySelectorAll(".localChess button")
              [l - sizes[i]].click();
          else if (id < 0) document.querySelectorAll(".card")[i].click();
          else $(".finish-strip .forward").click();
          await wait();
          err(id === i && level === l && !ended && !dlg.open, "wrong stage");
          err(
            !$(".stageTitle").closest("button,[onclick],[tabindex]"),
            "interactive stage title",
          );
          err(!$(".chapters,.mission,.choose,.chosen"), "obsolete control");
          err(
            stars.balance === start - (i === 0 && l === 1 ? 0 : prices.start),
            "start",
          );
          if (i >= 14 && helper?.action) act(0);
          err(helper && !helper.action, "no paid hint");
          requestHint();
          await wait();
          requestHint();
          await wait();
          err(
            stars.balance ===
              start - (i === 0 && l === 1 ? 0 : prices.start) - prices.hint,
            "duplicate charge",
          );
          const cells = () => [...document.querySelectorAll(".board button")],
            index = (x) =>
              cells().findIndex((b) => b.textContent === String(x));
          const snapData = () => JSON.parse(localStorage.getItem(snap()));
          let limit = 70;
          while (!ended && limit-- > 0) {
            const state = snapData();
            if (i >= 14) {
              if (helper?.action) {
                act(0);
                continue;
              }
              const path = studioPath(i - 14, l, run.seed, state.phase);
              if (state.moves.length === path.length) act(0);
              else {
                const x = path[state.moves.length],
                  button = document.querySelector(
                    '[data-sx="' + x + '"]:enabled',
                  );
                err(
                  !!button && !button.disabled,
                  "missing control " + x + " after " + state.moves,
                );
                button.click();
              }
              continue;
            }
            switch (i) {
              case 0:
                tap(index(routes[i][l].order[state.k]));
                break;
              case 1: {
                const { i: first, j, op } = solve24(state.a)[0];
                tap(first);
                act(op);
                tap(j);
                break;
              }
              case 2:
                if (l < sizes[i]) {
                  helper.mark();
                  tap(cells().findIndex((x) => x.classList.contains("marked")));
                } else {
                  const n = l === sizes[i] ? 9 : 13;
                  [0, n, 1, n + 1, 2, n + 2, 3, n + 3, 4].forEach((x) =>
                    tap(x),
                  );
                }
                break;
              case 3: {
                helper.mark();
                const v = Number(helper.text.match(/(?:只剩|填) (\d+)/)[1]);
                act(v - 1);
                break;
              }
              case 4: {
                const q = $("#area h1")
                  .textContent.split(" =")[0]
                  .replaceAll("×", "*")
                  .replaceAll("−", "-")
                  .replaceAll("÷", "/");
                tap(index(eval(q)));
                break;
              }
              case 5:
                tap(index(helper.text.match(/数字 (\d+)/)[1]));
                break;
              case 6:
                helper.mark();
                cells().forEach((el, k) => {
                  if (el.classList.contains("marked")) tap(k);
                });
                break;
              case 7:
                helper.mark();
                tap(cells().findIndex((x) => x.classList.contains("marked")));
                break;
              case 8: {
                const txt = cells().map(
                  (x) => x.getAttribute("aria-label").split("格 ")[1],
                );
                tap(
                  txt.findIndex(
                    (v, k) =>
                      txt.filter((x) => x === v).length ===
                        routes[i][l].targets &&
                      !cells()[k].classList.contains("spotted"),
                  ),
                );
                break;
              }
              case 10: {
                for (const [cell, m] of Object.entries(
                  beamSolutions(routes[i][l])[0],
                ))
                  for (let turn = 0; turn < m; turn++) tap(+cell);
                break;
              }
              case 11: {
                const p = routes[i][l];
                for (const cmd of botPlan(p)) act(cmd);
                act(p.repeat ? 6 : 5);
                break;
              }
              case 12:
                tap(traceChoices(routes[i][l], state.trail)[0]);
                break;
              case 13: {
                const item = routes[i][l].items[state.turn];
                tap(item.options.findIndex(([w]) => w === item.word));
                break;
              }
              case 9: {
                helper.mark();
                const j = Array.from(
                  document.querySelectorAll("#area>svg path"),
                ).findIndex((el) => el.classList.contains("marked"));
                const piece =
                  +$("#area .tools .marked")
                    .getAttribute("aria-label")
                    .split(" ")[1] - 1;
                act(piece);
                const p = routes[i][l];
                if (p.turn) {
                  const turns = turnsNeeded(
                    p,
                    piece,
                    j,
                    snapData().turns[piece],
                  );
                  for (let k = 0; k < turns; k++) $("#actions button").click();
                }
                tap(j);
                break;
              }
            }
          }
          await wait();
          err(ended, "failed clear");
          err(!panels.length, "unexpected overlays " + panels);
          err(
            stars.balance ===
              start -
                (i === 0 && l === 1 ? 0 : prices.start) -
                prices.hint +
                amount,
            "award",
          );
          const current = stars.balance;
          win("duplicate");
          await wait();
          err(current === stars.balance, "duplicate win");
          clear.push(ticket());
          err(
            !dlg.open &&
              $("#area").inert &&
              $("#actions").inert &&
              $(".prize").textContent.includes("+" + amount + " 分") &&
              $("#summary").hidden &&
              $(".finish-strip").children.length === 2 &&
              !!$(".finish-strip .forward") === l < sizes[i] &&
              (l < sizes[i] || $(".proceed").innerText === "回大厅"),
            "end actions",
          );
          const bar = $(".finish-strip").getBoundingClientRect();
          err(
            bar.top >= $("#area").getBoundingClientRect().bottom - 1 &&
              bar.bottom <= innerHeight + 1 &&
              bar.left >= 0 &&
              bar.right <= innerWidth &&
              !$(".reward-spark") &&
              !$(".marked, .q-mark") &&
              !$(".pencil")?.getClientRects().length,
            "finish strip visibility",
          );
          if (i === 0)
            err(
              cells().every((c) => c.classList.contains("ok")),
              "last number",
            );
          if (i === 4)
            err(
              !!$(".final-answer") && !$("#area h1").innerText.includes("?"),
              "last sum",
            );
          if (i === 7)
            err(
              document.querySelectorAll(".starlight").length ===
                routes[i][l].count,
              "last star",
            );
          if (i === 8) err(!!$(".spotted"), "last detail");
          err(
            currentStage(i) === (l < sizes[i] ? (l + 1) % sizes[i] : 0),
            "next stage",
          );
          err(
            !!$("#summary .nextSkill") === !!routes[i][l + 1]?.preview,
            "skill preview",
          );
          if (l >= sizes[i] - 1) {
            if (l === sizes[i] - 1)
              err(
                $(".forward").innerText.includes("再来一轮"),
                "end of course",
              );
            home();
          }
        }
      watch.disconnect();
      return [clear.length, stars.balance, names.map((_, i) => completed(i))];
    });
    console.log("completed games and balance", result);
    assert.equal(result[0], 653);
    assert.deepEqual(
      result[2],
      [
        17, 60, 60, 100, 72, 38, 24, 24, 20, 40, 26, 28, 18, 16, 4, 4, 3, 4, 4,
        4, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 4, 4, 3, 4, 4, 4, 4, 3, 3,
      ],
    );
    await page.click(".card");
    await page.waitForFunction(() => id === 0 && level === 0 && !busy);
    for (let i = 1; i <= 9; i++)
      await page
        .locator(".board")
        .getByText(String(i), { exact: true })
        .click();
    await page.waitForSelector(".prize");
    assert.equal(await funds(), result[1]);
    assert.equal(await page.evaluate(() => achieved()), 651);
    await page.reload();
    assert.match(
      await page.locator(".levelPatch").first().innerText(),
      /第 2 \/ 17 关/,
    );
    await page.evaluate(() => {
      let w = loadStars();
      record(w, -w.balance, "测试清零");
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
    });
    await page.click(".card");
    await page.waitForSelector(".supply");
    const number = await page.locator(".supply .medal").count();
    await page
      .getByRole("button", { name: String(number), exact: true })
      .click();
    await page.waitForSelector(".ledger");
    assert.equal(await funds(), 5);
    await page.evaluate(() => {
      let w = loadStars();
      record(w, 3 - w.balance, "边界");
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
    });
    await page.click(".card");
    await page.click(".clue");
    await page.waitForSelector(".supply");
    assert.equal(await funds(), 0);
    const old = await page.evaluate(() => stars.log.length);
    await page.evaluate(() => {
      const w = loadStars();
      w.claims = ["2020-01-01"];
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
    });
    const other = await context.newPage();
    await other.goto(url);
    await Promise.all([
      page.evaluate(() => checkIn()),
      other.evaluate(() => checkIn()),
    ]);
    await page.waitForFunction(() => loadStars().balance === 8);
    await page.waitForTimeout(100);
    assert.equal(await funds(), 8);
    console.log(
      "zero, exact payment, rescue, new day, simultaneous check-in passed",
    );
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [768, 1024],
      [1366, 820],
    ]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(async () => {
        const errors = [];
        for (let i = 0; i < names.length; i++) {
          const w = loadStars();
          w.balance = 1000;
          w.next[i] = sizes[i] - 1;
          localStorage.setItem(walletKey, JSON.stringify(w));
          home();
          document.querySelectorAll(".card")[i].click();
          while (busy) await new Promise((r) => setTimeout(r, 1));
          if (
            id !== i ||
            level !== sizes[i] - 1 ||
            !$(".stageTitle") ||
            document.documentElement.scrollWidth > innerWidth ||
            [...document.querySelectorAll(".board,#actions,.hud,.switch")].some(
              (el) => el.getBoundingClientRect().right > innerWidth + 1,
            )
          )
            errors.push(i);
          home();
        }
        return errors;
      });
      assert.deepEqual(overflow, []);
    }
    // The old profile has levels 0-3 and two local matches at 4-5.
    const legacy = await browser.newPage();
    await legacy.goto(url);
    const migration = await legacy.evaluate(async () => {
      const w = loadStars();
      delete w.courseVersion;
      w.balance = 77;
      w.won = { "0-0": 1, "0-2": 1, "2-4": 2, "2-5": 1 };
      w.serial = 10;
      w.tickets["0-1"] = { seed: 43, serial: 10, tips: ["2"] };
      localStorage.setItem("brainRun-10", '{"k":2}');
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
      const gap = currentStage(0);
      begin(0, 15);
      while (busy) await new Promise((resolve) => setTimeout(resolve, 2));
      const blocked = id === -1 && !dlg.open && !!$(".sync-note");
      for (let l = 1; l < 15; l++) w.won[oldKey(0, l)] = 1;
      for (let l = 0; l < 9; l++) w.won[keyOf(1, l)] = 1;
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
      $(".card").click();
      while (busy) await new Promise((resolve) => setTimeout(resolve, 2));
      return [
        gap,
        blocked,
        level,
        stars.balance,
        completed(0),
        completed(2),
        countWins(2),
        $(".clue").innerText,
        document.querySelectorAll(".ok").length,
      ];
    });
    assert.deepEqual(migration, [1, true, 5, 77, 5, 0, 3, "重看提示", 2]);
    await legacy.evaluate(() => home());
    await legacy.locator(".card").nth(1).click();
    await legacy.waitForSelector(".board");
    await legacy.evaluate(() => {
      for (let steps = 0; steps < 3; steps++) {
        const a = JSON.parse(localStorage.getItem(snap())).a;
        const { i, op, j } = solve24(a)[0];
        tap(i);
        act(op);
        tap(j);
      }
    });
    await legacy.click(".forward");
    await legacy.waitForFunction(() => level === 10 && !busy);
    assert.equal(await legacy.evaluate(() => stars.balance), 76);
    // A pre-upgrade puzzle was already paid for and partially solved on 4x4.
    const paid = await legacy.evaluate(() => {
      home();
      const w = loadStars(),
        l = 16;
      delete w.courseVersion;
      w.next[3] = l;
      const serial = ++w.serial;
      puzzleSeed = seeds[3][l];
      w.tickets[oldKey(3, l)] = {
        serial,
        version: 2,
        seed: puzzleSeed,
        tips: [],
      };
      const p = plan(3, l),
        { a, sol, blank } = sudoku(p.tier, p);
      a[blank[0]] = sol[blank[0]];
      localStorage.setItem(
        "brainRun-" + serial,
        JSON.stringify({ a, s: blank[1] }),
      );
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
      return w.balance;
    });
    await legacy.locator(".card").nth(3).click();
    await legacy.waitForSelector(".board");
    assert.deepEqual(
      await legacy.evaluate(() => [
        stars.balance,
        run.version,
        $(".board").children.length,
        document.querySelectorAll(".board .ok").length,
      ]),
      [paid, 2, 16, 1],
    );
    await legacy.evaluate(() => {
      for (let j = 0; !ended && j < 16; j++) {
        helper.mark();
        act(Number(helper.text.match(/只剩 (\d+)/)[1]) - 1);
      }
    });
    await legacy.click(".forward");
    await legacy.waitForFunction(() => level === 12 && !busy);
    assert.deepEqual(
      await legacy.evaluate(() => [
        stars.balance,
        run.version,
        $(".board").children.length,
      ]),
      [paid + 6 - 3, 4, 36],
    );
    // A bad guess must restart the same sequence, even if it was another lit tile.
    const replay = await legacy.evaluate(async () => {
      home();
      const w = loadStars();
      w.next[7] = 12;
      localStorage.setItem(walletKey, JSON.stringify(w));
      home();
      later = (fn) => fn();
      document.querySelectorAll(".card")[7].click();
      while (busy) await new Promise((r) => setTimeout(r, 2));
      const snapshot = () => JSON.parse(localStorage.getItem(snap())).picked;
      const before = stars.balance;
      puzzleSeed = run.seed;
      const [first, , third] = starLocations(routes[7][12]);
      tap(first);
      const count = snapshot().length;
      tap(third);
      return [
        count,
        snapshot().length,
        Number(helper.key) === first,
        ended,
        stars.balance - before,
      ];
    });
    assert.deepEqual(replay, [1, 0, true, false, 0]);
    await legacy.close();
    console.log(
      "legacy histories, paid 4×4 to new 6×6, milestone previews and wrong-order replay passed",
    );
    assert.deepEqual(problems, []);
    console.log("4 widths and browser console passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
