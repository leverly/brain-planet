// Exercise the public controls in an isolated profile, including a paid resume.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ hasTouch: true, reducedMotion: "reduce" });
    const errors = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    await page.goto(
      process.env.STUDIO_URL || pathToFileURL(path.resolve(__dirname, "../index.html")).href,
    );
    const find = (s) => page.locator(s);
    const tap = (name) => page.getByRole("button", { name, exact: true }).tap();
    const cards = find(".card");
    assert.equal(await cards.count(), 42);
    for (const width of [1366, 1024, 768, 631, 630, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      const issues = await page.evaluate(() => {
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth) problems.push("page scroll");
        for (const img of document.images) if (!img.naturalWidth) problems.push(img.src);
        for (const button of document.querySelectorAll(
          ".expedition button, .chips button, .card",
        )) {
          if (button.scrollWidth > button.clientWidth + 1) problems.push(button.textContent.trim());
        }
        for (const card of document.querySelectorAll(".card")) {
          const box = card.querySelector("use").getBBox();
          if (!box.width || !box.height) problems.push(card.querySelector("strong").textContent);
        }
        return problems;
      });
      assert.deepEqual(issues, [], width + " px");
    }
    await tap("逻辑策略");
    assert((await cards.count()) > 0 && (await cards.count()) < 42);
    await find("select").selectOption("3");
    const items = await find(".card strong").allTextContents();
    assert(items.includes(await find(".brief h1").innerText()));
    for (const text of await find(".card footer").allTextContents()) {
      assert.match(text, /–1[3-5] 岁/);
    }
    await tap("随机推荐");
    assert(items.includes(await find("dialog h2").innerText()));
    await tap("返回");
    await find("select").selectOption("0");
    await tap("全部");
    await tap("收藏舒尔特方格");
    await tap("我的收藏");
    assert.equal(await cards.count(), 1);
    await page.reload();
    await tap("我的收藏");
    assert.equal(await find(".card strong").innerText(), "舒尔特方格");
    await tap("练习大厅");
    assert.equal(await find("#balance").innerText(), "50");
    const title = await find(".brief h1").innerText();
    await find(".depart").tap();
    await find(".hud").waitFor();
    await page.reload();
    assert.equal(await find(".brief h1").innerText(), title);
    assert.equal(await find("#balance").innerText(), "47");
    await tap("继续这一关");
    await find(".hud button").first().tap();
    assert.equal(await find("#balance").innerText(), "47");
    await tap("成长记录");
    assert.equal(await find(".awards").count(), 1);
    assert.equal(await find("dialog[open]").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Lobby artwork, layout, filters, favorites and resume passed");
  } finally {
    await browser.close();
  }
})();
