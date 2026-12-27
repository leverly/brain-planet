// Track transient UI as well as what's left after the award. Two isolated tabs
// share one ticket. Only the rest deadline is moved forward for these checks.
const { chromium } = require("playwright");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const url =
  process.env.STUDIO_URL ||
  pathToFileURL(resolve(__dirname, "../index.html")).href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    context.setDefaultTimeout(5000);
    const problems = [];
    const open = async () => {
      const page = await context.newPage();
      page.on("pageerror", (e) => problems.push(e.message));
      await page.goto(url);
      await page.evaluate(() => {
        data.silent = true;
        window.obstructions = [];
        new MutationObserver((records) => {
          for (const change of records) {
            if (
              change.attributeName === "open" &&
              change.oldValue === null &&
              change.target.tagName === "DIALOG"
            )
              obstructions.push(
                change.target.querySelector("h2")?.innerText || "dialog",
              );
            for (const el of change.addedNodes)
              if (el.matches?.(".projection,[aria-modal=true]"))
                obstructions.push(el.className);
          }
        }).observe(document.body, {
          subtree: true,
          childList: true,
          attributeFilter: ["open"],
          attributeOldValue: true,
        });
      });
      return page;
    };
    const a = await open(),
      b = await open();
    for (const p of [a, b]) {
      await p.locator(".card").first().tap();
      await p.locator(".board").waitFor();
    }
    const solveDigits = async (p) => {
      for (let n = 1; n <= 9; n++)
        await p.locator(".board").getByText(String(n), { exact: true }).tap();
      await p.waitForFunction(() => !busy && (ended || id < 0));
    };
    await solveDigits(a);
    await solveDigits(b);
    const second = await b.evaluate(() => ({
      dialogs: obstructions,
      at: id,
      points: stars.balance,
      stage: currentStage(0),
    }));
    console.log("Same stage completed in a second tab", second);
    await b.close();
    await a.evaluate(() => {
      startTime = Date.now() - data.minutes * 60000 - 1000;
    });
    await a.locator(".forward").tap();
    await a.waitForFunction(() => level === 1 && !ended);
    await a.waitForTimeout(1250);
    const next = await a.evaluate(() => ({
      dialogs: [...obstructions],
      points: stars.balance,
      level,
    }));
    console.log("Rest deadline at next stage", next);
    assert(await a.locator(".rest-note").isVisible());
    assert.equal(await a.locator(".rest-note button").count(), 0);
    const targetNumber = (await a.locator(".status").innerText()).match(/\d+$/)[0];
    await a.locator(".board").getByText(targetNumber, { exact: true }).tap();
    assert.equal(await a.locator(".board .ok").count(), 1);
    const c = await open();
    await c.locator(".card").nth(30).tap();
    for (const x of [1, 0, 3, 2])
      await c.locator('[data-sx="' + x + '"]').tap();
    await c.locator("#actions button").first().tap();
    await c.locator(".prize").waitFor();
    const film = await c.evaluate(() => [...obstructions]);
    console.log("Comic ending", film);
    const d = await open();
    await d.setViewportSize({ width: 320, height: 568 });
    await d.locator(".card").nth(29).tap();
    await d.locator('[data-sx="1"]').tap();
    await d.locator('[data-sx="1"]').tap();
    await d.locator("#actions button").first().tap();
    await d.evaluate(() => {
      startTime = Date.now() - data.minutes * 60000 - 1000;
    });
    await d.waitForFunction(() => ended && !busy);
    const truck = await d.evaluate(() => [...obstructions]);
    console.log("Rest deadline during crossing", truck);
    assert.deepEqual(second, { dialogs: [], at: 0, points: 52, stage: 1 });
    assert.deepEqual(next, { dialogs: [], points: 49, level: 1 });
    assert.deepEqual(film, []);
    assert.deepEqual(truck, []);
    assert(await d.locator(".rest-note").isVisible());
    assert(await d.locator(".forward").isVisible());
    await d.waitForTimeout(1050);
    if (process.env.CAPTURES)
      await d.screenshot({
        path: resolve(process.env.CAPTURES, "break-at-finish.jpg"),
      });
    const until = await d.evaluate(() => restUntil);
    const target = await d.locator(".forward").boundingBox();
    assert(
      target.x >= 0 &&
        target.y + target.height <= 568 &&
        target.x + target.width <= 320,
    );
    await d.locator(".forward").tap();
    await d.waitForFunction(() => level === 1 && !busy && !ended);
    assert.equal(await d.evaluate(() => restUntil), until);
    await d
      .locator(".rest-note")
      .waitFor({ state: "detached", timeout: 12000 });
    assert.deepEqual(await d.evaluate(() => [...obstructions]), []);
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
  }
})();
