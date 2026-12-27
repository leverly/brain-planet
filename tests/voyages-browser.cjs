const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const output = process.env.CAPTURES;
  if (output) fs.mkdirSync(output, { recursive: true });
  const shot = async (name) => {
    if (output)
      await page.screenshot({
        path: resolve(output, name + ".jpg"),
        quality: 91,
        fullPage: true,
      });
  };
  const problems = [];
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => problems.push(e.message));
  page.setDefaultTimeout(3500);
  const idle = () => page.waitForFunction(() => !busy);
  const open = async (i, l) => {
    await page.evaluate(
      ([i, l]) => {
        let w = loadStars();
        w.next ??= {};
        w.next[i] = l ?? sizes[i] - 1;
        w.balance = 3000;
        localStorage.setItem(walletKey, JSON.stringify(w));
        home();
        begin(i, w.next[i]);
      },
      [i, l],
    );
    await idle();
  };
  try {
    await page.goto(pathToFileURL(resolve(__dirname, "../index.html")).href);
    await page.evaluate(() => {
      localStorage.brain1 = JSON.stringify({
        fav: [0, 3],
        months: 0,
        done: [4, ...Array(9).fill(0)],
        minutes: 15,
        silent: true,
      });
      const w = loadStars();
      for (let i = 0; i < 10; i++)
        for (let l = 0; l < sizes[i]; l++) w.won[keyOf(i, l)] = 1;
      localStorage.setItem(walletKey, JSON.stringify(w));
    });
    await page.reload();
    await page.evaluate(() => home(2, 0));
    assert.equal(await page.locator(".pins .lit").count(), 8);
    assert.deepEqual(
      await page.evaluate(() => [
        countWins(0),
        countWins(10),
        countWins(13),
        currentStage(10),
      ]),
      [21, 0, 0, 0],
    );
    await page.evaluate(() => home(0, 0));
    await page.selectOption("select", "3");
    assert.deepEqual(
      await page
        .locator(".card strong")
        .evaluateAll((nodes) =>
          nodes
            .map((n) => n.firstChild.textContent)
            .filter((x) =>
              ["光线反射", "机器人迷宫", "一笔画", "成语接龙"].includes(x),
            ),
        ),
      ["光线反射", "一笔画", "成语接龙"],
    );
    await page.selectOption("select", "0");
    await page.click("button[aria-label=收藏机器人迷宫]");
    await page.click("nav button:nth-child(2)");
    assert.equal(await page.locator('.card:has-text("机器人迷宫")').count(), 1);
    await page.evaluate(() => home(0, 0));
    const sizesToTest = [
      [390, 844],
      [320, 568],
      [375, 667],
      [430, 932],
      [768, 1024],
      [1366, 820],
    ];
    const overflow = [];
    for (const [width, height] of sizesToTest) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => home(0, 0));
      if (width === 1366) await shot("home");
      for (let i = 10; i < 14; i++) {
        for (const l of [0, [12, 16, 7, 8][i - 10], null]) {
          await open(i, l);
          if ([390, 1366, 320].includes(width))
            await shot([width, i, l ?? "last"].join("-"));
          await page.locator(".clue").tap();
          await idle();
          assert.equal(
            await page.evaluate(() => stars.balance),
            width === 390 ? 2996 : 3000,
          );
          await page.locator(".clue").tap();
          await idle();
          assert.equal(
            await page.evaluate(() => stars.balance),
            width === 390 ? 2996 : 3000,
          );
          const issues = await page.evaluate(() => {
            const issues = [];
            const targets = [
              ...document.querySelectorAll(
                ".q-frame button,#actions button,.switch button",
              ),
            ];
            const note = $("#hint").getBoundingClientRect();
            if (document.documentElement.scrollWidth > innerWidth)
              issues.push("horizontal");
            for (const el of targets) {
              const b = el.getBoundingClientRect(),
                x = b.x + b.width / 2,
                y = b.y + b.height / 2;
              if (
                b.x < 0 ||
                b.right > innerWidth + 1 ||
                b.bottom > innerHeight + 2 ||
                !el.contains(document.elementFromPoint(x, y))
              )
                issues.push(
                  el.getAttribute("aria-label") || el.innerText || "miss",
                );
              if (
                b.top < note.bottom &&
                b.bottom > note.top &&
                b.right > note.left &&
                b.left < note.right
              )
                issues.push("hint");
            }
            return [...new Set(issues)].slice(0, 3);
          });
          if (issues.length) overflow.push([width, i, l, issues]);
          if (width === 320 && l === null)
            await shot([width, i, "hint"].join("-"));
        }
      }
    }
    console.log("viewport issues", JSON.stringify(overflow));
    assert.deepEqual(overflow, []);
    // A fresh wallet for each real-input route. Unlike the whole catalogue test,
    // animations and dispatch timers have not been patched.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(async () => {
      for (const name of ["surfaces", "voyages"]) {
        const image = new Image();
        image.src = "assets/" + name + ".png";
        await image.decode();
      }
    });
    const fresh = async (i) => {
      await page.evaluate(() => {
        localStorage.clear();
      });
      await page.reload();
      await page.getByText("本期上新", { exact: true }).tap();
      assert.equal(await page.locator(".card").count(), 28);
      await page.evaluate(() => home(0, 0));
      assert.equal(await page.locator(".card").count(), 42);
      await page.locator(".card").nth(i).tap();
      await idle();
      assert.equal(await page.evaluate(() => stars.balance), 47);
      await page.waitForTimeout(430);
    };
    const resume = async (i) => {
      const old = await page.evaluate(() => [
        snap(),
        localStorage.getItem(snap()),
        stars.balance,
        level,
      ]);
      await page.reload();
      await page.locator(".card").nth(i).tap();
      await idle();
      assert.deepEqual(
        await page.evaluate(() => [
          snap(),
          localStorage.getItem(snap()),
          stars.balance,
          level,
        ]),
        old,
      );
      await page.waitForTimeout(410);
    };
    const tip = async () => {
      await page.locator(".clue").tap();
      await idle();
    };
    const won = async (amount) => {
      await page.waitForSelector(".prize");
      assert.equal(await page.evaluate(() => stars.balance), amount);
      assert.equal(await page.locator("dialog[open]").count(), 0);
      await page.locator(".hud button").first().tap();
    };
    await fresh(10);
    await page.locator(".q-cell").nth(11).tap();
    await tip();
    await resume(10);
    await tip();
    assert.equal(await page.evaluate(() => stars.balance), 46);
    assert.equal(
      await page.evaluate(() => getComputedStyle($(".q-ray path")).stroke),
      "rgb(255, 135, 22)",
    );
    await page.locator(".q-cell").nth(11).tap();
    await page.locator(".q-cell").nth(11).tap();
    await page.locator(".q-cell").nth(13).tap();
    await won(51);
    await fresh(11);
    const command = (i) => page.locator("#actions button").nth(i).tap();
    await command(3);
    assert.equal(await page.locator(".clue").innerText(), "检查指令");
    await resume(11);
    await tip();
    assert.equal(await page.evaluate(() => stars.balance), 47);
    await command(5);
    await page.waitForSelector(".collision");
    await command(4);
    await command(1);
    assert.equal(await page.locator(".clue").innerText(), "检查指令");
    await resume(11);
    await tip();
    assert.match(await page.locator("#hint").innerText(), /前面这段可行/);
    assert.equal(await page.evaluate(() => stars.balance), 47);
    await command(1);
    assert.equal(await page.locator(".clue").innerText(), "运行验证");
    await command(5);
    await won(52);
    await fresh(12);
    const pick = (n) => page.locator("[data-star]").nth(n).tap();
    await pick(1);
    assert(await page.locator(".clue").isDisabled());
    await command(0);
    await pick(0);
    await pick(1);
    assert.equal(
      await page.evaluate(() => getComputedStyle($(".sewn")).stroke),
      "rgb(255, 221, 102)",
    );
    await resume(12);
    await pick(2);
    await won(52);
    await fresh(13);
    const press = (word) =>
      page.getByRole("button", { name: word, exact: true }).tap();
    await page
      .locator(".fans button")
      .filter({ hasText: /鸟语花香/ })
      .tap();
    await press("红红火火");
    await page.waitForSelector(".fans button:text('火冒三丈')");
    await resume(13);
    await press("火冒三丈");
    await page.waitForSelector(".status:text('温习')");
    await press("红红火火");
    await won(52);
    console.log(
      "Normal speed touch, replay, feedback contrast, free debug, wrong-word review and restore passed.",
    );
    // Save four representative in-progress views with real UI and an isolated wallet.
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
    for (const [i, l] of [
      [10, 19],
      [11, 17],
      [12, 13],
      [13, 15],
    ]) {
      await page.evaluate(
        ([i, l]) => {
          let w = loadStars();
          w.next ??= {};
          w.next[i] = l;
          localStorage.setItem(walletKey, JSON.stringify(w));
          home();
          begin(i, l);
        },
        [i, l],
      );
      await idle();
      await page.waitForTimeout(500);
      if (i === 10)
        await page.evaluate(() => {
          const p = routes[id][level],
            sol = beamSolutions(p)[0];
          const seq = beam(p, sol).path.filter((k) => sol[k]);
          for (const cell of seq.slice(0, 3))
            for (let j = 0; j < sol[cell]; j++) tap(cell);
        });
      if (i === 11) {
        await page.evaluate(() => {
          for (const cmd of botPlan(routes[id][level])) act(cmd);
        });
      }
      if (i === 12) {
        const path = await page.evaluate(() => {
          const p = routes[id][level],
            path = [];
          for (let n = 0; n < 8; n++) path.push(traceChoices(p, path)[0]);
          return path;
        });
        for (const [j, k] of path.entries()) {
          const b = await page.locator("[data-star]").nth(k).boundingBox();
          await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {
            steps: j ? 8 : 1,
          });
          if (!j) await page.mouse.down();
        }
        await page.mouse.up();
        assert.equal(await page.locator(".sewn").count(), 7);
      }
      if (i === 13) {
        await press("水落石出");
        await page.waitForSelector(".fans button:text('出神入化')");
      }
      await page.waitForTimeout(420);
      await shot("preview-" + i);
      await page.evaluate(() => home());
    }
    assert.deepEqual(problems, []);
    if (output) {
      const montage = await browser.newPage({
        viewport: { width: 1620, height: 956 },
      });
      await montage.setContent(`<style>
      body{margin:0;background:#eef2fd;font:700 23px "PingFang SC",sans-serif;color:#2d335e}
      header{display:flex;height:80px;align-items:center;justify-content:space-between;padding:0 32px}
      b{font-size:31px}main{display:flex;gap:12px;justify-content:center}
      img{border-radius:22px;box-shadow:0 5px 13px #23275930}
    </style><header><b>脑力星球　·　新游戏实玩</b>光线反射　／　机器人迷宫　／　一笔画　／　成语接龙</header>
    <main>${[10, 11, 12, 13].map((i) => '<img src="data:image/jpeg;base64,' + fs.readFileSync(resolve(output, "preview-" + i + ".jpg")).toString("base64") + '">').join("")}</main>`);
      await montage.screenshot({
        path: resolve(output, "overview.jpg"),
        quality: 92,
      });
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
