const worlds = [
  ["银河寻星站", "#0e1851", "#385cef", "#7ddfff"],
  ["幻术图书馆", "#320f54", "#9745ce", "#ffc553"],
  ["青竹棋院", "#073939", "#167569", "#ffdc81"],
  ["珊瑚珍珠湾", "#003c63", "#0f91b9", "#52ffe4"],
  ["云端飞行队", "#60235a", "#dc4768", "#ffe870"],
  ["落日遗迹", "#592021", "#c65823", "#ffcf57"],
  ["草莓小镇", "#721641", "#cc387c", "#ffc5d4"],
  ["萤光魔法林", "#101242", "#4c40b1", "#83eaff"],
  ["秘境调查局", "#063e36", "#188358", "#c9fb66"],
  ["折纸航海家", "#123777", "#167ad4", "#68f2ed"],
  ...voyages.map((v) => v.world),
];
icons.sound = "M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19";
icons.mute = "M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15";
icons.reset = "M3 11A9 9 0 1 1 5 18M3 4V11H10";
icons.help =
  "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 14 11L12 13V14M12 17V17.2";
const reward = new Audio("win.wav");
reward.volume = 0.32;
let ac;
function fx(type = "click") {
  if (data.silent) return;
  if (type == "win") {
    reward.currentTime = 0;
    reward.play().catch(() => {});
    return;
  }
  if (!window.AudioContext) return;
  try {
    ac ??= new AudioContext();
    if(ac.state==="closed")return;
    if (ac.state === "suspended") ac.resume().catch(()=>{});
  }catch{return}
  const t = ac.currentTime;
  function pulse(from, to, len, vol, shape = "sine", delay = 0) {
    let o = ac.createOscillator(),
      g = ac.createGain(),
      s = t + delay;
    o.type = shape;
    o.frequency.setValueAtTime(from, s);
    o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(g).connect(ac.destination);
    o.start(s);
    o.stop(s + len + 0.02);
  }
  function brush(len, freq) {
    let n = Math.ceil(ac.sampleRate * len),
      b = ac.createBuffer(1, n, ac.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < n; i++)
      a[i] = (Math.random() - 0.5) * 0.32 * Math.sin((Math.PI * i) / n);
    let s = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    s.buffer = b;
    f.type = "bandpass";
    f.frequency.value = freq;
    s.connect(f).connect(ac.destination);
    s.start();
  }
  switch (type) {
    case "glass":
      pulse(1520, 2050, 0.18, 0.045);
      pulse(2800, 2950, 0.14, 0.021, "sine", 0.02);
      break;
    case "gear":
      brush(0.055, 1400);
      pulse(240, 105, 0.095, 0.08, "triangle");
      break;
    case "spark":
      pulse(970, 1460, 0.21, 0.045);
      pulse(1920, 2360, 0.16, 0.025, "sine", 0.03);
      break;
    case "ink":
      brush(0.13, 1800);
      pulse(425, 225, 0.075, 0.06, "triangle");
      break;
    case "stone":
      pulse(980, 350, 0.09, 0.13, "triangle");
      pulse(440, 180, 0.07, 0.09);
      brush(0.022, 2600);
      break;
    case "paper":
      brush(0.15, 2800);
      pulse(330, 560, 0.1, 0.055);
      break;
    case "slide":
      brush(0.12, 750);
      pulse(330, 95, 0.11, 0.12, "triangle", 0.08);
      break;
    case "retry":
      pulse(320, 166, 0.18, 0.08);
      break;
    case "launch":
      brush(0.31, 1100);
      pulse(310, 1340, 0.36, 0.085);
      break;
    case "success":
      pulse(630, 1240, 0.19, 0.1);
      pulse(1390, 1570, 0.27, 0.04, "sine", 0.05);
      break;
    case "bubble":
      pulse(386, 1300, 0.125, 0.105);
      break;
    default:
      pulse(480, 320, 0.09, 0.08);
  }
}
function soundToggle() {
  data.silent = !data.silent;
  save();
  if (data.silent) reward.pause();
  else fx("bubble");
  $(".sound").innerHTML = icon(data.silent ? "mute" : "sound");
  $(".sound").setAttribute("aria-pressed", String(!data.silent));
}
function scene(i, l) {
  const [, ink, paint, glow] = worlds[i];
  const action = (name, title, fn) =>
    '<button aria-label="' +
    title +
    '" title="' +
    title +
    '" class="' +
    name +
    '" onclick="' +
    fn +
    '">' +
    icon(name === "sound" && data.silent ? "mute" : name) +
    "</button>";
  main.innerHTML = `<section class="stage" data-game="${i}" data-level="${l}" data-chapter="${Math.floor(l / 10)}" style="--sky:${bg[i]};--ink:${ink};--paint:${paint};--glow:${glow};--strip:url(worlds-${i < 5 ? "a" : "b"}.png);--row:${0.13 + 24.935 * (i % 5)}%">
 <div class="land"></div><div class="dust">${seq(19, (k) => '<i style="left:' + ((k * 47) % 100) + "%;top:" + ((k * 29) % 99) + "%;animation-delay:-" + k * 0.7 + 's"></i>')}</div>
 <div class="hud"><button onclick="home()">${icon("back")}大厅</button>
 <button class="hudCoins" onclick="wallet()">${medal}${stars.balance}</button>${action("help", "玩法说明", "explain()")}${action("sound", "音效开关", "soundToggle()")}${action("reset", "重试本局，不扣分", "resetRun()")}</div>
 <div class="layout"><div class="intro"><small>${types[cat[i]]} · ${focusSkills[i]}</small><h1>${names[i]}</h1><p>${activeRules(i, l)}</p></div>
 <div class="play"><div class="switch"><span class="stageTitle">${soloStage(i, l) ? "第 " + (l + 1) + " 关 · " : ""}${run.version ? courseFor(i, l, run).title : "旧版续局"}</span><button class="clue" onclick="requestHint()">提示</button></div>
 <div class="readout"><span class="status" aria-live="polite"></span><div class="gauge"></div></div>
 <div id="area"></div><div id="actions"></div><div id="hint" role="status"></div></div></div></section>`;
  $(".sound").setAttribute("aria-pressed", String(!data.silent));
  setupToys(i);
}
function explain() {
  modal(
    "<h2>" +
      names[id] +
      "</h2><p>" +
      activeRules(id, level) +
      "</p><p>" +
      [
        "按行扫一遍，顺便记住下一个数的位置。",
        "把 24 拆成 4 × 6 或 3 × 8 试试。",
        "先看双方能否连五。连续进攻时白棋自动应手，红点标出它的落子。",
        id === 3 && courseFor(id, level, run).n === 9
          ? "选中空格后打开「记笔记」，点数字记录可能的答案，再点一次擦除。关闭笔记后填数，同行、同列、同宫的对应笔记会自动清理。"
          : "先看只差一个数的行或列。",
        "先估算范围，就能排除一些选项。",
        "先排好第一行。亮色方块可以滑动。",
        "给伙伴记个地址，比如左上角。",
        "想象把星星连成一幅图。",
        "先看轮廓，再比较细节。",
        "也可以把拼片拖到相同形状的格子里。",
        ...voyages.map((v) => v.help),
      ][id] +
      "</p>" +
      btn("知道了", "dlg.close()", "primary"),
  );
}
function meter(k, n) {
  const el = $(".gauge");
  el.style.setProperty("--progress", (k / n) * 100 + "%");
  el.className = "gauge visible";
  if (id === 4) el.innerHTML = '<span aria-hidden="true"></span>';
}
const noMotion = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function motion(el, frames, time = 260) {
  if (el && !noMotion())
    el.animate(frames, { duration: time, easing: "ease-out" });
}
function burst(el, n = 10, root = $(".stage")) {
  if (!el || noMotion()) return;
  const b = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement("em"),
      a = (i * 6.283) / n,
      r = n > 10 ? 120 + Math.random() * 260 : 35 + Math.random() * 43;
    p.textContent = i % 3 ? "✦" : "●";
    p.style.cssText =
      "position:fixed;pointer-events:none;z-index:10;left:" +
      (b.left + b.width / 2) +
      "px;top:" +
      (b.top + b.height / 2) +
      "px;color:" +
      ["#ffdb52", "#79fcee", "#ff95ae", "white"][i % 4] +
      ";font-size:" +
      (n > 10 ? 23 : 16) +
      "px";
    root.append(p);
    p.animate(
      [
        { transform: "scale(.2)" },
        { opacity: 1, offset: 0.35 },
        {
          opacity: 0,
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            Math.sin(a) * r +
            "px) rotate(90deg)",
        },
      ],
      n > 10 ? 1150 : 500,
    ).onfinish = () => p.remove();
  }
}
function hit(i, kind = "success", effect = "spark") {
  fx(kind);
  const b = document.querySelectorAll(".board button")[i];
  if (effect == "spark") burst(b);
  motion(
    b,
    effect == "flip"
      ? [
          { transform: "perspective(480px) rotateY(90deg)" },
          { transform: "rotateY(0)" },
        ]
      : [{ scale: 1.15 }, { scale: 0.94 }, { scale: 1 }],
  );
}
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest(".hud button,.switch button,.card,dialog button"))
      fx();
  },
  true,
);
// Keep tap placement and allow pointer dragging without redrawing until release.
document.addEventListener("pointerdown", (e) => {
  const tile = e.target.closest("#area .tools button:not(:disabled)");
  if (id != 9 || !tile || ended || !e.isPrimary) return;
  const i = +tile.getAttribute("aria-label").split(" ")[1] - 1;
  let ghost;
  tile.setPointerCapture(e.pointerId);
  tile.onpointermove = (m) => {
    if (!ghost && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6)
      return;
    if (!ghost) {
      ghost = tile.querySelector("svg").cloneNode(true);
      document.body.append(ghost);
    }
    ghost.style.cssText =
      "pointer-events:none;position:fixed;width:75px;height:75px;filter:drop-shadow(0 6px 5px #00164055);left:" +
      (m.clientX - 37) +
      "px;top:" +
      (m.clientY - 37) +
      "px";
  };
  tile.onpointerup = tile.onpointercancel = (u) => {
    tile.onpointermove = null;
    if (!ghost) return;
    ghost.remove();
    if (u.type == "pointercancel" || !tile.isConnected) return;
    const to = Array.from(document.querySelectorAll("#area>svg path")).indexOf(
      document.elementFromPoint(u.clientX, u.clientY),
    );
    act(i);
    if (to >= 0) tap(to);
  };
});
