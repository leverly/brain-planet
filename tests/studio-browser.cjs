const { chromium } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict"),
  path = require("node:path");
const root = path.resolve(__dirname, "..");
const url =
  process.env.STUDIO_URL ||
  require("node:url").pathToFileURL(path.join(root, "index.html")).href;
const out = process.env.CAPTURES || "/tmp/brain-studio";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
        hasTouch: true,
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      }),
      errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.setDefaultTimeout(4500);
    await page.goto(url);
    const idle = () => page.waitForFunction(() => !busy);
    const shot = (name) =>
      page.screenshot({
        path: path.join(out, name + ".jpg"),
        quality: 85,
        fullPage: true,
      });
    await page.getByText("本期上新", { exact: true }).tap();
    assert.equal(await page.locator(".card").count(), 28);
    await shot("home");
    await page.addScriptTag({
      content: require("./studio-paths.cjs").toString(),
    });
    fs.writeFileSync(
      path.join(out, "cards.json"),
      JSON.stringify(
        await page
          .locator(".card")
          .evaluateAll((els) =>
            els.map((e) => e.getBoundingClientRect().toJSON()),
          ),
      ),
    );
    const stats = [];
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [375, 667],
      [430, 932],
      [768, 1024],
      [1366, 820],
    ]) {
      await page.setViewportSize({ width, height });
      for (let k = 0; k < 28; k++) {
        for (const where of width === 390
          ? ["first", "mid", "last"]
          : ["last"]) {
          const result = await page.evaluate(
            async ({ k, where }) => {
              const w = loadStars(),
                i = 14 + k,
                l = where === "first" ? 0 : where === "mid" ? 1 : sizes[i] - 1;
              w.next ??= {};
              w.next[i] = l;
              w.balance = 3000;
              // Use a fresh ticket for each width, never replay a partial prefix twice.
              delete w.tickets[keyOf(i, l)];
              localStorage.setItem(walletKey, JSON.stringify(w));
              home();
              begin(i, l);
              while (busy) await new Promise((r) => setTimeout(r, 2));
              if (helper?.action && k !== 0 && where !== "first") act(0);
              if (where !== "first" && k !== 0) {
                const path = studioPath(k, l, run.seed);
                for (const v of path.slice(
                  0,
                  where === "last"
                    ? Math.max(1, path.length - 1)
                    : Math.ceil(path.length / 2),
                )) {
                  if (helper?.action) act(0);
                  tap(v);
                }
              }
              if (helper?.key && where !== "first") {
                requestHint();
                while (busy) await new Promise((r) => setTimeout(r, 2));
              }
              const els = [
                ...document.querySelectorAll(
                  "#area button,#actions button:not([hidden]),.hud button,.clue",
                ),
              ];
              const bad = els.filter((el) => {
                const r = el.getBoundingClientRect();
                const target = document.elementFromPoint(
                  r.x + r.width / 2,
                  r.y + r.height / 2,
                );
                // Stacks can occlude each other. Each has a separate, always exposed base control.
                const blocked =
                  !el.closest(".island") && (!target || !el.contains(target));
                return (
                  blocked ||
                  r.left < -0.5 ||
                  r.right > innerWidth + 0.5 ||
                  r.height < 28 ||
                  r.width < 28
                );
              });
              if (ended)
                throw Error("Captured settlement instead of stage " + k);
              const minBottom = Math.ceil(
                $("#actions").getBoundingClientRect().bottom,
              );
              return {
                k,
                l,
                id,
                level,
                bad: bad.map((b) => b.outerHTML.slice(0, 90)),
                minBottom,
                overflow: document.documentElement.scrollWidth - innerWidth,
              };
            },
            { k, where },
          );
          assert.equal(result.id, 14 + k);
          assert.equal(result.l, result.level);
          if (
            result.bad.length ||
            result.overflow > 1 ||
            result.minBottom > height
          )
            stats.push([width, result]);
          if (width === 390 || width === 320)
            await shot(width + "-" + k + "-" + where);
        }
      }
    }
    console.log("layout", stats.length, JSON.stringify(stats.slice(0, 5)));
    fs.writeFileSync(path.join(out, "bounds.json"), JSON.stringify(stats));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => home(0, 0));
    await page.locator(".card").nth(14).tap();
    await idle();
    await page.locator("#actions button").first().tap();
    await page.waitForSelector(".sx-trails");
    await page.locator(".hud button").first().tap();
    await page.waitForTimeout(850);
    assert.equal(await page.locator(".sx-pool").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator(".card").nth(14).tap();
    await idle();
    await page.locator(".sound").tap();
    const muted = await page.evaluate(() => data.silent);
    await page.reload();
    await page.locator(".card").nth(14).tap();
    await idle();
    assert.equal(await page.evaluate(() => data.silent), muted);
    const target = await page
      .locator(".sx-fish")
      .evaluateAll(
        (els) => els.find((x) => x.querySelector(".tile11")).dataset.sx,
      );
    await page.locator("#actions button").first().tap();
    await page.waitForSelector(".sx-fish:enabled", { timeout: 6000 });
    await page.locator('[data-sx="' + target + '"]').tap();
    await page.locator("#actions button").first().tap();
    await page.waitForSelector(".prize");
    await page.evaluate(() => home());
    await page.locator(".card").nth(20).tap();
    await idle();
    const press = async (i) => page.locator('[data-sx="' + i + '"]').tap();
    const commit = () => page.locator("#actions button").first().tap();
    await commit();
    await press(2);
    await press(2);
    await commit();
    await page.waitForSelector("#hint:not(:empty)");
    await shot("error");
    await page.locator(".clue").tap();
    await idle();
    const snapshot = () =>
      page.evaluate(() => [
        stars.balance,
        run.serial,
        run.tips,
        JSON.parse(localStorage.getItem(snap())),
      ]);
    const before = await snapshot();
    await page.reload();
    await page.locator(".card").nth(20).tap();
    await idle();
    assert.deepEqual(await snapshot(), before);
    await page.locator(".clue").tap();
    await idle();
    assert.deepEqual(await snapshot(), before);
    await page.evaluate(() => restartRun());
    await commit();
    await press(0);
    await press(1);
    await commit();
    await page.waitForSelector(".prize");
    await page.evaluate(() => window.getSelection()?.removeAllRanges());
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert(await page.locator("#summary").isHidden());
    await shot("receipt");
    await page.locator(".look-back").tap();
    assert(await page.locator("#summary").isVisible());
    assert.equal(await page.locator(".sx-note").innerText(), "本局看过提示");
    assert(
      await page.evaluate(
        () =>
          $(".sx-result").getBoundingClientRect().bottom <=
          $(".sx-note").getBoundingClientRect().top,
      ),
    );
    await page.locator(".look-back").tap();
    assert(await page.locator("#summary").isHidden());
    assert.equal(await page.evaluate(() => stars.balance), before[0] + 5);
    assert.deepEqual(errors, []);
    assert.equal(stats.length, 0);
    console.log(
      "studio real-speed tracking, incorrect order, retry, paid hint and resume passed",
    );
  } finally {
    await browser.close();
  }
})();
