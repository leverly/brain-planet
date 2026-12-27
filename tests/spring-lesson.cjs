const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 320, 1280, 768, 1024]) {
      const page = await browser.newPage({
        viewport: {
          width,
          height: width === 320 ? 568 : width === 390 ? 844 : 800,
        },
        reducedMotion: width === 390 ? "no-preference" : "reduce",
      });
      page.setDefaultTimeout(3000);
      page.on("pageerror", (e) => {
        throw e;
      });
      await page.goto(
        process.env.LESSON_URL ||
          require("node:url").pathToFileURL(
            process.cwd() + "/产品设计/学习力天天练首页.html",
          ).href,
      );
      const click = (a) =>
        page
          .locator('[data-do="' + a + '"]')
          .first()
          .click();
      const shot = async (tag) => {
        await page.waitForTimeout(width === 390 ? 600 : 40);
        await page.screenshot({ path: "/tmp/camp" + width + tag + ".png" });
        const dim = await page
          .locator("#panel")
          .evaluate((e) => [
            e.scrollWidth - e.clientWidth,
            e.scrollHeight - e.clientHeight,
          ]);
        if (dim.some((x) => x > 1)) console.log(width, tag, dim);
      };
      const drag = async (a, b) => {
        const A = await page.locator(a).first().boundingBox(),
          B = await page.locator(b).first().boundingBox();
        await page.mouse.move(A.x + A.width / 2, A.y + A.height / 2);
        await page.mouse.down();
        await page.mouse.move(B.x + B.width / 2, B.y + B.height / 2, {
          steps: 10,
        });
        await page.mouse.up();
      };
      const state = () =>
        page.evaluate(
          () =>
            JSON.parse(sessionStorage.getItem("learning.recall.v2")).lesson
              .camp,
        );
      await click("start");
      await shot("open");
      await drag('[data-prop="0"]', '[data-prop="1"]');
      await click("campWind");
      await page.locator(".tray").waitFor();
      await shot("wind");
      const removed = (await state()).removed;
      await click("campItem6");
      await click("campHint");
      await click("campExit");
      await page.reload();
      await click("start");
      assert.deepEqual((await state()).removed, removed);
      await drag('[data-prop="' + removed[0] + '"]', ".hole");
      assert.equal((await state()).returned.length, 1);
      await click("campItem" + removed[1]);
      await click("campArrange");
      await click("campCover");
      const { layout, map } = await state();
      const ids = map.hidden;
      await click("campItem" + ids[0]);
      await click("campSpot" + layout.indexOf(ids[1]));
      await click("campMapHint");
      await shot("memory");
      for (const id of ids)
        await drag(
          '.tray [data-prop="' + id + '"]',
          '[data-drop="' + layout.indexOf(id) + '"]',
        );
      assert.equal((await state()).map.placed.length, 3);
      await click("campNext");
      await shot("pack");
      await drag('[data-prop="1"]', ".pack");
      assert.deepEqual((await state()).pack, [1]);
      await click("campItem0");
      await click("campItem2");
      await click("campCheck");
      await drag('[data-prop="4"]', '.pack [data-prop="1"]');
      await click("campNext");
      await click("campItem11");
      await drag('[data-prop="9"]', ".sprouts");
      await click("campItem10");
      await click("campItem11");
      await shot("plant");
      await click("campNext");
      await shot("sort");
      for (const n of [3, 1, 2, 3]) await click("campPhoto" + n);
      await click("campNext");
      await shot("card");
      await page.check("#campShare");
      await click("mDone");
      await click("adult");
      assert.match(await page.locator("dialog").innerText(), /调整后 3 件/);
      await click("close");
      await click("growth");
      await click("erase");
      await click("eraseYes");
      await click("quick");
      await click("campWind");
      await page.locator(".tray").waitFor();
      for (const id of (await state()).removed) await click("campItem" + id);
      await click("campNext");
      await click("mDone");
      await click("adult");
      assert.match(await page.locator("dialog").innerText(), /暂无孩子/);
      const fresh=await browser.newPage();
      await fresh.goto(page.url()+"#spring");
      await fresh.locator(".rug").waitFor({timeout:3000});
      await fresh.close();
      console.log(width, "ok");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
