// Each projection has its own working surface. Persist only the logical input sequence.
const Workshop = (() => {
  // Four equal-height panoramas in each sheet. Position inside each strip
  // with a small bleed so neighbouring scenes never show at fractional zoom.
  const sheets = [
    "lagoon",
    "orchard",
    "summit",
    "citadel",
    "library",
    "station",
    "workbench",
  ];
  const horizons = [
    "#044667",
    "#1a3260",
    "#5b305e",
    "#234833",
    "#154560",
    "#743848",
    "#15505d",
    "#063447",
    "#563221",
    "#293e66",
    "#15274c",
    "#2b2036",
    "#435322",
    "#21447d",
    "#65304b",
    "#243d4c",
    "#522522",
    "#252244",
    "#265147",
    "#173d67",
    "#5c2738",
    "#292250",
    "#6f412c",
    "#173d58",
    "#044b61",
    "#243549",
    "#352062",
    "#1e3254",
  ];
  function setScene(stage, k) {
    stage.style.setProperty("--panorama", `url(assets/studio/${sheets[k >> 2]}.webp)`);
    stage.style.setProperty("--band", (100 * (0.0125 + (k % 4) * 1.025)) / 3.1 + "%");
    stage.style.setProperty("--focus", [23, 24, 22, 23][k % 4] + "%");
    stage.style.setProperty("--horizon", horizons[k]);
  }
  const goods = Array.from("🍓🥛🍪🧊🍋🥝🍰🍇🍐🍒🐠👑🚙🚌🦋🔑");
  const pals = Array.from("🐻🐰🦊🐱🦉🐸🐳🐼🦆🌳🏠🐌🐎🌻🌲🍄");
  const gear = Array.from("🍏🎩🎒🧣🛏🛁🛋☂🔦⛵🌉🕯🗼🎡🏖🎻");
  const words =
    "草莓 牛奶 饼干 冰块 柠檬 猕猴桃 蛋糕 葡萄 梨 樱桃 金鱼 王冠 货车 巴士 蝴蝶 钥匙 小熊 兔子 狐狸 猫 猫头鹰 青蛙 鲸鱼 熊猫 鸭子 大树 小屋 蜗牛 马 向日葵 松树 蘑菇 苹果 帽子 背包 围巾 床 浴缸 沙发 雨伞 电筒 小船 木桥 蜡烛 灯塔 乐园 沙滩 小提琴".split(
      " ",
    );
  const inventory = goods.concat(pals, gear);
  const tile = (file, i, label = "") =>
    `<span class="prop ${file} tile${i}" role="img" aria-label="${label}" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></span>`;
  const artFor = (ch) => {
    const star = ["☀", "🌙", "⭐", "🌍"].indexOf(ch);
    if (star >= 0)
      return tile("instrument", 4 + star, ["太阳", "月亮", "星星", "地球"][star]);
    const j = inventory.indexOf(ch);
    return j < 0 ? ch : tile(["goods", "pals", "gear"][j >> 4], j % 16, words[j]);
  };
  const paint = (str) => Array.from(str.replaceAll("️", "")).map(artFor).join("");
  const key = (v, content, pressed = false) =>
    `<button class="sx-key" data-sx="${v}" aria-pressed="${pressed}">${content}</button>`;
  const board = (name, content) => `<div class="${name}">${content}</div>`;
  const ghost = (v, cls) => `<span class="${cls}">${v}</span>`;
  const sum = (ar) => ar.reduce((a, b) => a + b, 0);
  const steps = (m, total, k) =>
    board(
      "trail-marks",
      seq(total, (i) => {
        const glyphs =
          k === 2
            ? ["红", "蓝", "绿", "紫"]
            : k === 4
              ? ["左", "右"]
              : ["↑", "→", "↓", "←"];
        return i < m.length
          ? `<i class="lit" data-mark="${m[i]}">${glyphs[m[i]]}</i>`
          : `<i aria-hidden="true"></i>`;
      }),
    );
  function aquarium(html) {
    return html
      .replace(
        /👑|🐠|✓/gu,
        (ch) =>
          artFor("🐠") +
          (ch === "👑" ? artFor("👑") : ch === "✓" ? ghost("✓", "caught") : ""),
      )
      .replace(
        'class="sx-pool">',
        'class="sx-pool">' +
          seq(
            13,
            (i) =>
              `<i class="air" style="left:${(17 * i + 5) % 98}%;bottom:${(i * 29) % 83}%;animation-delay:-${i / 2}s"></i>`,
          ),
      );
  }
  function crossing(d, m) {
    const { piers, end, cost, money, prices2 } = d,
      pos = (x) => 10 + (80 * x) / end;
    let span = 0;
    const planks = m
      .map((v, i) => {
        const left = pos(span);
        span += v + 1;
        const ok = piers.includes(span) || span === end;
        return `<div class="deck timber ${ok ? "" : "fault"}" style="left:${left}%;width:${pos(span) - left}%" data-place="${i}">${ok ? "" : "<i>!</i>"}</div>`;
      })
      .join("");
    const posts = [0, ...piers, end]
      .map((x) => `<div class="pier" style="left:${pos(x)}%"><i>${x}</i></div>`)
      .join("");
    const rails = seq(end + 1, (i) => `<i style="left:${pos(i)}%">${i}</i>`);
    return (
      board(
        "gorge",
        posts +
          planks +
          `<div class="truck">${artFor("🚙")}</div><div class="ruler">${rails}</div><div class="edge" style="left:${pos(span)}%"></div>`,
      ) +
      board(
        "lumber",
        prices2
          .map((price, i) =>
            key(
              i,
              `<i class="timber" style="width:${(i + 1) * 30}%"></i>${i + 1}米 <small>${price}元</small>`,
            ),
          )
          .join(""),
      ) +
      `<div class="budget"><span>已铺 ${span} / ${end} 米</span><span>余 ${cost - money} 元</span></div>`
    );
  }
  function recipe(l) {
    const order = ["🍓🥛", "🍪🍪🥛", "🍋🥛🍓", "🍓🍓🍪", "🍓🥛🍋🍪"][l];
    return `<div class="diner">${plate(20)}<div class="slip"><b>海盐甜品铺　·　${String(l + 1).padStart(2, "0")}</b>
 <div class="order">${l === 4 ? paint("🐻　🍓🥛<br>🐰　🍋🍪") : paint(order)}</div>
 ${["一份草莓，一瓶牛奶", "两块饼干，一瓶牛奶", "请不要加冰", "等等，两份草莓都换成猕猴桃", "两位客人，分开装盘"][l]}</div></div>`;
  }
  function trail(d, m, visible) {
    const route = visible ? m : d.path;
    const point = (x) => [12.5 + 25 * (x % 4), 12.5 + 25 * Math.floor(x / 4)];
    const line = route.map((x) => point(x).join(",")).join(" ");
    return (
      board(
        "brook",
        `<svg viewBox="0 0 100 100"><polyline points="${line}" pathLength="1" class="${visible ? "" : "follow"}" fill="none" stroke="#ffe385" stroke-width="1.4" stroke-linejoin="round"/></svg>` +
          seq(16, (i) =>
            key(
              i,
              `<span>${i + 1}</span>${route.at(-1) === i ? '<i class="firefly"></i>' : ""}`,
              route.includes(i),
            ),
          ),
      ) +
      board("stepList", route.map((x) => x + 1).join("　›　") || "从记住的第一块石头出发")
    );
  }
  function weightFace(x) {
    return `<i class="mass">${x}</i>`;
  }
  function scales(d, m, l) {
    const { values, clue, weight } = d,
      total = sum(m.map((x) => values[x])),
      a = Math.max(-1, Math.min(1, (total - weight) / 3));
    const pan = (side, thing) =>
      `<div class="pan side${side}" style="--offset:${side * a * 12}%">${thing}</div>`;
    return (
      board("equation", paint(clue)) +
      board(
        "balances",
        `<div class="post"></div><div class="arm" style="rotate:${a * 10}deg"></div>${pan(-1, paint(["🍏", "🍐🍏", "🍏", "🍐"][l]))}${pan(1, m.map((i) => weightFace(values[i])).join(""))}`,
      ) +
      board("weights", values.map((x, i) => key(i, weightFace(x))).join(""))
    );
  }
  function blocks(d) {
    const { h, front, side } = d;
    const colors = [
      ["#78caba", "#27877d", "#135663"],
      ["#ffd479", "#ce8239", "#994b25"],
      ["#ff9f73", "#c35639", "#933826"],
      ["#90c2d3", "#5487a7", "#2a546e"],
    ];
    const view = (name, live, target) =>
      `<span>${name} ${live.map((v, i) => `<b class="${v === target[i] ? "fits" : ""}">${v}/${target[i]}</b>`).join(" ")}</span>`;
    const profile = board(
      "profile",
      view("前视", [Math.max(h[0], h[2]), Math.max(h[1], h[3])], front) +
        (side ? view("侧视", [Math.max(h[0], h[1]), Math.max(h[2], h[3])], side) : ""),
    );
    return (
      board(
        "island",
        h
          .map((v, i) => {
            const [a, b, c] = colors[i];
            const tower = seq(
              v + 1,
              (z) =>
                `<svg viewBox="0 0 100 78" style="bottom:${z * 36}%" stroke="#613d2388" stroke-width="1" aria-hidden="true"><path fill="${z ? b : "#b59062"}" d="M0 25L50 50V78L0 53Z"/><path fill="${z ? c : "#886342"}" d="M50 50L100 25V53L50 78Z"/><path fill="${z ? a : "#fae0ac"}" d="M0 25L50 0L100 25L50 50Z"/><path d="M3 25L50 48L97 25" fill="none" stroke="#fff9cb" stroke-width="1.6"/>${z === v ? `<text x="50" y="31" text-anchor="middle" font-size="19" font-weight="bold" fill="#203d3b">${i + 1}</text>` : ""}</svg>`,
            );
            return `<button aria-label="${i + 1} 号，${v} 层" data-sx="${i}" style="left:${50 + ((i % 2) - (i >> 1)) * 18}%;bottom:${43 - ((i % 2) + (i >> 1)) * 16}%">${tower}</button>`;
          })
          .join("") + `<small>正面 ↑</small>`,
      ) +
      profile +
      board(
        "floorStats",
        h
          .map((n, i) => `<button data-base="${i}">${i + 1}号 · ${n} 层</button>`)
          .join(""),
      )
    );
  }
  function bus(d, m, l) {
    const { stops, xs, at, cap, load } = d;
    const route = m.map((i) => stops[i]).join(" → ");
    return (
      board(
        "transit",
        `<div class="busline"><div class="bus" style="left:${10 + 20 * at}%">${artFor("🚌")}</div>${seq(5, (i) => `<i>${i}</i>`)}</div>` +
          board(
            "busstops",
            xs
              .map(
                (x, i) =>
                  `<button data-sx="${i}" aria-pressed="${m.includes(i)}" style="grid-column:${x + 1};grid-row:1">${artFor(i < 2 ? "🐱" : "🐰")}${stops[i]}</button>`,
              )
              .join(""),
          ),
      ) +
      board("itinerary", route || "点站台接送乘客") +
      board(
        "fare",
        `车上 ${load} / ${cap} 位　·　每格 1 公里${l === 3 ? "，1 到 3 另绕 4 公里" : ""}`,
      )
    );
  }

  function islands(scene, m) {
    const points = [
      [19, 21],
      [78, 24],
      [49, 52],
      [18, 78],
      [81, 79],
    ];
    const stops = m.map((i) => points[i].join(",")).join(" ");
    const trace = `<svg class="seaRoute" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="0,52 ${stops}" stroke="#ffe799" fill="none" stroke-width="1.2" stroke-dasharray="1 1.2"/></svg>`;
    return board(
      "chartSea",
      trace +
        points
          .map(
            ([x, y], i) =>
              `<button style="left:${x}%;top:${y}%" data-sx="${i}" aria-pressed="${m.includes(i)}">${paint(scene.sights[i])}<small>${scene.price[i]}元 · ${scene.hours[i]}时</small></button>`,
          )
          .join(""),
    );
  }
  function pictureBook(m, l, html) {
    const hero = m.length ? artFor(["🐱", "🐼", "🦆"][m[0]]) : "";
    const props = m
      .slice(l ? 3 : 2)
      .map((i) => artFor(["☂", "🔦", "⛵", "🏠", "🕯", "🌉"][i]))
      .join("");
    const sentence = html
      .split("</div>")[0]
      .split(">")[1]
      .replace(/[^一-龥，。]/gu, "");
    return (
      `<div class="storybook spread${m[1] ?? 3}"><div>${hero}${props}</div><span>${sentence}</span></div>` +
      paint(html.slice(html.indexOf("</div>") + 6).replace(/[🌧🌑🌊🌆]/gu, ""))
    );
  }
  function render(p, s, q, visible) {
    const { k, l } = p,
      m = s.moves,
      t = m.length,
      d = q.scene;
    const html = visible ? q.body : q.preview;
    switch (k) {
      case 0:
        return aquarium(html);
      case 1:
        return (
          board(
            "dial",
            html.split('<div class="sx-chips')[0] +
              seq(4, (i) => key(i, ["↑", "→", "↓", "←"][i])),
          ) + steps(m, q.limit, k)
        );
      case 2:
        return (
          html.split('<div class="sx-chips')[0] +
          board(
            "jars",
            ["红", "蓝", "绿", "紫"]
              .map((x, i) => key(i, tile("instrument", i, x + "墨水") + x))
              .join(""),
          ) +
          steps(m, q.limit, k)
        );
      case 3:
        return paint(
          html
            .replaceAll("🪴", "🐸")
            .replaceAll("🪿", "🦆")
            .replaceAll("🍎", "🍏")
            .replaceAll("🐕", "🐻")
            .replaceAll("🚲", "🦋")
            .replaceAll("🐇", "🐰")
            .replaceAll("🐈", "🐱"),
        );
      case 4:
        return (
          board("wharf", paint(html.split('<div class="sx-chips')[0])) +
          board("docks", key(0, "← 左仓") + key(1, "右仓 →")) +
          steps(m, q.limit, k)
        );
      case 6:
        if (!visible) return recipe(l);
        break;
      case 7:
        return trail(d, m, visible);
      case 12:
        return scales(d, m, l);
      case 13:
        return html + blocks(d);
      case 15:
        return crossing(d, m);
      case 16:
        return (
          board(
            "film",
            seq(4, (i) =>
              t > i
                ? tile("filmArt", l * 4 + m[i], d.frames[m[i]])
                : ghost(i + 1, "blank"),
            ),
          ) +
          board(
            "reels",
            d.order
              .map((i) =>
                key(
                  i,
                  tile("filmArt", l * 4 + i, d.frames[i]) + d.frames[i].split(" ")[1],
                  m.includes(i),
                ),
              )
              .join(""),
          )
        );
      case 20:
        return paint(html).replace(
          'class="sx-box radio">',
          'class="sx-box radio">' + tile("instrument", 11, "话筒"),
        );
      case 21:
        return pictureBook(m, l, html);
      case 22:
        return paint(
          html
            .replaceAll("📚", tile("instrument", 15, "书"))
            .replaceAll("🥪", "🍪")
            .replaceAll("📦", "🎒"),
        );
      case 23:
        return bus(d, m, l);
      case 24:
        return html + islands(d, m);
      case 27:
        return '<div class="pageArt">' + plate(m[0] === 1 ? 13 : 7) + "</div>" + html;
    }
    return paint(html);
  }
  return { render, paint, artFor, tile, steps, setScene };
})();

// Gesture recognition is scoped to a single live board. Pointer cancel never submits a drop.
function workshopInput(area, k, play, commit, ready, edit) {
  let drag = null,
    blockUntil = 0;
  const hit = (x, y) => document.elementFromPoint(x, y);
  const tile = (el) => el?.closest("[data-sx]");
  const value = (b) => Number(b.dataset.sx);
  const clear = () => {
    drag?.ghost?.remove();
    drag?.wire?.remove();
    drag = null;
    area.querySelectorAll(".over").forEach((n) => n.classList.remove("over"));
  };
  area.addEventListener(
    "click",
    (ev) => {
      if (ev.detail && performance.now() < blockUntil) {
        ev.stopPropagation();
        ev.preventDefault();
      }
    },
    true,
  );
  area.onpointerdown = (e) => {
    if (!ready() || !e.isPrimary || e.button !== 0) return;
    const b = tile(e.target),
      slot = e.target.closest("[data-place]");
    if (slot && [6, 16, 22].includes(k)) {
      clear();
      drag = {
        x: e.clientX,
        y: e.clientY,
        source: slot,
        slot: Number(slot.dataset.place),
        started: false,
        pointer: e.pointerId,
      };
      area.setPointerCapture(e.pointerId);
      return;
    }
    if (
      !b &&
      !(
        (k === 4 && e.target.closest(".parcel")) ||
        (k === 1 && e.target.closest(".dial"))
      )
    )
      return;
    if (![1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 18, 20, 22, 26].includes(k)) return;
    clear();
    const source = k === 4 ? area.querySelector(".parcel") : b;
    drag = {
      x: e.clientX,
      y: e.clientY,
      source,
      prev: b,
      started: false,
      pointer: e.pointerId,
    };
    if (k === 7 || k === 18 || k === 1 || k === 4 || b)
      area.setPointerCapture(e.pointerId);
  };
  area.onpointermove = (e) => {
    if (!drag || drag.pointer !== e.pointerId || !ready()) return;
    const { x, y, source } = drag,
      dx = e.clientX - x,
      dy = e.clientY - y;
    if (!drag.started) {
      if (Math.hypot(dx, dy) < 8) return;
      drag.started = true;
      if (k === 7) play(value(source));
      else if (k === 18) {
        drag.wire = document.createElement("i");
        drag.wire.className = "pencil-line";
        drag.wire.style.cssText = `left:${x}px;top:${y}px`;
        area.append(drag.wire);
      } else if (k !== 1) {
        drag.ghost = document.createElement("div");
        drag.ghost.className = "carrying";
        drag.ghost.innerHTML = source.matches(".prop")
          ? source.outerHTML
          : source.innerHTML;
        area.append(drag.ghost);
      }
    }
    const hover = hit(e.clientX, e.clientY);
    if (k === 7) {
      const next = tile(hover);
      if (next && area.contains(next) && value(next) !== value(drag.prev)) {
        drag.prev = next;
        play(value(next));
      }
    } else if (k === 18) {
      drag.wire.style.width = Math.hypot(dx, dy) + "px";
      drag.wire.style.rotate = Math.atan2(dy, dx) + "rad";
    } else if (drag.ghost) {
      drag.ghost.style.left = e.clientX + "px";
      drag.ghost.style.top = e.clientY + "px";
      area.querySelectorAll(".over").forEach((n) => n.classList.remove("over"));
      if (area.contains(hover))
        hover
          .closest(".sx-slots,.gorge,.pan,.docks button,.film,.sx-timeline,.picnic")
          ?.classList.add("over");
    }
  };
  area.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const { source, started, x, y, prev, slot } = drag,
      dx = e.clientX - x,
      dy = e.clientY - y;
    clear();
    if (!ready()) return;
    const h = hit(e.clientX, e.clientY),
      dest = tile(h);
    blockUntil = performance.now() + 120;
    if (!h || !area.contains(h)) return;
    if (slot != null) {
      const over = h.closest("[data-place]");
      if (!started && over === source) edit(slot, null);
      else if (over && over !== source) edit(slot, Number(over.dataset.place));
      return;
    }
    if (!started) {
      if (dest === prev && dest) play(value(dest));
      return;
    }
    if (k === 7) return;
    if (k === 1)
      return play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
    if (k === 4)
      return dest && dest.closest(".docks")
        ? play(value(dest))
        : Math.abs(dx) > 22 && play(dx > 0 ? 1 : 0);
    if (k === 18) {
      if (value(source) < 3 && dest && value(dest) >= 3)
        commit(value(source), value(dest));
      return;
    }
    if (
      h.closest(
        ".sx-slots,.gorge,.balances,.film,.sx-timeline,.picnic,.echo,.rail,.radio,.house",
      )
    )
      play(value(source));
  };
  area.onpointercancel = clear;
  area.onlostpointercapture = clear;
}
function transferPiece(from, to) {
  if (!from || !to || noMotion()) return;
  const b = to.getBoundingClientRect(),
    x = from.x + from.width / 2 - b.x - b.width / 2,
    y = from.y + from.height / 2 - b.y - b.height / 2;
  to.animate(
    [
      { translate: `${x}px ${y}px`, scale: 1.15 },
      { translate: `${x * 0.4}px ${y * 0.55 - 24}px`, offset: 0.45 },
      { translate: "0 2px", scale: 0.94, offset: 0.86 },
      { translate: "0 0", scale: 1 },
    ],
    { duration: 330, easing: "ease-out" },
  );
}
const verbs = [
  "找回小鱼",
  "发信号",
  "盖印",
  "对照花园",
  "发船",
  "放回篮子",
  "送餐",
  "点亮小径",
  "送回房间",
  "听回声",
  "启动齿轮",
  "揭晓真相",
  "验秤",
  "看投影",
  "展开纸张",
  "试通车",
  "放映故事",
  "提交证据",
  "接通",
  "寄出",
  "试播",
  "出版",
  "执行日程",
  "发车",
  "启程",
  "试运转",
  "比较",
  "收好计划",
];
const hands = [
  "记住王冠鱼，等它停下再找。",
  "按口令滑动指针，或点方向。",
  "看清印章要求，点选墨水。",
  "对照上图，圈出下图的变化。",
  "左右滑动包裹，或点对应仓库。",
  "仔细看餐盘，找回少了的食物。",
  "记下订单，把食材拖进餐盘或点一下。",
  "沿着脚印划过石头，也可以逐块点。",
  "把食物和房间一起记住。",
  "记住顺序，藏好后从最后一只往回点。",
  "补上轨道末尾的两个空位。",
  "从左到右，给每位失主分配一件物品。",
  "把砝码拖上右盘，或点一下放上去。",
  "点积木或下方编号加一层，看准前后排。",
  "想象展开的纸，标出所有孔，原孔也要选。",
  "把木梁拖到河上，或点一下架桥。接缝要落在墩上。",
  "把镜头按顺序放进胶片，拖动胶片可换顺序。",
  "在原文里划出支持结论的句子。",
  "从左边拉线到右边，点连好的原因可拆线。",
  "留下最新通知里用得上的词。",
  "按要求排好播音稿。",
  "选一位主角，帮它解决难题。",
  "把任务放上时间轴，拖动调顺序。",
  "点车站安排路线，先接再送。",
  "挑选目的地，别超时或超支。",
  "先找第一处不同，再换零件。",
  "先记一次，换一种方法再试。",
  "自己选词、选记法，再试着拼回来。",
];
