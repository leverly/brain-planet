// Real-speed touch on the live page or the same files offline. Fixture setup
// only sets the starting level. Every move and the transition use touch events.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url"),
  { resolve } = require("node:path"),
  fs = require("node:fs");
const url =
  process.env.STUDIO_URL ||
  pathToFileURL(resolve(__dirname, "../index.html")).href;
const out = process.env.CAPTURES;
if (out) fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ hasTouch: true });
    const errors = [];
    const snapshot = (name) =>
      out &&
      page.screenshot({ path: resolve(out, name + ".jpg"), quality: 94 });
    const at = (sel) => page.locator(sel);
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto(url);
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [375, 667],
      [430, 932],
      [768, 1024],
      [1366, 820],
    ]) {
      await page.setViewportSize({ width, height });
      for (const levelNo of [0, 3]) {
        const normal = width === 390 || (width === 320 && levelNo === 3);
        await page.emulateMedia({
          reducedMotion: normal ? "no-preference" : "reduce",
        });
        await page.evaluate((l) => {
          localStorage.clear();
          const w = loadStars();
          w.next = { 29: l };
          localStorage.setItem(walletKey, JSON.stringify(w));
          home(0, 0);
          data.silent = true;
        }, levelNo);
        await at(".depart").tap();
        await at(".gorge").waitFor();
        const before = await page.evaluate(() => [run.serial, startTime]);
        for (const v of levelNo ? [1, 2, 2] : [1, 1])
          await at('[data-sx="' + v + '"]').tap();
        await at("#actions button").first().tap();
        // Detect the first rendered frame. Selector polling can skip past
        // the entire initial 280 ms that protects against a second tap.
        await page.waitForFunction(() => !!$(".prize"));
        const name = width + "-" + levelNo;
        assert.equal(await at(".reward-spark").count(), normal ? 5 : 0, name);
        const p = await at(".forward").boundingBox();
        if (width === 390 && !levelNo) {
          // Repeat a finger press where the next button is being drawn.
          assert.equal(
            await at(".forward").evaluate(
              (el) => getComputedStyle(el).pointerEvents,
            ),
            "none",
          );
          await page.touchscreen.tap(p.x + p.width / 2, p.y + p.height / 2);
          await page.waitForTimeout(145);
          await snapshot("flight");
        }
        await page.waitForTimeout(normal ? 1120 : 320);
        await snapshot(name);
        const balance = 47 + (levelNo ? 8 : 5);
        assert.deepEqual(
          await page.evaluate(() => [
            dlg.open,
            id,
            level,
            run.serial,
            startTime,
            stars.balance,
            ended,
            currentStage(29),
            $("#area").inert,
            $("#summary").hidden,
            !!$(".reward-spark"),
            reward.paused,
            $(".truck").style.left,
          ]),
          [
            false,
            29,
            levelNo,
            ...before,
            balance,
            true,
            levelNo ? 0 : 1,
            true,
            true,
            false,
            true,
            "90%",
          ],
          name,
        );
        assert.equal(
          await at(".forward").innerText(),
          levelNo ? "再来一轮 · −3 分" : "下一关 · −3 分",
        );
        const misses = await page.evaluate(() => {
          const failures = [];
          for (const el of document.querySelectorAll(
            ".finish-strip button,.hud button:not(.reset)",
          )) {
            const { x, y, height, width, bottom, right } =
              el.getBoundingClientRect();
            const point = document.elementFromPoint(
              x + width / 2,
              y + height / 2,
            );
            if (
              !el.contains(point) ||
              x < 0 ||
              y < 0 ||
              bottom > innerHeight ||
              right > innerWidth ||
              (el.closest(".finish-strip") && height < 44)
            )
              failures.push(el.className);
          }
          if (
            $("#area").getBoundingClientRect().bottom >
            $(".finish-strip").getBoundingClientRect().top
          )
            failures.push("overlap");
          if (document.documentElement.scrollWidth > innerWidth)
            failures.push("overflow");
          return failures;
        });
        assert.deepEqual(misses, [], name);
        if (width === 390 && !levelNo) {
          await at(".hudCoins").tap();
          await at("dialog").getByText("知道了").tap();
          await at(".look-back").tap();
          assert(await at("#summary .sx-result").isVisible());
          assert.equal(
            await at("#summary .sx-note").innerText(),
            "本局未用提示",
          );
          await at(".look-back").tap();
          assert.equal(await page.evaluate(() => stars.balance), balance);
        }
        if (width === 375 && levelNo === 3) {
          await at(".hud button").first().tap();
          assert.deepEqual(
            await page.evaluate(() => [id, stars.balance, currentStage(29)]),
            [-1, balance, 0],
          );
          continue;
        }
        await at(".forward").tap();
        await page.waitForFunction(() => !busy && !ended);
        assert.deepEqual(
          await page.evaluate(() => [
            level,
            run.serial,
            startTime,
            stars.balance,
            !!$(".finish-strip"),
            dlg.open,
          ]),
          [
            levelNo ? 0 : 1,
            before[0] + 1,
            before[1],
            balance - 3,
            false,
            false,
          ],
          name,
        );
        if (width === 390 && !levelNo) {
          await page.waitForTimeout(480);
          await snapshot("next");
        }
      }
      console.log(width + "×" + height + " first and last stage passed");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
