// One actual touch path per new title. No application-side calls to tap(), act() or win().
const { chromium } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage({
        viewport: { width: 375, height: 667 },
        hasTouch: true,
        reducedMotion: "reduce",
      }),
      errors = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      process.env.STUDIO_URL ||
        require("node:url").pathToFileURL(
          path.resolve(__dirname, "../index.html"),
        ).href,
    );
    await page.addScriptTag({
      content: require("./studio-paths.cjs").toString(),
    });
    const go = () => page.locator("#actions button").first().tap();
    for (let k = 0; k < 28; k++) {
      await page
        .locator(".card")
        .nth(14 + k)
        .tap();
      await page.waitForSelector(".sx-scene");
      for (let phase = 0; phase <= (k === 26 ? 1 : 0); phase++) {
        if (await page.locator(".observing").count()) await go();
        const steps = await page.evaluate(
          ([k, phase]) => studioPath(k, 0, run.seed, phase),
          [k, phase],
        );
        for (const v of steps) {
          if (k === 27 && (await page.locator(".observing").count())) await go();
          const control = page.locator(
            k === 13
              ? '[data-base="' + v + '"]'
              : '[data-sx="' + v + '"]:enabled',
          );
          await control.tap();
        }
        if (![1, 2, 4].includes(k)) await go();
      }
      await page.waitForSelector(".prize");
      assert.equal(await page.evaluate(() => currentStage(id)), 1);
      assert.equal(await page.locator("dialog[open],.reward-spark").count(), 0);
      assert(await page.locator(".forward").isVisible());
      await page.locator(".hud button").first().tap();
      console.log(k + " touch ok");
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
