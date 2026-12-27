const CHAPTER = 10;
const chapters = [
  ["星星点名", "倒数出发", "隔数跳跃", "双向搜索", "奇偶接力", "观星大师"],
  ["凑成 24", "连算起步", "乘法搭桥", "四则变换", "两组搭配", "分数魔法"],
  ["一步连五", "棋缝寻路", "紧急防守", "两头活四", "进攻突围", "双线冲四"],
  ["四宫初遇", "交叉定位", "四宫推理", "六宫探路", "排除挑战", "珍珠大师"],
  ["十以内", "二十以内", "百以内", "乘除起步", "先乘后加减", "括号挑战"],
  [
    "挪动小石块",
    "角落归位",
    "排好第一行",
    "九宫迷阵",
    "十六格遗迹",
    "黄金密室",
  ],
  ["初识伙伴", "记住位置", "果园聚会", "彩色星球", "相似伙伴", "记忆派对"],
  ["点亮两星", "记住形状", "四方夜空", "星群漫游", "五行星图", "银河挑战"],
  ["看表情", "辨五官", "找细节", "相似符号", "形近汉字", "笔画侦探"],
  ["补齐轮廓", "拼片组合", "寻找边角", "独立拼图", "转动方向", "旋转大师"],
];
const band = (l) => Math.min(3, Math.floor(l / 15));
function plan(i, l) {
  const ch = Math.floor(l / CHAPTER),
    step = l % CHAPTER;
  const spec = { l, ch, step, tier: band(l), title: chapters[i][ch] };
  if (l >= legacySize)
    return {
      ...spec,
      tier: l - legacySize + 4,
      title: l === legacySize ? "双人 9 路" : "双人 13 路",
    };
  switch (i) {
    case 0: {
      const n = [step < 6 ? 3 : 4, 4, 4, 5, 5, step < 5 ? 5 : 6][ch];
      const mode = [
        0,
        1,
        step < 5 ? 2 : 3,
        step % 2,
        4,
        [1, 2, 3, 4, 5][step % 5],
      ][ch];
      const order = range(n * n).map(
        (k) =>
          [
            k + 1,
            n * n - k,
            2 * k + 1,
            2 * k + 2,
            k % 2 ? n * n - Math.floor(k / 2) : 1 + k / 2,
            2 * (n * n - k),
          ][mode],
      );
      return {
        ...spec,
        n,
        order,
        title:
          n +
          "×" +
          n +
          " " +
          ["顺序", "倒序", "奇数", "偶数", "首尾交替", "偶数倒序"][mode],
        rule: [
          "从 1 开始，按顺序点亮所有数字。",
          "从 " + n * n + " 倒数到 1。",
          "从 1 开始，每次加 2。",
          "从 2 开始，每次加 2。",
          "从最小、最大两头轮流点，向中间靠拢。",
          "从 " + 2 * n * n + " 开始，每次减 2。",
        ][mode],
      };
    }
    case 1: {
      const tier = [0, 1, 1, 1, 2, 3][ch],
        index = [
          step * 4,
          step * 5,
          60 + step * 12,
          200 + step * 29,
          step * 2,
          step,
        ][ch];
      return { ...spec, tier, hand: packs24[tier][index] };
    }
    case 2: {
      const tier = [0, 0, 1, 2, 2, 3][ch],
        n = ch < 4 ? 9 : 11;
      return {
        ...spec,
        tier,
        n,
        title: [
          "一步连五",
          "补缺连五",
          "防守堵截",
          "制造活四",
          "寻找活四",
          "双线冲四",
        ][ch],
      };
    }
    case 3: {
      const n = l < 30 ? 4 : 6,
        count =
          [3, 5, 7, 10, 13, 17][ch] + Math.floor(step / (ch === 4 ? 3 : 4));
      return { ...spec, n, count, title: n + "×" + n + " · " + count + " 空" };
    }
    case 4:
      return {
        ...spec,
        count: [4, 5, 5, 6, 6, 7][ch],
        tier: [0, 1, 1, 2, 3, 3][ch],
      };
    case 5: {
      const n = l < 40 ? 3 : 4,
        count = [3, 6, 9, 12, 15, 21][ch] + Math.floor(step / (ch < 4 ? 3 : 2));
      return { ...spec, n, count, title: n + "×" + n + " · " + count + " 步" };
    }
    case 6: {
      const pairs =
        [3, 4, 5, 6, 8, 10][ch] +
        (step > 5 && [0, 1, 2, 3, 5].includes(ch) ? 1 : 0);
      return {
        ...spec,
        pairs,
        n: pairs === 3 ? 3 : [5, 10].includes(pairs) ? 5 : pairs > 8 ? 6 : 4,
        title: pairs + " 对伙伴",
      };
    }
    case 7: {
      const n = [3, 3, 4, 4, 5, 5][ch],
        count = [2, 3, 4, 5, 6, 8][ch] + (ch >= 4 && step >= 5 ? 1 : 0),
        duration = [4000, 3600, 3500, 3200, 3400, 3500][ch] - step * 90;
      return {
        ...spec,
        n,
        count,
        duration,
        title: n + "×" + n + " · " + count + " 颗",
      };
    }
    case 8: {
      const n = [3, 3, 4, 4, 4, 5][ch],
        rounds = [3, 3, 4, 4, 4, 5][ch] + Number(step > 5);
      return { ...spec, n, rounds, title: spec.title + " · " + rounds + " 轮" };
    }
    case 9: {
      const built = [0, 10, 20].includes(l);
      const tile = built
        ? null
        : mosaics[l - 1 - Number(l > 10) - Number(l > 20)];
      const preset = [4, 3, 2, 0, 0, 0][ch] - (step > 5 && ch < 3 ? 1 : 0);
      return {
        ...spec,
        tile,
        preset,
        turn: ch >= 4,
        title:
          l === 0
            ? "补全方块"
            : l === 10
              ? "帆船出海"
              : l === 20
                ? "火箭升空"
                : spec.title,
      };
    }
  }
}
const routes = names.map((_, i) =>
  range(sizes[i] + (i === 2 ? 2 : 0)).map((l) => activePlan(i, l)),
);
const levels = routes.map((row) => row.map((p) => p.title));
const goalRules = [
  "你执黑，找一步让黑棋连成五子。",
  "你执黑，堵住白棋下一步能赢的位置。",
  "你执黑，连成四子，两端都要空着。",
  "你执黑，让两条线各出现一个不同的取胜点。",
];
function courseFor(i, l, ticket) {
  // In-flight paid tickets must keep their exact layout, puzzle and hints.
  const source = ticket?.oldLevel ?? l;
  if (ticket?.version === 2) return plan(i, source);
  if (ticket?.version === 3) return gradedPlan(i, plan(i, source));
  return routes[i][l];
}
function gameRules(i, l, ticket) {
  const p = courseFor(i, l, ticket);
  if (voyageFor(i)) return p.rule;
  if (p.graded) return gradedRule(i, p);
  if (i === 0) return p.rule;
  if (i === 1)
    return [
      "四张牌相加能得 24，试着找出组合。",
      "每次合并两个数，用完四张牌凑出 24。",
      "试试先合并两张牌，再用另两张牌搭配。",
      "保留分数试一试，用完四张牌得到 24。",
    ][p.tier];
  if (i === 2 && soloStage(i, l)) return goalRules[p.tier];
  if (i === 4) return "选出正确答案，帮火箭完成 " + p.count + " 次加速。";
  if (i === 5) return "点击空位旁的数字，按从小到大排列。步数不限。";
  if (i === 7) return "记住 " + p.count + " 颗星的位置，灯灭后点亮它们。";
  if (i === 8) return "找出唯一不同的一个，完成 " + p.rounds + " 轮。";
  if (i === 9 && p.turn) return "选好拼片，点旋转调整方向，再放进轮廓。";
  return rules[i];
}
function stageChess(p) {
  if (p.layout) return Array.from(p.layout, Number);
  const { n, tier, ch, step } = p;
  for (let trial = 0; trial < 400; trial++) {
    const a = Array(n * n).fill(0),
      mid = rand(n - 6) + 3,
      y = rand(n - 6) + 3;
    const dirs = shuffle(directions),
      amount = tier === 3 ? 2 : 1;
    const team = tier === 1 ? 2 : 1;
    for (let k = 0; k < amount; k++) {
      const [dx, dy] = dirs[k],
        offset = rand(2) ? 1 : -1;
      const where = (v) => (y + dy * v * offset) * n + mid + dx * v * offset;
      const offsets =
        tier <= 1
          ? ch === 0
            ? [-2, -1, 1, 2]
            : [-3, -2, -1, 1]
          : rand(2)
            ? [-2, -1, 1]
            : [-1, 1, 2];
      for (let d of offsets) a[where(d)] = team;
      if (tier === 3) a[where(Math.min(...offsets) - 1)] = 2;
    }
    const target = 4 + ch + Math.floor(step / 2);
    for (let v of [1, 2]) {
      const missing = target - a.filter((x) => x === v).length;
      const cells = shuffle(
        range(a.length).filter((j) => !a[j] && j !== y * n + mid),
      );
      for (let j of cells.slice(0, missing)) a[j] = v;
    }
    if (
      a.some((v, j) => v && chessScores(a, n, j, v).some((x) => x.length >= 5))
    )
      continue;
    if (
      a.some(
        (v, j) =>
          !v &&
          [1, 2].some(
            (c) =>
              (tier > 1 || c !== team) &&
              chessScores(a, n, j, c).some((x) => x.length >= 5),
          ),
      )
    )
      continue;
    if (a.filter((v, j) => !v && meetsGoal(a, n, j, tier)).length === 1)
      return a;
  }
  throw Error("无法生成残局 " + p.l);
}
function courseMath(p) {
  if (p.graded) return arithmeticLesson(p);
  if (p.ch !== 2 && p.ch !== 5) return arithmetic(p.tier, p.count);
  const rows = [];
  while (rows.length < p.count) {
    const x = 11 + rand(35 + p.step),
      y = 10 + rand(29),
      z = 2 + rand(8);
    const a = 2 + rand(5),
      b = 1 + rand(4);
    const sub = rand(2);
    const [q, v, tip] =
      p.ch === 2
        ? sub
          ? [
              x + y + " − " + y,
              x,
              "从 " +
                (x + y) +
                " 先减去 " +
                (y - (y % 10)) +
                "，再减 " +
                (y % 10) +
                "。",
            ]
          : [
              x + " + " + y,
              x + y,
              "先加整十数 " + (y - (y % 10)) + "，再加 " + (y % 10) + "。",
            ]
        : sub
          ? [
              "(" + a + " + " + b + ") × " + z,
              (a + b) * z,
              "先算括号里的 " + a + " + " + b + "。",
            ]
          : [
              "(" + (a + b) * z + " − " + b * z + ") ÷ " + z,
              a,
              "先算括号里的减法，再除以 " + z + "。",
            ];
    if (rows.some((r) => r.q === q)) continue;
    rows.push({
      q,
      v,
      tip,
      choices: shuffle([v, v + 1, v - 1, v + rand(7) + 3]),
    });
  }
  return rows;
}
const oddPairs = [
  [
    "未末",
    "土士",
    "日目",
    "己已",
    "千干",
    "木本",
    "石右",
    "玉王",
    "大太",
    "夫天",
    "白百",
    "人入",
    "申甲",
    "夕歹",
  ],
  [
    "戊戌",
    "乌鸟",
    "冶治",
    "侯候",
    "辩辨",
    "拔拨",
    "微徽",
    "晴睛",
    "己巳",
    "拆折",
    "汩汨",
    "衰衷",
    "祈祷",
    "竞竟",
    "簇族",
    "买卖",
  ],
];
function oddSet(p) {
  const style = p.style ?? p.ch;
  const set =
    style < 4
      ? range(12).map((i) => [
          "f" + style + "-" + i + "a",
          "f" + style + "-" + i + "b",
        ])
      : oddPairs[style - 4].map((x) => Array.from(x));
  const pairs = shuffle(set).slice(0, p.rounds);
  const targets = shuffle(range(p.n * p.n)).slice(0, p.rounds);
  if (p.targets > 1) {
    const size = p.n * p.n;
    return {
      pairs,
      targets: targets.map((first) => [
        first,
        ...shuffle(range(size).filter((j) => j !== first)).slice(
          0,
          p.targets - 1,
        ),
      ]),
    };
  }
  return { pairs, targets };
}
function starLocations(p) {
  return shuffle(range(p.n * p.n)).slice(0, p.count);
}
function pairLayout(p) {
  return shuffle([...range(p.pairs), ...range(p.pairs)]);
}
function tangramLayout(p) {
  if (!p.tile)
    return {
      shape: p.l === 0 ? pieces : silhouettes[p.l === 10 ? 0 : 1],
      view: p.l === 0 ? "-76 -76 152 152" : "-1 -1.5 6 6",
    };
  const { w, h, poly } = p.tile;
  const edge = Math.max(w, h) + 0.64;
  return {
    shape: poly.map((pts) => "M" + pts.map((x) => x.join(" ")).join("L") + "Z"),
    view: [(w - edge) / 2, (h - edge) / 2, edge, edge].join(" "),
  };
}
function activeRules(i, l) {
  if (run?.version) return gameRules(i, l, run);
  const old = oldSlots.indexOf(run?.oldLevel ?? l);
  if (i === 2 && old < 4) return goalRules[old];
  if (i === 0 && old === 3) return "从 25 倒数到 1。";
  if (i === 8) return "找出唯一不同的一个，完成 " + [3, 4, 4, 5][old] + " 轮。";
  return rules[i];
}
function shapeSignature(poly, turns) {
  const a = poly.map(
    ([x, y]) =>
      [
        [x, y],
        [-y, x],
        [-x, -y],
        [y, -x],
      ][turns % 4],
  );
  const left = Math.min(...a.map((v) => v[0])),
    top = Math.min(...a.map((v) => v[1]));
  return a
    .map(([x, y]) => [x - left, y - top].join(","))
    .sort()
    .join(";");
}
function turnsNeeded(p, source, target, turns) {
  if (!p?.turn) return 0;
  const face = shapeSignature(p.tile.poly[target], 0);
  return range(4).find(
    (r) => shapeSignature(p.tile.poly[source], turns + r) === face,
  );
}
