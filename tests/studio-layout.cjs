// Replay each prefix in a disposable profile to check artwork and geometry.
// studio-browser and atlas-touch separately cover timing and real input.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const faults = [];
  try {
    const page = await browser.newPage({ reducedMotion: "reduce", hasTouch: true });
    page.on("pageerror", (error) => faults.push(error.message));
    page.on("requestfailed", (req) => {
      if (req.failure().errorText !== "net::ERR_ABORTED") faults.push(req.url());
    });
    await page.goto(
      process.env.STUDIO_URL ||
        pathToFileURL(path.resolve(__dirname, "../index.html")).href,
    );
    const sheets = fs
      .readdirSync(path.resolve(__dirname, "../assets/studio"))
      .filter((name) => name.endsWith(".webp"));
    await page.evaluate(async (files) => {
      for (const name of files) {
        const img = new Image();
        img.src = "assets/studio/" + name;
        await img.decode();
      }
    }, sheets);
    await page.addScriptTag({ content: require("./studio-paths.cjs").toString() });
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [360, 740],
      [414, 736],
      [390, 844],
      [430, 810],
      [768, 1024],
      [1024, 768],
      [1366, 820],
    ]) {
      await page.setViewportSize({ width, height });
      const report = await page.evaluate(async () => {
        data.silent = true;
        // Timers are not under test here. The fish traces and scoring still
        // come from the application. Keep their scheduled callbacks in order.
        const realLater = later;
        later = (f) => realLater(f, 0);
        const idle = async (test = () => !busy) => {
          const limit = performance.now() + 3000;
          while (!test()) {
            if (performance.now() > limit) throw Error("stalled " + id + " " + level);
            await new Promise((r) => setTimeout(r, 3));
          }
        };
        const misses = new Map(),
          scenes = new Set();
        let states = 0;
        const check = (step) => {
          states++;
          const miss = (reason, n) => {
            const key = id + "/" + level + " " + reason;
            if ((misses.get(key)?.n ?? -1) < n) misses.set(key, { key, step, n });
          };
          for (const b of document.querySelectorAll(
            ".hud button,.switch button,#area button,#actions button,.finish-strip button",
          )) {
            if (!b.getClientRects().length) continue;
            const r = b.getBoundingClientRect();
            if (r.top < -0.5) miss("top", Math.ceil(-r.top));
            if (r.bottom > innerHeight + 0.5)
              miss("bottom", Math.ceil(r.bottom - innerHeight));
            if (r.left < -0.5 || r.right > innerWidth + 0.5)
              miss("side", Math.ceil(Math.max(-r.left, r.right - innerWidth)));
            // A selected control has a badge extending 3px beyond its corner.
            const badge = b.matches('[aria-pressed="true"]') ? 3 : 0;
            if (
              b.scrollWidth > b.clientWidth + badge + 1 &&
              !b.closest(".island,.sx-pool,.brook")
            )
              miss("label " + b.innerText.slice(0, 6), b.scrollWidth - b.clientWidth);
          }
          if (dlg.open) miss("dialog", 1);
        };
        for (let k = 0; k < 28; k++) {
          const i = k + 14;
          for (let l = 0; l < sizes[i]; l++) {
            const w = loadStars();
            w.next ??= {};
            w.next[i] = l;
            w.balance = 5000;
            delete w.tickets[keyOf(i, l)];
            localStorage.setItem(walletKey, JSON.stringify(w));
            home();
            begin(i, l);
            await idle();
            if (id !== i || level !== l) throw Error("entry " + i + " " + l);
            if (!l) {
              const style = getComputedStyle($(".stage.studio .land"));
              if (style.backgroundImage === "none") throw Error("no scene " + i);
              scenes.add(style.backgroundImage + style.backgroundPositionY);
            }
            for (let phase = 0; phase <= (k === 26 ? 1 : 0); phase++) {
              check("open");
              const path = studioPath(k, l, run.seed, phase);
              for (let j = 0; j < path.length; j++) {
                if ($(".observing")) {
                  act(0);
                  if (k === 0) await idle(() => !$(".observing"));
                  check("shown");
                }
                tap(path[j]);
                check(j);
              }
              if (![1, 2, 4].includes(k)) act(0);
            }
            await idle(() => !!$(".finish-strip") && !busy);
            check("cleared");
          }
        }
        later = realLater;
        return { states, scenes: scenes.size, misses: [...misses.values()] };
      });
      assert.equal(report.scenes, 28, "each activity should have its own landscape");
      console.log(width, report.states, "states", JSON.stringify(report.misses));
      faults.push(...report.misses);
    }
    assert.equal(faults.length, 0, JSON.stringify(faults.slice(0, 2)));
  } finally {
    await browser.close();
  }
})();
