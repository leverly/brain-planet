const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  url = require("node:url").pathToFileURL(
    process.cwd() + "/产品设计/学习力天天练首页.html",
  ).href;
(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    page.on("pageerror", (e) => {
      throw e;
    });
    const click = (a) =>
      page
        .locator('button[data-do="' + a + '"]')
        .first()
        .click();
    for (let w of [390, 1280, 320, 768, 1024]) {
      await page.setViewportSize({
        width: w,
        height: w === 390 ? 844 : w === 320 ? 640 : 960,
      });
      await page.goto(url);
      for (let g of [1, 3, 0, 2]) {
        await page.selectOption("#grade", { index: g });
        assert(
          await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        );
        assert.equal(await page.locator(".skill").count(), 6);
        assert.equal(await page.locator(".skill .apply").count(), 6);
        assert.doesNotMatch(
          await page.locator("body").innerText(),
          /游戏|工具箱|挑战|积分|关卡/,
        );
        if (w === 390 || w === 1280 || g === 1)
          await page.screenshot({
            path: "/tmp/b2-" + w + "-" + g + ".png",
            fullPage: w > 760,
          });
        if (w === 390) {
          for (let i = 0; i < 6; i++) {
            await click("s" + i);
            await click("reveal" + i);
            if (g === 1 && i === 4)
              await page.screenshot({ path: "/tmp/b2-detail.png" });
            await page.locator("dialog .wide").first().click();
            await page.locator("input").last().check();
            await click("close");
          }
          await click("guide");
          await page.locator('dialog [data-do="practice"]').click();
          for (const [i, k] of [4, 0, 1, 2, 3, 5].entries()) {
            const card = page.locator(".skill").nth(i);
            await card.locator('[data-do="t' + k + '"]').click();
            assert(
              (await page.locator("#heading").innerText()).startsWith(
                await card.locator("b").innerText(),
              ),
            );
            await page.locator("dialog input").first().check();
            await click("close");
          }
        }
        if (g === 1) {
          const doSteps = async (...steps) => {
            for (const step of steps) await click(step);
          };
          const contents = () => page.locator("dialog").innerText();
          const shot = async (name) => {
            if (w === 390)
              await page.screenshot({ path: "/tmp/recall-" + name + ".png" });
          };
          assert.equal(
            await page.locator("#title").innerText(),
            "去海边带什么？",
          );
          assert.equal(await page.locator(".swap").isVisible(), false);
          await doSteps("start", "mMove0", "mMove1", "mHide", "close");
          if (w === 390) {
            // 旧版按题目位置保存。下架的题不可串到当前练习，仍在用的题应能续做。
            const restoreOld = async (index) => {
              await page.evaluate((index) => {
                const key = "learning.recall.v2";
                const record = JSON.parse(sessionStorage.getItem(key));
                delete record.topic;
                sessionStorage.setItem(
                  key,
                  JSON.stringify({ ...record, index }),
                );
              }, index);
              await page.reload();
            };
            await restoreOld(0);
            assert.equal(await page.locator("#start").innerText(), "开始练习");
            assert.equal(
              await page.evaluate(() =>
                sessionStorage.getItem("learning.recall.v2"),
              ),
              null,
            );
            await doSteps("start", "mMove0", "mMove1", "mHide", "close");
            await restoreOld(1);
            assert.equal(await page.locator("#start").innerText(), "继续练习");
          }
          await page.reload();
          await click("start");
          assert.match(await contents(), /轻声说/);
          await doSteps(
            "mCount",
            "mUndo",
            "mReveal",
            "mMiss4",
            "mRetry",
            "mReveal",
            "mRecover0",
            "mNext",
            "mMethod1",
            "mContinue",
            "mLine1",
            "mLine0",
            "mLine3",
          );
          await shot("story");
          await doSteps("mHide", "mHelp", "mReveal", "mAll", "mNext", "mCheck");
          assert.match(await contents(), /还没放/);
          await doSteps("mPack1", "mPack3", "mPack5", "mPack0");
          assert.match(await contents(), /都满了/);
          await click("mCheck");
          assert.match(await contents(), /还要从下层拿出水壶、帽子、地图/);
          await shot("before");
          await doSteps(
            "mPack1",
            "mPack3",
            "mPack5",
            "mPack0",
            "mPack2",
            "mPack4",
            "mCheck",
          );
          assert.match(await contents(), /拿齐了/);
          await shot("after");
          await click("mRead");
          await shot("text");
          await doSteps(
            "mHide",
            "mReveal",
            "mMiss2",
            "mSeq0",
            "mSeq1",
            "mSeq2",
            "mSeq0",
          );
          assert.match(await contents(), /三个词串起来/);
          await doSteps("mNext", "mChoice0");
          assert.match(await contents(), /补想后/);
          assert.match(await contents(), /调整过顺序/);
          assert.equal(
            await page
              .locator("dialog")
              .evaluate((el) => el.scrollWidth <= el.clientWidth),
            true,
          );
          if (w === 390)
            await page
              .locator(".harvest")
              .screenshot({ path: "/tmp/lesson18-card.png" });
          await page.locator("#share").check();
          await doSteps("mDone", "adult");
          assert.match(await contents(), /调整后备齐三件/);
          assert.match(await contents(), /漏了新叶/);
          assert.match(await contents(), /看过提示/);
          await shot("report");
          await doSteps(
            "close",
            "growth",
            "erase",
            "eraseYes",
            "quick",
            "mHide",
            "mReveal",
            "mNext",
            "mWrap",
            "mDone",
            "adult",
          );
          assert.match(await contents(), /暂无孩子/);
          await doSteps("close", "start", "toggleFamily", "close", "adult");
          assert.match(await contents(), /孩子的学习收获/);
          await doSteps(
            "close",
            "start",
            "toggleFamily",
            "close",
            "swap",
            "close",
          );
          assert.equal(
            await page.locator("#start").innerText(),
            "看我的成果卡",
          );
          await doSteps("swap", "switch");
          assert.match(await contents(), /泳镜/);
          await doSteps("close", "growth", "erase", "eraseYes");
          if (w === 390) {
            await doSteps(
              "quick",
              "mHide",
              "mReveal",
              "mAll",
              "mNext",
              "mMethod0",
              "mContinue",
              "mLine0",
              "mLine2",
              "mLine4",
            );
            assert.match(await contents(), /红笔、蓝笔、黑笔/);
            assert.match(await contents(), /三支笔刚好/);
            await shot("group");
            await doSteps("close", "growth", "erase", "eraseYes");
          }
          continue;
        }
        await click("start");
        await click("next");
        await click("close");
        await click("start");
        await click("next");
        await click("next");
        await click("pick");
        await click("next");
        await click("finish");
      }
      await click("swap");
      await click("quick");
      await click("next");
      await click("next");
      await click("finish");
      await click("growth");
      await click("close");
      await click("adult");
      await click("close");
      console.log(w, "ok");
    }
  } finally {
    await browser.close();
  }
})();
