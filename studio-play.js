// Game-specific boards are projections of a replayable sequence of choices.
// Never trust a displayed tile, animation or a test answer for settlement.
function studioCover(i) {
  return plate(i);
}
// Alternate clockwise sweeps and swaps along separate inner/outer lanes.
function fishPosition(i, j, n, fraction = 1) {
  let slot = i,
    radius = 1;
  for (let tick = 1; tick <= j; tick++) {
    const swap = n > 4 && tick % 2 === 0,
      offset = (tick / 2 - 1) % n;
    const a = (slot - offset + n) % n;
    const step = swap ? (a === 0 ? 1 : a === 1 ? -1 : 0) : tick === 3 ? -1 : 1;
    if (tick === j && fraction < 1) {
      // Two fish trade places on different lanes, never on the same chord.
      if (swap && step) radius += (step > 0 ? -0.63 : 0.035) * Math.sin(Math.PI * fraction);
      slot += step * fraction;
    } else slot = (slot + step + n) % n;
  }
  const angle = (2 * Math.PI * slot) / n;
  return [
    50 + 32 * radius * Math.cos(angle),
    50 + 32 * radius * Math.sin(angle),
  ];
}
const Studio = (() => {
  const seqs = (n) => Array.from({ length: n }, (_, i) => i);
  const mix = (arr, seed) => {
    let a = [...arr],
      s = seed >>> 0;
    for (let i = a.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = (s >>> 8) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const same = (a, b) => a.join(",") === b.join(","),
    bag = (a, b) => same([...a].sort(), [...b].sort());
  const box = (s, cls = "") =>
    '<div class="sx-box ' + cls + '">' + s + "</div>";
  const chips = (arr, cls = "") =>
    '<div class="sx-chips ' +
    cls +
    '">' +
    arr.map((x) => "<span>" + x + "</span>").join("") +
    "</div>";
  const key = (n, label, on = false, extra = "") =>
    '<button type="button" data-sx="' +
    n +
    '" class="sx-key ' +
    extra +
    '" aria-pressed="' +
    on +
    '">' +
    label +
    "</button>";
  const row = (arr, n, cls = "") =>
    '<div class="sx-row ' +
    cls +
    '" style="--cols:' +
    n +
    '">' +
    arr.join("") +
    "</div>";
  const pick = (arr, n, sel = [], order = seqs(arr.length)) =>
    row(
      order.map((i) => key(i, arr[i], sel.includes(i))),
      n,
    );
  const slots = (n, m, labels) =>
    chips(
      seqs(n).map((i) => (i < m.length ? labels[m[i]] : "·")),
      "sx-slots",
    );
  const arrows = ["↑", "→", "↓", "←"],
    food = ["🍓", "🥛", "🍪", "🧊", "🍋", "🥝", "🍰", "🍇", "🍐"];
  const colors = ["红", "蓝", "绿", "紫"],
    inks = ["#c63332", "#165abb", "#097548", "#8a37b2"];
  function build(p, s) {
    const { k, l } = p,
      m = s.moves,
      t = m.length,
      seed = s.seed,
      rand = (a, d = 0) => mix(a, seed + 137 * d),
      order = (n) => rand(seqs(n)),
      last = m[t - 1];
    let scene = {},
      signal = null,
      receipt = "",
      score = 0,
      body = "",
      goal = "",
      limit = 1,
      ok = false,
      tip = "",
      error = "还有一处不符合条件。撤销后再试。",
      toggle = false,
      unique = false,
      preview = "",
      observation = "",
      reveal = "",
      next = "",
      free = false;
    // Select a set or build a sequence. Repetition is explicit per activity.
    function sequence(labels, answer, n, kind = "order", show = true) {
      limit = answer.length;
      toggle = kind === "set";
      unique = kind === "unique";
      ok = toggle || kind === "bag" ? bag(m, answer) : same(m, answer);
      body +=
        (show ? slots(limit, m, labels) : "") +
        pick(
          labels,
          n,
          toggle || unique ? m : [],
          rand(seqs(labels.length), 7),
        );
    }
    if (k === 0) {
      const count = [4, 5, 6, 7][l],
        targets = order(count).slice(0, l ? 2 : 1),
        steps = 2 + l;
      const pool = (j) =>
        '<div class="sx-pool">' +
        seqs(count)
          .map((i) => {
            const [x, y] = fishPosition(i, j, count);
            return (
              '<button data-sx="' +
              i +
              '" aria-pressed="' +
              m.includes(i) +
              '" aria-label="小鱼位置 ' +
              Math.round(x) +
              "，" +
              Math.round(y) +
              '" class="sx-fish" style="left:' +
              x +
              "%;top:" +
              y +
              '%">' +
              (j === 0 && targets.includes(i)
                ? "👑"
                : m.includes(i)
                  ? "✓"
                  : "🐠") +
              "</button>"
            );
          })
          .join("") +
        "</div>";
      preview = pool(0);
      body = pool(steps);
      goal = "找回 " + targets.length + " 条戴过王冠的鱼";
      observation = "记住戴王冠的 " + targets.length + " 条鱼";
      reveal = "开始追踪";
      limit = targets.length;
      toggle = true;
      ok = bag(m, targets);
      tip = "盯住王冠鱼与相邻鱼的相对位置。可免费重播。";
      error = "有鱼跟丢了，点重看再追一次。";
    } else if (k === 1 || k === 2) {
      const reverse = k === 1,
        items = reverse ? arrows : colors;
      const modes = reverse
        ? [
            [2, 2, 2],
            [0, 2, 0, 2],
            [1, 3, 1, 3],
            [0, 2, 1, 3, 2],
          ][l]
        : [
            [1, 1, 1],
            [0, 0, 0],
            [1, 0, 0, 1, 0],
          ][l];
      const src = order(4).concat([1]),
        other = src.map((v, i) => (v + 1 + (i % 3)) % 4);
      const ans = modes.map((v, i) =>
          reverse ? (src[i] + v) % 4 : v ? other[i] : src[i],
        ),
        j = Math.min(t, ans.length - 1);
      const cue = (i) =>
        reverse
          ? ["照做", "右转", "反向", "左转"][modes[i]]
          : modes[i]
            ? "看墨色"
            : "读字义";
      goal =
        t === ans.length ? "核对整串信号" : cue(j) + " · 第 " + (j + 1) + " 个";
      body = box(
        "<strong>" +
          cue(j) +
          '</strong><b class="sx-big" style="color:' +
          (reverse ? "#14427a" : inks[other[j]]) +
          '">' +
          items[src[j]] +
          "</b>",
        reverse ? "compass" : "ink",
      );
      sequence(items, ans, reverse ? 4 : 2);
      signal = ans[t];
      receipt = ans.map((i) => items[i]).join(" → ");
      tip = reverse
        ? "想象自己面向箭头，再转身。反向要转两次直角。"
        : "看墨色时忽略读音，读字义时忽略墨色。";
      error =
        "第 " +
        (m.findIndex((x, i) => x !== ans[i]) + 1) +
        " 个信号要再看一遍。";
    } else if (k === 3) {
      const icons = [
        "🌲",
        "🏠",
        "🐈",
        "🌻",
        "🪴",
        "🐇",
        "🌳",
        "🐌",
        "🪿",
        "🍎",
        "🐕",
        "🚲",
      ];
      const diff = order(12).slice(0, [1, 2, 2, 3][l]),
        base = rand(icons, 1);
      const tile = (i, b) =>
        '<i style="display:inline-block;transform:scaleX(' +
        (b && diff.includes(i) && l > 1 && i === diff[0] ? -1 : 1) +
        ')">' +
        (b && diff.includes(i) && !(l > 1 && i === diff[0]) ? "🍄" : base[i]) +
        "</i>";
      if (l > 1) base[diff[0]] = "🐎";
      body =
        row(
          base.map((_, i) => "<span>" + tile(i, false) + "</span>"),
          4,
          "garden",
        ) +
        row(
          base.map((_, i) => key(i, tile(i, true), m.includes(i))),
          4,
          "garden",
        );
      goal = "下图有 " + diff.length + " 处不同";
      limit = diff.length;
      toggle = true;
      ok = bag(m, diff);
      tip = "先查第 " + (1 + Math.floor(diff[0] / 4)) + " 排，留意朝向。";
      error = "还有变化没圈对。点已选位置可以取消。";
    } else if (k === 4) {
      const rules = [
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 1, 0, 1, 1],
          [2, 1, 2, 0, 2],
        ][l],
        cats = order(4).concat(2),
        j = Math.min(t, rules.length - 1);
      const desc = ["樱桃左　柠檬右", "小件左　大件右", "★ 柠檬左　樱桃右"];
      const fruit = (i) =>
        '<span style="font-size:' +
        (cats[i] > 1 ? 45 : 24) +
        'px">' +
        (cats[i] % 2 ? "🍋" : "🍒") +
        "</span>";
      const ans = rules.map((r, i) =>
        r === 1 ? Number(cats[i] > 1) : (cats[i] % 2) ^ (r === 2 ? 1 : 0),
      );
      goal = "第" + (j + 1) + "件 · " + desc[rules[j]];
      body = box(
        (rules[j] === 2 ? '<b class="reverse-seal" aria-label="反向">★</b>' : "") +
          fruit(j) +
          "<strong>" + (cats[j] > 1 ? "大件" : "小件") + "</strong>",
        "parcel",
      );
      sequence(["⬅ 左仓", "右仓 ➡"], ans, 2);
      signal = ans[t];
      receipt = ans.map((i) => (i ? "右" : "左")).join(" → ");
      error =
        "第 " + (m.findIndex((x, i) => x !== ans[i]) + 1) + " 件分错仓了。";
      tip = "先读这件的规则，大小与水果种类分开看。";
    } else if (k === 5) {
      const pool = rand(food, 2).slice(0, [4, 5, 6, 7][l]),
        missing = rand(pool, 4).slice(0, [1, 2, 2, 3][l]),
        rest = pool.filter((v) => !missing.includes(v));
      observation = "记住盘子里的食物";
      reveal = "盖住野餐篮";
      preview = chips(pool, "picnic");
      body = chips(
        l >= 2
          ? rand(rest, 3)
          : pool.map((v) => (missing.includes(v) ? "？" : v)),
        "picnic",
      );
      goal = "点出消失的 " + missing.length + " 样";
      sequence(
        food,
        missing.map((x) => food.indexOf(x)),
        3,
        "set",
        false,
      );
      tip = "先回想有哪些水果，再对照其他食物。";
      error = "有一件还在桌上或原来就没有。";
    } else if (k === 6) {
      const orders = [
        [0, 1],
        [2, 2, 1],
        [4, 1, 0],
        [5, 5, 2],
        [0, 1, 4, 2],
      ][l];
      scene = { orders };
      observation = "记住客人的订单";
      reveal = "收起订单";
      preview = box(
        [
          "草莓和牛奶各一份",
          "两块饼干，一杯牛奶",
          "柠檬、牛奶、草莓，不加冰",
          "两份草莓和一块饼干，草莓全换成猕猴桃",
          "小熊要草莓和牛奶，小兔要柠檬和饼干",
        ][l],
        "receipt",
      );
      goal =
        l === 4
          ? "前两格给熊，后两格给兔"
          : "餐盘配齐 " + orders.length + " 份";
      body = '<div class="sx-awning"></div>' + slots(orders.length, m, food);
      sequence(food.slice(0, 6), orders, 3, "bag", false);
      if (l === 4) ok = bag(m.slice(0, 2), [0, 1]) && bag(m.slice(2), [4, 2]);
      receipt = m.map((i) => food[i]).join("　");
      tip = [
        "一份水果，一杯饮品。",
        "有两份是相同的。",
        "注意顾客不要的东西。",
        "先处理改口的两份。",
        "先完成小熊的两格。",
      ][l];
      error = "数量或客人没对上。可以免费重看小票。";
    } else if (k === 7) {
      const path = [
          [0, 1, 2, 6, 10],
          [12, 8, 9, 5, 9, 10],
          [3, 7, 6, 5, 9, 13],
          [8, 4, 0, 1, 2, 6, 10, 9],
        ][l],
        ans = l >= 2 ? [...path].reverse() : path;
      scene = { path };
      observation = l >= 2 ? "记住路线，等会倒着走" : "沿着亮线记住路线";
      reveal = "轮到我走";
      preview = true;
      goal = (l >= 2 ? "倒着走" : "照着走") + " · " + path.length + " 站";
      receipt = m.map((i) => i + 1).join(" → ");
      limit = ans.length;
      ok = same(m, ans);
      tip = "从 " + (ans[0] + 1) + " 出发，记住转弯处。";
      error =
        "从第 " +
        (m.findIndex((v, i) => v !== ans[i]) + 1) +
        " 站开始，方向有变化。";
    } else if (k === 8) {
      const rooms = ["🛏️", "🛁", "🛋️"],
        objs = rand(food, 2).slice(0, 6),
        pair = l > 1 ? 2 : 1;
      const tour = [
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [2, 1, 0],
      ][l];
      observation = "记住每间屋里的食物";
      reveal = "关上房门";
      preview = chips(
        rooms.map(
          (r, i) => r + " " + objs.slice(i * pair, i * pair + pair).join(""),
        ),
        "house",
      );
      const ans = tour.flatMap((i) => seqs(pair).map((j) => i * pair + j));
      if (l === 3) ans.splice(0, 6, 4, 2, 0, 5, 3, 1);
      goal = l === 3 ? "先取各屋左边，再取右边" : "按房间顺序取，先左后右";
      body = chips(
        tour.map((i) => rooms[i]),
        "house",
      );
      sequence(objs, ans, 3);
      tip = "把东西想象成房间里的主角，先想第一个房间。";
      error = "取物顺序不同，重看各屋的位置。";
    } else if (k === 9) {
      const notes = ["🐸", "🦊", "🐱", "🐳", "🦉"],
        line = [
          [2, 0, 1],
          [3, 0, 3, 1],
          [1, 4, 2, 0, 3],
          [1, 3, 2, 3, 4, 0],
        ][l];
      observation = l === 3 ? "跳过划线的动物，记住顺序" : "从左到右记住动物";
      reveal = "倒着排一遍";
      preview = chips(
        line.map((v, i) =>
          l === 3 && i % 2 ? "<s>" + notes[v] + "</s>" : notes[v],
        ),
        "echo",
      );
      goal = l === 3 ? "去掉划线的，再倒着点" : "从最后一个往前点";
      sequence(
        notes,
        line.filter((_, i) => l !== 3 || i % 2 === 0).reverse(),
        5,
      );
      tip = "先找最右边有效的动物，再逐个往左。";
      error = "倒序时要从末尾开始，重复的也保留。";
    } else if (k === 10) {
      const a = [
        [
          ["🌙", "☀️", "🌙", "☀️"],
          ["☀️", "🌙", "⭐", "🌍"],
          [1, 0],
          "两种图案轮流出现。",
        ],
        [
          ["1", "2", "4", "7", "11"],
          ["15", "16", "21", "22"],
          [1, 3],
          "相邻差每次增加一。",
        ],
        [
          ["2", "9", "4", "8", "6", "7"],
          ["6", "7", "8", "9"],
          [2, 0],
          "单独读奇数位和偶数位。",
        ],
        [
          ["↑1", "→2", "↓3", "←4"],
          ["→6", "↑5", "↓6", "↑4"],
          [1, 0],
          "方向顺时针转，数字继续增加。",
        ],
      ][l];
      goal = "补上接下来的两格";
      body = chips(a[0], "rail");
      sequence(a[1], a[2], 4);
      tip = a[3];
    } else if (k === 11) {
      const animals = ["🐻", "🐰", "🦊"],
        objects = ["🎩", "🎒", "🧣"];
      const cases = [
        ["熊拿围巾。兔没拿帽子。", [2, 1, 0], "先把围巾给熊。"],
        [
          "从左到右是熊、兔、狐。帽子紧挨在围巾左边，熊没有帽子。",
          [1, 0, 2],
          "帽子不能在最右，也不在最左。",
        ],
        [
          "熊拿帽子。下面仅一句真。①兔拿围巾 ②狐拿背包 ③兔拿背包",
          [0, 1, 2],
          "前两句在同一种分配下同时为真。",
        ],
        [
          "从左到右是熊、兔、狐。背包在帽子左边，两者不相邻。",
          [1, 2, 0],
          "相隔一位的只能在两端。",
        ],
      ][l];
      receipt = animals
        .map((a, i) => a + " " + (objects[m[i]] || ""))
        .join("　");
      goal = "从左到右，每人拿一件";
      body = box(cases[0], "casefile") + chips(animals);
      sequence(objects, cases[1], 3, "unique");
      tip = cases[2];
      error = "至少一条证词与分配不符。";
    } else if (k === 12) {
      const [clue, weight, n, values] = [
        ["🍏＋🍏＝6", 3, 2, [1, 2, 4]],
        ["🍐＝4，🍏＝2", 6, 2, [1, 2, 4]],
        ["🍏＋🍏＋2＝12", 5, 2, [1, 3, 4]],
        ["🍐＋🍏＝10，🍏＝3", 7, 3, [1, 2, 4]],
      ][l];
      scene = { weight, values, clue };
      const sum = m.reduce((a, i) => a + values[i], 0);
      receipt =
        m.map((i) => values[i]).join(" + ") + " = " + sum + "，两端一样重。";
      goal = "右边正好放 " + n + " 个砝码";

      limit = n;
      ok = sum === weight && t === n;
      tip = "先求一个水果的重量，别忘记数量限制。";
      error =
        sum === weight
          ? "重量对了，数量不对。"
          : sum > weight
            ? "右边重了。"
            : "右边轻了。";
    } else if (k === 13) {
      // Isometric projections over a two by two ground plane.
      const [front, side, n] = [
        [[1, 2], [1, 2], 3],
        [[2, 1], null, 4],
        [[1, 2], [2, 1], 4],
        [[3, 2], [2, 3], 5],
      ][l];
      const h = seqs(4).map((i) => m.filter((x) => x === i).length);
      scene = { front, side, h };
      goal = "搭 " + n + " 块 · 已放 " + t;
      body = box(
        !l
          ? "1号一层，4号两层"
          : "前视每列最高 " +
              front.join("、") +
              (side ? " · 侧视每排最高 " + side.join("、") : ""),
      );
      ok =
        t === n &&
        (!l
          ? same(h, [1, 0, 0, 2])
          : same([Math.max(h[0], h[2]), Math.max(h[1], h[3])], front) &&
            (!side ||
              same([Math.max(h[0], h[1]), Math.max(h[2], h[3])], side)));
      limit = n;
      tip = "1、2 是后排，3、4 是前排。每个视角只看到最高的一摞。";
      error = !l
        ? "比一比 1 号和 4 号的层数。"
        : !same([Math.max(h[0], h[2]), Math.max(h[1], h[3])], front)
          ? "从前方看，左列是 1 和 3，右列是 2 和 4。"
          : "再看侧面，先看后排 1 和 2，再看前排 3 和 4。";
    } else if (k === 14) {
      const hole = [1, 4, 5, 8][l],
        size = 4,
        folds = [[0], [1], [0, 1], [2]][l];
      let holes = [hole];
      for (const f of folds)
        holes = [
          ...new Set(
            holes.concat(
              holes.map((i) => [i ^ 3, i ^ 12, (i % 4) * 4 + (i >> 2)][f]),
            ),
          ),
        ];
      goal = [
        "右半向左折",
        "下半向上折",
        "右向左，再下向上",
        "沿左上至右下对角线折",
      ][l];
      body =
        box("算上原孔 ◎，展开共 " + holes.length + " 个孔") +
        row(
          seqs(16).map((i) =>
            key(i, i === hole ? "◎" : m.includes(i) ? "●" : "", m.includes(i)),
          ),
          4,
          "paper fold" + l,
        );
      toggle = true;
      limit = holes.length;
      ok = bag(m, holes);
      tip = l === 3 ? "对角反射时行列互换。" : "对折线两边到折线的距离相同。";
      error = "对称位置缺了或多了。原孔也要选中。";
    } else if (k === 15) {
      const [end, piers, cost] = [
        [4, [2], 8],
        [5, [3], 10],
        [7, [1, 3, 5], 14],
        [8, [2, 3, 5, 6], 13],
      ][l];
      const prices2 = [3, 3, 5];
      let sum = 0,
        bad = false;
      for (const v of m) {
        sum += v + 1;
        if (!piers.includes(sum) && sum !== end) bad = true;
      }
      const money = m.reduce((a, i) => a + prices2[i], 0);
      scene = { piers, end, cost, money, prices2, sum, bad };
      goal = "接缝要在桥墩上 · 预算 " + cost + " 元";
      receipt =
        "大桥长 " + sum + " 米，花了 " + money + " 元。每处接缝都落在桥墩上。";
      limit = end;
      ok = sum === end && !bad && money <= cost;
      tip = "数字标出可落脚的位置。2 米梁每米最省。";
      error = bad
        ? "接缝悬空，撤到上一个桥墩。"
        : money > cost
          ? "造价超了。"
          : "还没到对岸。";
    } else if (k === 16) {
      const frames = [
        ["🌱 破土", "🫘 播种", "🌻 开花", "🌿 长叶"],
        ["🥣 和面", "🍪 出炉", "🌾 磨粉", "🔥 烘烤"],
        ["🐾 湿脚印", "☔ 雨落", "🐕 踩水", "💧 积水"],
        ["📢 广播寻人", "🐰 领回", "🧤 落下手套", "🐻 拾起"],
      ][l];
      scene = { frames, order: order(4) };
      goal = "按先后排好四幅画";
      const ans = [
        [1, 0, 3, 2],
        [2, 0, 3, 1],
        [1, 3, 2, 0],
        [2, 3, 0, 1],
      ][l];
      receipt = m.map((i) => frames[i]).join(" → ");
      limit = 4;
      unique = true;
      ok = same(m, ans);
      tip = [
        "先有种子还是先有芽？",
        "和面前要有面粉。",
        "先有积水才能踩水。",
        "拾起之前先要有人落下。",
      ][l];
      error = "把你排的故事讲一遍，哪件事发生得太早？";
    } else if (k === 17) {
      const [claim, lines, ans] = [
        ["谁拿着钥匙？", ["桌上有书", "小松手里握着钥匙", "屋里亮灯"], [1]],
        [
          "哪句证明船还没走？",
          ["阿青说船可能坏了", "岸上很安静", "我们到时船仍拴在岸边"],
          [2],
        ],
        [
          "证明小林先到且带了伞",
          [
            "我到时小林已经在等",
            "路面很湿",
            "她把带来的伞借给我",
            "我走得很快",
          ],
          [0, 2],
        ],
        [
          "只选亲眼看到白鸟的两条",
          [
            "同学说树林里有白鸟",
            "我看见白鸟飞过屋顶",
            "我猜树后有鸟",
            "望远镜中出现白鸟的翅膀",
          ],
          [1, 3],
        ],
      ][l];
      goal = claim;
      body =
        box("点选 " + ans.length + " 条证据", "casefile") + pick(lines, 1, m);
      limit = ans.length;
      toggle = true;
      ok = bag(m, ans);
      tip = "分清亲眼所见、听说和推测。";
      error = "所选句子还不能证明全部信息。";
    } else if (k === 18) {
      const [left, right, map] = [
        [
          ["暴雨", "结冰", "大风"],
          ["风筝飞起", "操场积水", "湖面变硬"],
          [1, 2, 0],
        ],
        [
          ["铃响", "停电", "书架倒了"],
          ["灯熄灭", "书散落", "同学进班"],
          [2, 0, 1],
        ],
        [
          ["树倒下", "道路堵塞", "校车迟到"],
          ["同学晚到", "道路堵塞", "校车迟到"],
          [1, 2, 0],
        ],
      ][l];
      const pts = seqs(3),
        lines = m
          .flatMap((x, i) =>
            i % 2
              ? [
                  '<line x1="0" y1="' +
                    (m[i - 1] * 50 + 25) +
                    '" x2="80" y2="' +
                    ((x - 3) * 50 + 25) +
                    '" stroke="' +
                    ["#ae542d", "#09745c", "#4a3fb1"][m[i - 1]] +
                    '" stroke-width="4"/>',
                ]
              : [],
          )
          .join("");
      body =
        '<div class="sx-links">' +
        row(
          left.map((v, i) => key(i, v, m.includes(i))),
          1,
        ) +
        svg("0 0 80 150", lines).replace(
          "<svg",
          '<svg preserveAspectRatio="none"',
        ) +
        row(
          right.map((v, i) => key(i + 3, v, m.includes(i + 3))),
          1,
        ) +
        "</div>";
      goal =
        t === 6
          ? "沿着三条线，看看因果对不对"
          : t % 2
            ? "再选直接结果"
            : "选一个原因";
      limit = 6;
      unique = true;
      ok = t === 6 && pts.every((i) => m[2 * i + 1] === map[m[2 * i]] + 3);
      tip = "先找一个最直接的结果，跳过中间一步会让其他线无处可连。";
    } else if (k === 19) {
      const [msg, opts, ans] = [
        [
          "小乐周二到礼堂排练。找出人物、地点。",
          ["周二", "小乐", "排练", "礼堂"],
          [1, 3],
        ],
        [
          "合唱从周二移到周三，地点仍在礼堂。选新时间和地点。",
          ["周二", "周三", "礼堂", "操场"],
          [1, 2],
        ],
        [
          "全班带水和彩笔，美术组不用带彩笔，另带纸。美术组带什么？",
          ["纸", "水", "彩笔", "剪刀"],
          [0, 1],
        ],
        [
          "先说周一到北门，又改周二。最后通知时间不再改，改走南门，要带卡。",
          ["周一", "北门", "周二", "南门", "卡", "笔"],
          [2, 3, 4],
        ],
      ][l];
      goal = "摘出 " + ans.length + " 个关键词";
      body = box(msg, "mail") + pick(opts, 2, m, order(opts.length));
      toggle = true;
      limit = ans.length;
      ok = bag(m, ans);
      tip = "先看通知针对谁，最后一次改动了什么。";
      error = "再找找是否包含已经取消的安排。";
    } else if (k === 20) {
      const [msg, arr, ans] = [
        [
          "先说地点，再说活动：在礼堂合唱。",
          ["合唱", "操场", "礼堂", "阅读"],
          [2, 0],
        ],
        [
          "按时间播报：九点集合，十点参观，十二点午餐。",
          ["参观", "午餐", "集合", "上车"],
          [2, 0, 1],
        ],
        [
          "明早球赛改到下午，操场换体育馆。按时间、地点、活动播。",
          ["操场", "下午", "球赛", "明早", "体育馆"],
          [1, 4, 2],
        ],
        [
          "周五去科技馆参观，要带校卡。按时间地点物品，限七字。",
          ["星期五", "科技馆", "周五", "自己的校卡", "校卡"],
          [2, 1, 4],
        ],
      ][l];
      receipt = m.map((i) => arr[i]).join(" · ");
      goal = "播音台 · " + (m.map((i) => arr[i]).join(" · ") || "准备播报");
      body = box(msg, "radio");
      sequence(arr, ans, 2, "unique");
      tip = "先列播报顺序，再去掉失效或重复的信息。";
    } else if (k === 21) {
      const groups = [
        ["🐱 花猫", "🐼 熊猫", "🦆 小鸭"],
        ["🌧 下雨", "🌑 天黑", "🌊 过河"],
        ["☂️ 雨伞", "🔦 电筒", "⛵ 小船", "🏠 屋檐", "🕯️ 蜡烛", "🌉 木桥"],
        ["🌧 乌云飘来", "🌆 太阳落山", "🌉 旧桥封闭"],
      ];
      const fields = [
          [0, 1, 2],
          [0, 1, 3, 2],
          [0, 1, 3, 2, 2],
        ][l],
        j = fields[Math.min(t, fields.length - 1)],
        items = groups[j];
      goal =
        t === fields.length
          ? "预览故事，满意就出版"
          : t === 4
            ? "想出另一种办法"
            : ["主角是谁？", "碰到什么？", "用什么解决？", "为什么？"][j];
      const v = m.map((idx, i) => groups[fields[i]][idx]);
      const sentence = t
        ? v[0] +
          (l && v[2] ? "，" + v[2] : "") +
          (v[1] ? "，遇到" + v[1] : "") +
          (m[l ? 3 : 2] != null ? "，找来" + v[l ? 3 : 2] : "") +
          (v[4] ? "，还可以用" + v[4] : "") +
          "。"
        : "翻开空白的绘本";
      body =
        box(sentence, "storybook") +
        (t < fields.length ? pick(items, items.length === 6 ? 2 : 1) : "");
      limit = fields.length;
      ok =
        t === limit &&
        (!l || m[1] === m[2]) &&
        m[l ? 3 : 2] % 3 === m[1] &&
        (l < 2 || (m[4] !== m[3] && m[4] % 3 === m[1]));
      tip = "同一件事可能有两种解决办法。看工具的用途。";
      error =
        l && m[2] !== m[1]
          ? "故事中间接不上，换个原因看看。"
          : l === 2 && m[4] === m[3]
            ? "这个办法已经用过了，再想一种。"
            : "这件工具解决不了眼前的问题，换一件吧。";
    } else if (k === 22) {
      const tasks = ["📚 阅读", "🥪 点心", "🎻 琴课", "📦 取件"],
        duration = [20, 10, 30, 10];
      const constraints = [
        "点心在阅读前",
        "琴课必须第 30 分钟开始",
        "30 分钟时上琴课，最迟第 10 分钟吃完点心",
        "取件须第 10 分钟开始，琴课最早第 40 分钟开始，先吃点心再阅读",
      ][l];
      const start = (i) =>
        m.slice(0, m.indexOf(i)).reduce((v, j) => v + duration[j], 0);
      goal =
        "放学后 · 已安排 " + m.reduce((v, j) => v + duration[j], 0) + " 分";
      body =
        box(constraints) +
        '<div class="sx-timeline" style="--ticks:' + (l === 3 ? 7 : 6) + '">' +
        m
          .map(
            (i) =>
              '<span style="width:' +
              (duration[i] * 100) / (l === 3 ? 70 : 60) +
              "%;background:" +
              ["#b4ebff", "#ffe389", "#c7e89b", "#ffceb4"][i] +
              '">' +
              tasks[i].split(" ")[0] +
              " " +
              start(i) +
              "′</span>",
          )
          .join("") +
        "</div>" +
        pick(
          tasks
            .slice(0, l === 3 ? 4 : 3)
            .map((x, i) => x + " " + duration[i] + "′"),
          2,
          m,
        );
      receipt = m.map((i) => tasks[i].split(" ")[1]).join(" → ");
      unique = true;
      limit = l === 3 ? 4 : 3;
      ok =
        t === limit &&
        [
          start(1) < start(0),
          start(2) === 30,
          start(2) === 30 && start(1) === 0,
          start(3) === 10 && start(2) >= 40 && start(1) < start(0),
        ][l];
      tip = "把固定时间的事先留出，再想前面能装下哪些事。";
      error = [
        "点心排得太晚了，把它拖到阅读前面。",
        "琴课现在从第 " + start(2) + " 分钟开始，要调到第 30 分钟。",
        start(1) > 0
          ? "点心要吃 10 分钟，先为它留出时间。"
          : "再看看琴课的开始时间。",
        start(3) !== 10
          ? "取件要在第 10 分钟开始，试着换换前两件事。"
          : "看看琴课前还有多少时间。",
      ][l];
    } else if (k === 23) {
      const stops = ["接猫", "送猫", "接兔", "送兔"],
        xs = [0, 3, 1, 4],
        cap = l ? 2 : 1;
      let at = 0,
        dist = 0,
        load = 0,
        bad = false;
      for (const v of m) {
        if (v % 2 && !m.slice(0, m.indexOf(v)).includes(v - 1)) bad = true;
        load += v % 2 ? -1 : 1;
        bad ||= load > cap || load < 0;
        dist +=
          Math.abs(at - xs[v]) + (l === 3 && at === 1 && xs[v] === 3 ? 4 : 0);
        at = xs[v];
      }
      scene = { stops, xs, at, load, cap, bad };
      const max = [10, 6, 4, 6][l];
      goal = cap + " 座 · " + dist + " / " + max + " 公里";
      receipt = m.map((i) => stops[i]).join(" → ") + "，共 " + dist + " 公里。";
      limit = 4;
      unique = true;
      ok = t === 4 && !bad && dist <= max;
      tip = l === 3 ? "考虑先到 4 再回 3。" : "检查接送顺序，车满时先送一位。";
      error = bad ? "不能超载，也不能先送后接。" : "行程太长，试试顺路接送。";
    } else if (k === 24) {
      const price = [4, 2, 5, 3, 1],
        hours = [1, 3, 2, 2, 2],
        sights = ["🎡 乐园", "🏖 沙滩", "🐳 海馆", "🌳 森林", "🗼 灯塔"];
      const total = (a) => m.reduce((v, i) => v + a[i], 0),
        count = l < 2 ? 2 : 3,
        cap = [4, 8, 9, 8][l],
        h = [6, 3, 6, 5][l];
      scene = { price, hours, sights };
      goal =
        "已用 " +
        total(price) +
        "/" +
        cap +
        " 元 · " +
        total(hours) +
        "/" +
        h +
        " 时";
      body = box(
        "选 " +
          count +
          " 站" +
          (l === 2 ? "，必须去海馆" : l === 3 ? "，要看森林和灯塔" : ""),
      );
      receipt =
        m.map((i) => sights[i]).join("、") +
        "，用了 " +
        total(price) +
        " 元和 " +
        total(hours) +
        " 小时。";
      toggle = true;
      limit = count;
      ok =
        t === count &&
        total(price) <= cap &&
        total(hours) <= h &&
        (l !== 2 || m.includes(2)) &&
        (l !== 3 || (m.includes(3) && m.includes(4)));
      tip = "先留出必到地点的时间和门票。";
      error =
        total(price) > cap
          ? "超出 " + (total(price) - cap) + " 元，点已选地点可以换一站。"
          : total(hours) > h
            ? "还需要省出 " + (total(hours) - h) + " 小时。"
            : "还缺一个必到地点，点已选地点可以换一站。";
    } else if (k === 25) {
      const nums = l >= 2,
        labels = nums ? ["2", "4", "6", "8", "10", "12"] : arrows;
      const good = [
          [0, 1, 2, 1],
          [3, 2, 2, 0],
          [0, 1, 2, 3],
          [0, 2, 4, 5],
        ][l],
        raw = [
          [0, 3, 2, 1],
          [3, 1, 2, 3],
          [0, 1, 4, 3],
          [0, 1, 4, 3],
        ][l],
        arr = [...raw];
      let bad = false;
      for (let i = 0; i < t; i += 2) {
        if (m[i] !== arr.findIndex((v, j) => v !== good[j])) bad = true;
        if (i + 1 < t) {
          arr[m[i]] = m[i + 1];
          if (m[i + 1] !== good[m[i]]) bad = true;
        }
      }
      goal = bad ? "撤回到第一处不同" : t % 2 ? "选一个替换件" : "点第一处不同";
      body =
        box("目标　" + good.map((i) => labels[i]).join("　")) +
        row(
          arr.map((v, i) => key(i, labels[v], t % 2 && i === last)),
          4,
          "machine",
        ) +
        (t % 2 ? pick(labels, nums ? 3 : 4) : "");
      limit = 2 * raw.filter((v, i) => v !== good[i]).length;
      ok = t === limit && !bad && same(good, arr);
      tip = "先从左到右逐项核对，先修最早出错的位置。";
      error = "需要按从左到右的顺序修正，撤回上一步再核对。";
    } else if (k === 26) {
      const a = rand(food).slice(0, 4),
        b = rand(food, 2).slice(0, 4);
      const ans = (s.phase ? b : a).map((x) => food.indexOf(x));
      observation = l === 2 ? "记住这四件物品" : "记住展示顺序";
      reveal = "试着还原";
      preview =
        box(
          s.phase
            ? "第二次 · " + ["两件一组", "分成两段", "按用途整理"][l]
            : "第一次 · 直接记",
        ) +
        chips(
          (s.phase ? b : a).map((x, i) => (s.phase && i === 2 ? "┃ " + x : x)),
          "echo",
        );
      if (l === 2) {
        const set = s.phase ? [0, 4, 2, 6] : [5, 2, 0, 6];
        ans.splice(0, 4, ...set);
        preview =
          box(s.phase ? "水果一组，点心一组" : "第一次 · 直接记") +
          chips(
            set.map((x) => food[x]),
            "echo",
          );
      }
      if (l === 0)
        preview =
          box(s.phase ? "第二次 · 上下两组" : "第一次 · 散放") +
          row(
            (s.phase ? b : a).map((x) => box(x)),
            s.phase ? 2 : 3,
          );
      goal =
        (s.phase ? "第二次" : "第一次") +
        " · " +
        (l === 2 ? "选出四件" : "按顺序点四件");
      sequence(food, ans, 3, l === 2 ? "set" : "unique");
      tip = "先记前两件，再记后两件。";
      error = "可以重看这份材料再试。";
      if (s.phase)
        body += box("上次首次核对 " + s.first + "/4，这次试试另一种记法。");
      score = m.filter((x, i) =>
        l === 2 ? ans.includes(x) : ans[i] === x,
      ).length;
      next = !s.phase ? "compare" : "";
    } else if (k === 27) {
      const sets = [
          ["月", "亮", "星", "光"],
          ["春", "风", "细", "雨"],
        ],
        a = sets[m[0] || 0];
      limit = 6 + (l ? 1 : 0) + (l === 2 ? 1 : 0);
      if (!t) {
        goal = "选今天的四字目标";
        body = pick(
          sets.map((x) => x.join("")),
          1,
        );
      } else if (t === 1) {
        goal = "想怎么记？";
        body = box(a.join("　")) + pick(["两字一组", "连成一句"], 2);
      } else if (t < 6) {
        goal = "把四个字按原顺序摆回来";
        body = slots(4, m.slice(2), a) + pick(a, 4, [], order(4));
        preview = box(
          m[1]
            ? a.join("")
            : a.slice(0, 2).join("") + " ／ " + a.slice(2).join(""),
        );
        observation = "记住字条上的四个字";
        reveal = "收起字条";
      } else if (l && t === 6) {
        goal = "比一比，你需要改吗？";
        body =
          box(
            "原句 " +
              a.join("") +
              "<br>我排 " +
              m
                .slice(2, 6)
                .map((i) => a[i])
                .join(""),
          ) + pick(["一致", "需要改"], 2);
      } else if (l === 2 && t === 7) {
        goal = "给明天留个计划";
        body = pick(["换一组新词", "明天再回想"], 1);
      } else {
        goal = "我的学习单";
        body = box(
          a.join("") +
            " · " +
            (m[1] ? "连成一句" : "两字一组") +
            (l === 2 ? "<br>下次 · " + ["换新词", "再回想"][m[7]] : ""),
        );
      }
      ok =
        t === limit && same(m.slice(2, 6), [0, 1, 2, 3]) && (!l || m[6] === 0);
      tip = "前两字和后两字分开读。";
      error = "先退回四字区，改好顺序后再选一致。";
    }
    if ((unique || toggle) && new Set(m).size !== t) ok = false;
    return {
      scene,
      signal,
      receipt,
      score,
      body,
      goal,
      limit,
      ok,
      tip,
      error,
      toggle,
      unique,
      preview,
      observation,
      reveal,
      next,
    };
  }
  return { build, mix };
})();

const studioCheers = [
  "找到王冠鱼了！", "信号传到了！", "印章全盖对了！", "变化都找到了！",
  "包裹全送对了！", "野餐篮又装齐了！", "餐点配齐了！", "小径亮起来了！",
  "都送回原处了！", "倒着也排对了！", "齿轮转起来了！", "物品都找到主人了！",
  "天平平衡了！", "积木搭好了！", "每个孔都对上了！", "货车过桥了！",
  "故事连起来了！", "证据找齐了！", "因果都连上了！", "关键信息寄出啦！",
  "播音完成！", "你的故事出版啦！", "日程安排好了！", "乘客都到站了！",
  "旅行计划完成！", "机器修好了！", "两种方法都试过了！", "练习计划收好啦！",
];

function playStudio(_, saved, p) {
  const { k, l } = p,
    s = { moves: [], phase: 0, shown: false, ...saved, seed: run.seed },
    area = $("#area");
  let moving = false,
    q;
  Workshop.setScene($(".stage.studio"), k);
  workshopInput(
    area,
    k,
    (v) => tap(v),
    (a, b) => {
      if (s.moves.length % 2 && s.moves.at(-1) !== a) act(1);
      if (!(s.moves.length % 2)) tap(a);
      if (s.moves.length % 2) tap(b);
    },
    () => !ended && !busy && !moving && startWord() && !dlg.open,
    (from, to) => {
      if (from >= s.moves.length) return;
      const [part] = s.moves.splice(from, 1);
      if (to != null) s.moves.splice(to, 0, part);
      fx("paper");
      render();
    },
  );
  const startWord = () => s.shown || !q.preview;
  const item = (v) => area.querySelector('[data-sx="' + v + '"]');
  function render() {
    questReset();
    q = Studio.build(p, s);
    const visible = startWord();
    $(".studio .intro p").textContent = hands[k];
    const board = Workshop.render(p, s, q, visible);
    area.innerHTML =
      '<div class="sx-scene sx-' +
      k +
      (visible ? "" : " observing") +
      '">' +
      board +
      "</div>";
    area
      .querySelectorAll("[data-base]")
      .forEach((b) => (b.onclick = () => tap(Number(b.dataset.base))));
    if (k === 18) {
      s.moves.forEach((v, j) => {
        const number = Math.floor(j / 2) + 1;
        item(v).dataset.pair = number;
        item(v).setAttribute("aria-label", item(v).textContent + "，第 " + number + " 组");
      });
    }
    if (visible && [6, 16, 22].includes(k)) {
      const selector =
        k === 6 ? ".sx-slots>span" : k === 16 ? ".film>*" : ".sx-timeline>span";
      area.querySelectorAll(selector).forEach((el, j) => {
        if (j < s.moves.length) {
          el.dataset.place = j;
          el.title = "点一下取下，拖动换位置";
        }
      });
    }
    info(visible ? q.goal : q.observation);
    const progress = k === 15 ? q.scene.sum : s.moves.length;
    meter(progress, q.limit);
    actions(
      ...(visible
        ? [
            verbs[k],
            "撤销",
            ...(q.preview ? ["重看"] : k === 16 ? ["预览"] : []),
          ]
        : [q.reveal]),
    );
    if (visible) {
      const [go, undo] = $("#actions").children;
      undo.disabled = !s.moves.length;
      if ([1, 2, 4].includes(k) && !q.ok) go.hidden = true;
      go.disabled = k !== 15 && s.moves.length < q.limit;
    }
    if (visible && k === 15 && q.scene.bad) {
      registerGuide("如何修复", () =>
        hint("末端没有支撑。点撤销，试着把木梁末端放在有数字的木桩上。"),
      );
    } else if (visible && q.tip) {
      registerHelp("method:" + p.uid, q.tip);
    } else registerGuide("看规则", explain);
    saveRun(s);
    area.querySelectorAll("[data-sx]").forEach((el) => {
      if (!el.getAttribute("aria-label"))
        el.setAttribute(
          "aria-label",
          el.innerText.trim() ||
            el.querySelector(".prop")?.getAttribute("aria-label") ||
            "第 " + (1 + Number(el.dataset.sx)) + " 格",
        );
      el.disabled =
        !visible ||
        (k === 25 && s.moves.length % 2 === 1 && !!el.closest(".machine"));
      el.onclick = () => {
        const v = Number(el.dataset.sx),
          viaKey =
            document.activeElement === el && el.matches(":focus-visible");
        tap(v);
        if (viaKey)
          (item(v) || $("#actions button:not([disabled])"))?.focus({
            preventScroll: true,
          });
      };
    });
  }
  function swim() {
    moving = true;
    helper = null;
    updateHint();
    info("跟住刚才戴王冠的鱼");
    area.querySelector(".sx-pool").classList.add("swimming");
    const fish = [...area.querySelectorAll(".sx-fish")];
    fish.forEach((f) => f.querySelector(".tile11")?.remove());
    $("#actions button").disabled = true;
    $("#actions button").textContent = "等小鱼停下来";
    const n = fish.length, turns = 2 + l;
    const stop = () => {
      moving = false;
      s.shown = true;
      render();
    };
    // Both presentations use the same route, end position and target indices.
    // With reduced motion, show successive stills and the paths in between.
    function showStep(j) {
      const pool = fish[0].parentElement;
      pool.querySelector(".sx-trails")?.remove();
      const lines = fish.map((el, i) => {
        const [x, y] = fishPosition(i, Math.ceil(j / 2), n, j % 2 ? 0.5 : 1);
        const from = [parseFloat(el.style.left), parseFloat(el.style.top)];
        el.style.left = x + "%";
        el.style.top = y + "%";
        return `<line x1="${from[0]}" y1="${from[1]}" x2="${x}" y2="${y}"/>`;
      });
      pool.insertAdjacentHTML("afterbegin",
        `<svg class="sx-trails" aria-hidden="true" viewBox="0 0 100 100" stroke="#fffaaf" stroke-width="1.2" stroke-dasharray="2 1">${lines.join("")}</svg>`);
      later(j < turns * 2 ? () => showStep(j + 1) : stop, 720);
    }
    later(() => {
      if (noMotion()) return showStep(1);
      // Sample short arcs rather than pausing at the midpoint of each turn.
      const frames = 24, duration = turns * 1040;
      fish.forEach((el, i) => {
        const path = [], face = [];
        let previous = parseFloat(el.style.left), heading = 1;
        for (let j = 0; j <= frames * turns; j++) {
          const turn = Math.ceil(j / frames);
          const [x, y] = fishPosition(i, turn, n, j % frames / frames || 1);
          if (Math.abs(previous - x) > 0.01) heading = x < previous ? -1 : 1;
          path.push({left: x + "%", top: y + "%"});
          face.push({transform: "scaleX(" + heading + ")"});
          previous = x;
        }
        el.animate(path, {duration, fill: "forwards"});
        el.querySelector(".tile10").animate(face, {duration, fill: "forwards"});
      });
      later(stop, duration);
    }, 380);
  }
  function deliver() {
    // Preserve the arrival point even if the user skipped motion.
    if (k === 15) area.querySelector(".truck").style.left = "90%";
    if (k === 23) area.querySelector(".bus").style.left =
      10 + 20 * q.scene.xs[s.moves.at(-1)] + "%";
    const custom =
      k === 26
        ? "首次核对各有 " +
          s.scores.join("、") +
          " 项相符。材料不同，不能据此判断哪种方法更好。"
        : k === 21
          ? area.querySelector(".storybook > span")?.textContent
          : k === 27
            ? area.querySelector(".sx-box")?.innerText
            : null;
    const n = s.moves.length;
    const result = [
      "跟住了 " + n + " 条戴过王冠的小鱼。",
      "",
      "",
      "标出了 " + n + " 处变化。",
      "",
      "找回了 " + n + " 件消失的物品。",
      "",
      "",
      "按房间线索找回了 " + n + " 件物品。",
      "倒着还原了 " + n + " 个图案。",
      "用规律补全了最后两格。",
      "",
      "",
      "用 " + n + " 块积木搭出了指定造型。",
      "展开后找到了 " + n + " 个孔。",
      "",
      "",
      "找到了 " + n + " 条符合要求的原句。",
      "连好了 3 组原因和结果。",
      "提取了 " + n + " 项有效信息。",
      "",
      "",
      "",
      "",
      "",
      "按顺序修好了 " + n / 2 + " 个零件。",
    ];
    const record = run.tips.length
      ? "本局看过提示"
      : s.errors
        ? "修改后完成"
        : "本局未用提示";
    questEnd(
      p.title +
        '<small class="sx-result">' +
        Workshop.paint(
          String(custom || q.receipt || result[k])
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;"),
        ) +
        '</small><small class="sx-note">' +
        record +
        "</small>",
      area.querySelector(".truck, .bus, .sx-slots, .sx-fish[aria-pressed=true]") || area,
      studioCheers[k],
    );
  }
  tap = (v) => {
    if (ended || busy || moving || !startWord() || !item(v)) return;
    const origin = item(v).getBoundingClientRect(),
      oldBus = area.querySelector(".bus")?.getBoundingClientRect();
    const m = s.moves,
      at = m.indexOf(v),
      before = m.length;
    if (k === 27 && l && before === 6 && v === 1) {
      m.splice(2);
      s.shown = false;
      fx("paper");
      render();
      $("#hint").textContent = "目标和记法已保留，重新看一遍字条吧。";
      return;
    }
    if (k === 18 && at >= 0) {
      m.splice(at - (at % 2), 2);
      fx("paper");
      render();
      return;
    }
    if (k === 23 && at < 0) {
      const load = q.scene.load;
      if (v % 2 && !m.includes(v - 1))
        return hint("还没接到这位乘客，先去接它。");
      if (!(v % 2) && load >= q.scene.cap)
        return hint("座位满了，先送一位乘客到站。");
    }

    if (q.signal != null && q.signal !== v) {
      motion(
        item(v),
        [
          { outline: "3px solid #bd3c25" },
          { outline: "3px solid transparent" },
        ],
        420,
      );
      s.errors = (s.errors || 0) + 1;
      saveRun(s);
      return hint(
        k === 4
          ? "货物留在原处。再看上面的左右仓标志。"
          : k === 2
            ? "再看印章，要读字还是看颜色？"
            : "方向还不对，先看看是哪一种口令。",
      );
    }
    if (k === 18 && v >= 3 !== Boolean(m.length % 2))
      return hint(m.length % 2 ? "接下来选右边的结果。" : "先点左边的原因。");
    if (q.toggle && at >= 0) m.splice(at, 1);
    else if (q.unique && at >= 0) m.splice(at);
    else {
      if (m.length >= q.limit) return hint("已经放满，先撤销一步。");
      if (k === 15 && q.scene.bad)
        return hint("先撤下悬空的木梁，再试试其他长度。");
      if (k === 7 && m.length) {
        const u = m[m.length - 1];
        if (Math.abs((u % 4) - (v % 4)) + Math.abs((u >> 2) - (v >> 2)) !== 1)
          return hint("只能走相邻的上、下、左、右一格。");
      }
      if (k === 15 && q.scene.sum + v + 1 > q.scene.end)
        return hint("这段梁太长，会超过对岸。");
      if (k === 13 && m.filter((x) => x === v).length >= 3)
        return hint("每座最多三层。");
      if (k === 25 && m.length % 2 === 0 && v >= 4) return;
      m.push(v);
    }
    fx(
      [7, 0, 6, 5, 8].includes(k)
        ? "bubble"
        : [12, 13, 15].includes(k)
          ? "stone"
          : [10, 23, 25].includes(k)
            ? "gear"
            : [2, 17, 19].includes(k)
              ? "ink"
              : "paper",
    );
    const oldAngle = area.querySelector(".arm")?.style.rotate;
    render();
    if (k === 12 && oldAngle)
      motion(
        area.querySelector(".arm"),
        [
          { rotate: oldAngle },
          { rotate: area.querySelector(".arm").style.rotate },
        ],
        300,
      );
    if (k === 23) transferPiece(oldBus, area.querySelector(".bus"));
    if (m.length > before) {
      const dest =
        k === 15
          ? ".deck:last-of-type"
          : k === 16
            ? ".film .prop"
            : k === 12
              ? ".side1 .mass"
              : k === 22
                ? ".sx-timeline > span"
                : ".sx-slots .prop";
      transferPiece(
        origin,
        k === 15
          ? area.querySelector('[data-place="' + before + '"]')
          : Array.from(area.querySelectorAll(dest)).at(-1),
      );
    }
    if (k === 13) {
      const top = item(v)?.querySelector("svg:last-child");
      motion(
        top,
        [
          { translate: "0 -22px", opacity: 0.55 },
          { translate: "0 2px" },
          { translate: "0 0" },
        ],
        235,
      );
    }
    if (k === 15) {
      const fault = area.querySelector(".fault");
      $("#hint").textContent = fault
        ? "木梁末端悬空，撤销后试试另一种长度。"
        : q.scene.money > q.scene.cost
          ? "超出预算，换一段便宜的梁。"
          : q.ok
            ? "桥面接通了，试着开过去！"
            : "接缝架稳了，再铺下一段。";
    }
    if ([1, 2, 4].includes(k)) {
      const art = area.querySelector(
        k === 4 ? ".parcel" : k === 1 ? ".compass" : ".ink",
      );
      if (k === 4)
        motion(
          art,
          [
            { translate: v ? "-42px 0" : "42px 0", opacity: 0.5 },
            { translate: "0 0", opacity: 1 },
          ],
          240,
        );
      else
        motion(
          art,
          [{ scale: 0.81, opacity: 0.6 }, { scale: 1.03 }, { scale: 1 }],
          190,
        );
      // Record each accepted signal at the control, keeping the next cue in view.
      const stamped = area.querySelectorAll(".trail-marks .lit")[m.length - 1];
      transferPiece(origin, stamped);
      if (q.ok) {
        moving = true;
        helper = null;
        updateHint();
        later(deliver, noMotion() ? 0 : 360);
        return;
      }
    }
    if (item(v) && k !== 13)
      motion(item(v), [{ scale: ".91" }, { scale: "1" }], 160);
  };
  function previewFilm() {
    const frames = area.querySelector(".film").children;
    const titles = s.moves.map((i) => q.scene.frames[i].split(" ")[1]);
    if (noMotion()) return $("#hint").textContent = titles.join(" → ");
    moving = true;
    const show = (j) => {
      if (j) frames[j - 1].classList.remove("playing");
      if (j === s.moves.length) {
        moving = false;
        $("#hint").textContent = titles.join(" → ");
        return;
      }
      frames[j].classList.add("playing");
      $("#hint").textContent = titles[j];
      fx("paper");
      later(() => show(j + 1), 650);
    };
    show(0);
  }
  act = (i) => {
    if (ended || busy || moving) return;
    if (!startWord()) {
      if (k === 0) return swim();
      s.shown = true;
      fx("bubble");
      return render();
    }
    if (i === 1) {
      if (!s.moves.length) return hint("还没有放入物品。");
      s.moves.pop();
      if (k === 27 && s.moves.length < 2) s.shown = false;
      return render();
    }
    if (i === 2 && k === 16) {
      if (!s.moves.length) return hint("先选一幅画。");
      return previewFilm();
    }
    if (i === 2 && q.preview) {
      s.moves = [];
      s.shown = false;
      return render();
    }
    if (i !== 0) return;
    if (s.moves.length < q.limit && k !== 15)
      return hint("还差 " + (q.limit - s.moves.length) + " 步。");
    if (k === 26) {
      s.scores ??= [];
      s.scores[s.phase] ??= q.score;
    }
    if (!q.ok) {
      s.errors = (s.errors || 0) + 1;
      saveRun(s);
      if (k === 15)
        motion(
          area.querySelector(".truck"),
          [
            { translate: "0 0" },
            { translate: "6px -3px" },
            { translate: "0 0" },
          ],
          300,
        );
      if (k === 6) {
        const tray = area.querySelector(".sx-slots");
        const order = q.scene.orders.slice();
        s.moves.forEach((v, j) => {
          const pos = order.findIndex(
            (val, index) => val === v && (l !== 4 || index >> 1 === j >> 1),
          );
          if (pos < 0) tray.children[j].classList.add("offOrder");
          else order[pos] = -1;
        });
        return hint("标记的餐盘和订单不符，点一下取下，可以免费重看。");
      }
      hint(q.error);
      return;
    }
    if (q.next === "compare") {
      s.phase = 1;
      s.first = s.scores[0];
      s.moves = [];
      s.shown = false;
      fx("success");
      return render();
    }
    if (k === 16) return deliver();
    if (k === 20 && !noMotion()) {
      moving = true;
      helper = null;
      updateHint();
      const words = [...area.querySelectorAll(".sx-slots>span")];
      words.forEach((el, j) =>
        later(() => {
          fx("gear");
          el.classList.add("spoken");
        }, j * 430),
      );
      later(deliver, words.length * 430 + 240);
      return;
    }
    if (k === 23 && !noMotion()) {
      moving = true;
      helper = null;
      updateHint();
      const bus = area.querySelector(".bus");
      bus.animate(
        [0, ...s.moves.map((v) => q.scene.xs[v])].map((x) => ({
          left: 10 + 20 * x + "%",
        })),
        { duration: 1600, easing: "ease-in-out", fill: "forwards" },
      );
      fx("gear");
      later(deliver, 1600);
      return;
    }
    if (!noMotion()) {
      const el = area.querySelector(
        {
          6: ".sx-slots",
          15: ".truck",
          14: ".paper",
          7: ".brook",
          0: ".sx-fish[aria-pressed=true]",
        }[k] || ".no-finale",
      );
      if (el) {
        moving = true;
        helper = null;
        updateHint();
        const ms = k === 15 ? 1470 : 520;
        const frames =
          k === 15
            ? [{}, { left: "90%" }]
            : k === 6
              ? [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }]
              : k === 14
                ? [{ scale: "1 1" }, { scale: ".07 1" }, { scale: "1 1" }]
                : [{ scale: 1 }, { scale: 1.1 }, { scale: 1 }];
        el.animate(frames, {
          duration: ms,
          easing: "ease-in-out",
          fill: "forwards",
        });
        fx(k === 15 ? "gear" : "success");
        later(deliver, ms);
        return;
      }
    }
    deliver();
  };
  render();
}
games.push(...studioList.map(() => playStudio));
