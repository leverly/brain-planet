// Exercise actual touch and drag targets over the artwork in an isolated profile.
const { chromium } = require("playwright"),
  { resolve } = require("node:path"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(resolve(__dirname, "../index.html")).href);
    await page.evaluate(async () => {
      for (const file of [
        "relics",
        "inlays",
        "keepsakes",
        "talismans",
        "storybook",
        "storylands",
        "bamboo",
        "reef",
        "worlds-a",
        "worlds-b",
      ]) {
        const asset = new Image();
        asset.src = file + ".png";
        await asset.decode();
        if (!asset.naturalWidth) throw Error(file);
      }
      data.silent = true;
    });
    for (const l of [0, 59]) {
      await page.evaluate((l) => {
        const w = loadStars();
        w.next = { 3: l };
        localStorage.setItem(walletKey, JSON.stringify(w));
        home();
      }, l);
      await page.locator(".card").nth(3).tap();
      await page.waitForSelector(".board");
      const side = l ? 6 : 4;
      assert.equal(await page.locator(".board button").count(), side ** 2);
      await page.locator(".board button:enabled:not(.on)").first().tap();
      await page.tap(".clue");
      await page.waitForSelector(".board .marked");
      for (const [width, height] of [
        [320, 568],
        [375, 667],
        [390, 844],
        [430, 932],
        [768, 1024],
        [1366, 820],
      ]) {
        await page.setViewportSize({ width, height });
        const checks = await page.evaluate(() => {
          const hint = $("#hint").getBoundingClientRect();
          const controls = [
            ...document.querySelectorAll(
              ".board button:enabled,#actions button",
            ),
          ];
          const top = (i) => $(".board").children[i].getBoundingClientRect();
          const half = Number($(".board").dataset.cols) / 2;
          return [
            controls.every((b) => {
              const r = b.getBoundingClientRect();
              return (
                r.bottom <= innerHeight + 1 &&
                (r.bottom <= hint.top ||
                  r.top >= hint.bottom ||
                  r.left >= hint.right ||
                  r.right <= hint.left) &&
                document
                  .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
                  ?.closest("button") === b
              );
            }),
            top(half).x - top(half - 1).right > top(1).x - top(0).right + 2,
            getComputedStyle($(".board")).backgroundImage.includes(
              "relics.png",
            ),
            getComputedStyle($(".board .fixed")).backgroundImage.includes(
              "inlays.png",
            ),
          ];
        });
        assert.deepEqual(
          checks,
          [true, true, true, true],
          width + "x" + height + " level " + l + " " + JSON.stringify(checks),
        );
      }
      const digit = await page.evaluate(() =>
        Number(helper.text.match(/(?:只剩|填) (\d+)/)[1]),
      );
      await page
        .locator("#actions button")
        .nth(digit - 1)
        .tap();
      assert.equal(await page.locator(".board .ok").innerText(), String(digit));
      assert.equal(await page.locator(".pearlDrop").count(), 0);
      await page.tap(".hud button");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".card").nth(9).tap();
    await page.waitForSelector(".tools");
    await page.tap(".clue");
    await page.waitForSelector("#area>svg path.marked");
    const [src, dest] = await page.evaluate(() => {
      const rect = $("#area .tools .marked").getBoundingClientRect();
      const node = $("#area>svg path.marked"),
        bounds = node.getBoundingClientRect();
      for (let y = bounds.top + 4; y < bounds.bottom; y += 5)
        for (let x = bounds.left + 4; x < bounds.right; x += 5)
          if (document.elementFromPoint(x, y) === node)
            return [
              [rect.x + rect.width / 2, rect.y + rect.height / 2],
              [x, y],
            ];
      throw Error("No visible drop site");
    });
    await page.mouse.move(...src);
    await page.mouse.down();
    await page.mouse.move(...dest, { steps: 12 });
    await page.mouse.up();
    await page.waitForFunction(() =>
      $(".status").textContent.includes("5 / 7"),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Decoded all scene assets, checked touch targets and hint separation at six sizes, dragged tangram into place.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
