// Unaccelerated gameplay on an isolated browser profile. Optionally record the
// viewport and the game's own mixer, never a microphone or desktop session.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  url = require("node:url");
const out = process.env.CAPTURES || "/tmp/atlas-run",
  record = !!process.env.MOVIE;
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      }),
      errors = [];
    page.setDefaultTimeout(5200);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto(
      process.env.STUDIO_URL ||
        url.pathToFileURL(path.resolve(__dirname, "../index.html")).href,
    );
    const shot = (n) =>
      page.screenshot({ path: path.join(out, n + ".jpg"), quality: 92 });
    const pause = (ms) => page.waitForTimeout(ms);
    const at = (sel) => page.locator(sel);
    const pick = (i) => at('[data-sx="' + i + '"]:enabled');
    const drag = async (a, b, offset = 0) => {
      const start = await a.boundingBox(),
        end = await b.boundingBox();
      const x = start.x + start.width / 2,
        y = start.y + start.height / 2;
      const toX = end.x + end.width * (0.5 + offset),
        toY = end.y + end.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(toX, toY, { steps: record ? 27 : 9 });
      await page.mouse.up();
      await pause(370);
    };
    const state = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem(snap())).moves);
    const enter = async (i) => {
      await at(".card").nth(i).tap();
      await at(".sx-scene").waitFor();
      await pause(530);
    };
    const go = async () => at("#actions button").first().tap();
    const leave = async () => {
      await at(".prize").waitFor();
      await pause(1100);
      assert.equal(await at("dialog[open]").count(), 0);
      await at(".hud button").first().tap();
      await pause(420);
    };
    const lobby = async () => {
      await at(".hud button").first().tap();
      await pause(250);
    };
    await pause(500);
    await shot("lobby");
    let cdp,
      frames = [];
    if (record) {
      cdp = await page.context().newCDPSession(page);
      cdp.on("Page.screencastFrame", (e) => {
        cdp
          .send("Page.screencastFrameAck", { sessionId: e.sessionId })
          .catch(() => {});
        const name = "frame" + frames.length + ".jpg";
        frames.push([name, e.metadata.timestamp]);
        fs.writeFileSync(path.join(out, name), Buffer.from(e.data, "base64"));
      });
      await page.evaluate(async () => {
        ac = new AudioContext();
        await ac.resume();
        const dest = ac.createMediaStreamDestination();
        const mix = ac.createGain();
        mix.connect(dest);
        mix.connect(ac.destination);
        const link = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (node, ...rest) {
          return link.call(this, node === ac.destination ? mix : node, ...rest);
        };
        ac.createMediaElementSource(reward).connect(mix);
        const chunks = [],
          recorder = new MediaRecorder(dest.stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.start();
        window.completeRecording = () =>
          new Promise((resolve) => {
            recorder.onstop = () => {
              const r = new FileReader();
              r.onload = () => resolve(r.result);
              r.readAsDataURL(new Blob(chunks));
            };
            recorder.stop();
          });
      });
      await cdp.send("Page.startScreencast", {
        format: "jpeg",
        quality: 92,
        everyNthFrame: 1,
      });
      await pause(900);
    }
    await at(".depart").tap();
    await at(".gorge").waitFor();
    await pause(1150);
    await shot("bridge-in");
    await drag(pick(0), at(".gorge"), -0.3);
    assert.deepEqual(await state(), [0]);
    await at(".fault").waitFor();
    await shot("bridge-error");
    await pause(780);
    await at("#actions button").nth(1).tap();
    await pause(360);
    await drag(pick(1), at(".gorge"), -0.2);
    await shot("bridge-mid");
    await drag(pick(1), at(".gorge"), 0.2);
    assert.deepEqual(await state(), [1, 1]);
    await pause(530);
    await go();
    await pause(690);
    await shot("truck");
    await at(".prize").waitFor();
    await pause(1250);
    await at(".forward").tap();
    await page.waitForFunction(() => id === 29 && level === 1 && !ended);
    await pause(1100);
    await lobby();
    await enter(20);
    await shot("order");
    await pause(870);
    await go();
    await pause(420);
    await drag(pick(0), at(".sx-slots"), -0.12);
    await drag(pick(1), at(".sx-slots"), 0.12);
    assert.deepEqual(await state(), [0, 1]);
    await shot("dish");
    await pause(640);
    await go();
    await leave();
    await enter(21);
    await pause(2100);
    await shot("trail");
    await go();
    await pause(500);
    for (const i of [0, 1, 2, 6, 10]) {
      const r = await pick(i).boundingBox();
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, {
        steps: i ? 19 : 1,
      });
      if (i === 0) await page.mouse.down();
    }
    await page.mouse.up();
    assert.deepEqual(await state(), [0, 1, 2, 6, 10]);
    await shot("walk");
    await pause(740);
    await go();
    await leave();
    await enter(32);
    await drag(pick(0), pick(4));
    await drag(pick(1), pick(5));
    await drag(pick(2), pick(3));
    assert.deepEqual(await state(), [0, 4, 1, 5, 2, 3]);
    await shot("wire");
    await go();
    await leave();
    if (record) {
      await cdp.send("Page.stopScreencast");
      const audio = await page.evaluate(() => window.completeRecording());
      fs.writeFileSync(
        path.join(out, "mix.webm"),
        Buffer.from(audio.split(",")[1], "base64"),
      );
      fs.writeFileSync(
        path.join(out, "list.txt"),
        frames
          .map(
            ([name, ts], i) =>
              "file '" +
              name +
              "'\nduration " +
              Math.max(0.01, (frames[i + 1]?.[1] ?? ts + 0.5) - ts),
          )
          .join("\n") + "\n",
      );
    }
    await enter(30);
    for (const i of [0, 1, 3, 2]) await pick(i).tap();
    await drag(at(".film .prop").nth(1), at(".film .prop").nth(0));
    assert.deepEqual(await state(), [1, 0, 3, 2]);
    await at("#actions button").nth(2).tap();
    await at(".film .playing").waitFor();
    assert.equal(await at(".projection,dialog[open]").count(),0);
    await at(".film .playing").waitFor({state:"detached"});
    await go();
    await at(".cleared .film").waitFor();
    assert.equal(await at(".cleared .film .prop").count(),4);
    await leave();
    await enter(26);
    await drag(pick(0), at(".side1"));
    await drag(pick(1), at(".side1"));
    assert.deepEqual(await state(), [0, 1]);
    await shot("weigh");
    await go();
    await leave();
    await enter(27);
    await at('[data-base="0"]').tap();
    await at('[data-base="3"]').tap();
    await at('[data-base="3"]').tap();
    await shot("tower");
    await go();
    await leave();
    await enter(37);
    await pick(1).tap();
    assert.deepEqual(await state(), []);
    await pick(0).tap();
    await pick(2).tap();
    assert.deepEqual(await state(), [0]);
    await shot("limit");
    await lobby();
    await enter(36);
    await pick(0).tap();
    await pick(1).tap();
    await pick(2).tap();
    const tasks = at(".sx-timeline > [data-place]");
    assert.equal(await tasks.count(), 3);
    await drag(tasks.nth(1), tasks.nth(0));
    assert.deepEqual(await state(), [1, 0, 2]);
    await go();
    await leave();
    await enter(29);
    await drag(pick(0), at(".intro"));
    assert.deepEqual(await state(), []);
    await lobby();
    assert.deepEqual(errors, []);
    console.log(
      "Passed real-time click, drag, cancellation, order, trace, lacing, reordering, blocks, scale and bus limits.",
    );
  } finally {
    await browser.close();
  }
})();
