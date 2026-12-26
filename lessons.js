// Deterministic rules shared by the browser, the offline course builder and tests.
function sudokuStep(board, n, preferred) {
  if (n === 9) return nineStep(board, preferred);
  const boxes = n / 2,
    units = range(n * 3).map(() => []);
  board.forEach((_, i) => {
    const r = Math.floor(i / n),
      c = i % n;
    units[r].push(i);
    units[n + c].push(i);
    units[2 * n + 2 * Math.floor(r / 2) + Math.floor(c / boxes)].push(i);
  });
  const choices = board.map((v) => (v ? 0 : (1 << n) - 1));
  for (const unit of units) {
    let used = 0;
    for (const i of unit) if (board[i]) used |= 1 << (board[i] - 1);
    for (const i of unit) choices[i] &= ~used;
  }
  const single = (m) => m && !(m & (m - 1));
  const singles = [];
  choices.forEach((mask, i) => {
    if (single(mask)) singles.push(i);
  });
  if (singles.length) {
    const i = singles.includes(preferred) ? preferred : singles[0];
    return { i, v: Math.log2(choices[i]) + 1, singles };
  }
  // A digit with only one legal home in an entire row, column or box.
  for (let j = 0; j < units.length; j++) {
    let once = 0,
      repeated = 0;
    for (const i of units[j]) {
      repeated |= once & choices[i];
      once |= choices[i];
    }
    const only = once & ~repeated;
    if (!only) continue;
    const bit = only & -only;
    return {
      i: units[j].find((i) => choices[i] & bit),
      v: Math.log2(bit) + 1,
      unit: ["行", "列", "宫"][Math.floor(j / n)],
    };
  }
}
function sudokuLesson(spec) {
  const { n, puzzle, solution } = spec;
  const a = Array.from(puzzle, Number),
    sol = Array.from(solution, Number);
  const blank = range(a.length).filter((i) => !a[i]);
  return { a, n, sol, blank };
}

function winningMoves(a, n, color) {
  return range(a.length).filter(
    (j) =>
      !a[j] && directions.some((d) => lineInfo(a, n, j, color, d).length >= 5),
  );
}
function attackPoints(a, n, j) {
  if (a[j]) return [];
  return [
    ...new Set(
      chessScores(a, n, j, 1)
        .filter((o) => o.length === 4)
        .flatMap((o) => o.ends),
    ),
  ];
}
function forcingStarts(a, n, tier) {
  const starts = [];
  for (let j = 0; j < a.length; j++) {
    const blocks = attackPoints(a, n, j);
    if (blocks.length !== 1) continue;
    const b = a.slice(),
      reply = blocks[0];
    b[j] = 1;
    if (winningMoves(b, n, 1).length !== 1) continue;
    b[reply] = 2;
    if (winningMoves(b, n, 2).length) continue;
    const next = range(b.length).filter((x) => meetsGoal(b, n, x, tier));
    if (next.length) starts.push([j, reply, next[0]]);
  }
  return starts;
}
// After an initial forcing move, White must stop the immediate five.
// On the next turn White can close only one end of an open four / fork.
function tacticalStep(p, a, ply) {
  const n = p.n;
  if (p.setup && !ply)
    return {
      moves: p.line.map((s) => s[0]),
      reply: (move) => p.line.find((s) => s[0] === move)[1],
      goal: "逼白棋补防",
      tip: "先造一个只有一头能延伸的四连，逼白棋来挡。",
    };
  if (ply === p.moves - 1 && p.moves > 1)
    return {
      moves: winningMoves(a, n, 1),
      goal: "完成五连",
      tip: "白棋只能挡住一处，找另一处能连五的位置。",
    };
  const moves = range(a.length).filter((j) => meetsGoal(a, n, j, p.tier));
  const goal = p.readBoard
    ? "判断攻防"
    : ["一步连五", "防守堵截", "造活四", "双线冲四"][p.tier];
  const tip = [
    "观察黑棋已有的四颗，找能连成五子的位置。",
    "白棋下一手能连五，先封住缺口。",
    "让四颗黑棋连在一起，两端都留空。",
    "让两个方向同时威胁连五。",
  ][p.tier];
  const replies = new Map(
    moves.map((move) => [move, attackPoints(a, n, move)[0]]),
  );
  return { moves, goal, tip, reply: (move) => replies.get(move) };
}

// Each row references hands in the existing library. Groups are selected by
// simplest available solution, not by the magnitude of the printed numbers.
const handIndex = [
  10, 21, 39, 138, 134, 414, 365, 187, 75, 159, 161, 59, 320, 19, 182, 241, 148,
  193, 106, 457, 209, 395, 120, 339, 469, 286, 69, 239, 458, 167, 5, 8, 1, 7,
  11, 13, 14, 22, 21, 24, 347, 480, 441, 410, 177, 473, 443, 482, 364, 388, 4,
  2, 5, 6, 7, 9, 1, 0, 3, 8,
];
function focusLesson(l) {
  const n = l < 6 ? 3 : l < 20 ? 4 : l < 40 ? 5 : 6,
    count = n * n;
  const group =
    l < 6
      ? Math.floor(l / 3)
      : l < 20
        ? Math.floor((l - 6) / 3)
        : l < 40
          ? Math.floor((l - 20) / 4) + 1
          : Math.floor((l - 40) / 4) + 3;
  const values = range(count).map((i) => i + 1);
  const reverse = (a) => a.slice().reverse();
  const ends = (a) =>
    a.map((_, i) => (i % 2 ? a[a.length - 1 - (i >> 1)] : a[i >> 1]));
  const odds = values.filter((v) => v % 2),
    evens = values.filter((v) => v % 2 === 0);
  const [title, rule, order] = [
    ["顺数", "从 1 开始，按顺序点亮所有数字。", values],
    ["倒数", "从 " + count + " 倒数到 1。", reverse(values)],
    ["隔数跳", "从 1 开始，每次加 2。", values.map((i) => i * 2 - 1)],
    [
      "倒着跳",
      "从 " + count * 2 + " 开始，每次减 2。",
      reverse(values.map((i) => 2 * i)),
    ],
    ["奇偶接力", "先从小到大点奇数，再从小到大点偶数。", [...odds, ...evens]],
    ["两头找", "最小、最大轮流点，向中间靠拢。", ends(values)],
    [
      "折返跑",
      "先从小到大点奇数，再从大到小点偶数。",
      [...odds, ...reverse(evens)],
    ],
    [
      "双向跳",
      "只看偶数，从最小、最大两头交替点。",
      ends(values.map((i) => i * 2)),
    ],
  ][group];
  return { n, order, title: n + "×" + n + " " + title, rule };
}
function gradedPlan(i, p) {
  const { l, ch, step } = p;
  if (l >= 60) return p;
  const base = { ...p, graded: true };
  switch (i) {
    case 0:
      return { ...base, ...focusLesson(l) };
    case 1: {
      const tier = l < 3 ? 0 : l < 30 ? 1 : l < 40 ? 2 : l < 50 ? 1 : 3;
      const title =
        l < 3
          ? "加法热身"
          : l < 10
            ? "凑出 24"
            : ["", "乘法搭桥", "逆向拆数", "两组搭配", "巧用除法", "分数魔法"][
                ch
              ];
      return { ...base, hand: packs24[tier][handIndex[l]], tier, title };
    }
    case 2: {
      const tactic = gradedBoards.chess[l];
      const title =
        l < 5
          ? "一步连五"
          : l < 10
            ? "防守堵截"
            : [
                "",
                "判断攻防",
                "活四取胜",
                "双线取胜",
                "冲四接活四",
                "冲四接双线",
              ][ch];
      return { ...base, ...tactic, title };
    }
    case 3: {
      const board = gradedBoards.sudokus[l];
      return {
        ...base,
        ...board,
        manual: l >= 10,
        title: board.n + "×" + board.n + " · " + board.count + " 空",
      };
    }
    case 4:
      return {
        ...base,
        count: 4 + Math.floor(l / 12),
        title: [
          "十以内",
          "进位加法",
          "退位减法",
          "进退组合",
          "乘法口诀",
          "乘除互逆",
          "先乘后算",
          "先除后算",
          "括号优先",
          "括号混算",
          "两组运算",
          "综合挑战",
        ][Math.floor(l / 5)],
      };
    case 5: {
      const n = l < 28 ? 3 : 4,
        count =
          l < 28
            ? 3 + Math.floor((l * 17) / 27)
            : 21 + Math.floor(((l - 28) * 19) / 31);
      return { ...base, n, count, title: n + "×" + n + " · " + count + " 步" };
    }
    case 6: {
      const pairs = Math.min(12, 3 + Math.floor(l / 5));
      const n =
        pairs === 3 ? 3 : pairs === 5 || pairs === 10 ? 5 : pairs > 8 ? 6 : 4;
      const hunt = l < 25 ? 0 : 1 + Math.floor((l - 25) / 5);
      return {
        ...base,
        n,
        pairs,
        hunt,
        delay: 960 - 7 * l,
        title: pairs + " 对" + (hunt ? " · 寻找 " + hunt + " 对" : "伙伴"),
      };
    }
    case 7: {
      const sequence = l >= 30;
      const count = sequence
        ? 4 + Math.floor((l - 30) / 5)
        : 2 + Math.floor(l / 5);
      const n = l < 10 ? 3 : l < 20 ? 4 : l < 30 ? 5 : l < 40 ? 4 : 5;
      const duration = sequence ? 870 - 10 * (l - 30) : 3700 - 40 * l;
      return {
        ...base,
        n,
        count,
        duration,
        sequence,
        title: (sequence ? "按顺序" : "记位置") + " · " + count + " 颗",
      };
    }
    case 8: {
      const n = l < 6 ? 3 : l < 23 ? 4 : 5;
      const rounds = 3 + Math.floor(l / 15);
      const targets = l < 25 ? 1 : l < 50 ? 2 : 3;
      const style =
        l < 4
          ? 0
          : l < 10
            ? 1
            : l < 17
              ? 2
              : l < 25
                ? 3
                : l < 31
                  ? 1
                  : l < 36
                    ? 2
                    : l < 40
                      ? 3
                      : l < 50
                        ? 4
                        : 5;
      return {
        ...base,
        style,
        rounds,
        n,
        targets,
        title:
          ["找颜色", "看表情", "找发结", "辨方向", "形近字", "细辨笔画"][
            style
          ] +
          " · " +
          targets +
          " 处",
      };
    }
    case 9: {
      const preset = Math.max(0, 4 - Math.floor(l / 5));
      const rotate = l < 25 ? 0 : Math.min(6, 1 + Math.floor((l - 25) / 4));
      const silhouette = l >= 50;
      return {
        ...base,
        preset,
        rotate,
        turn: rotate > 0,
        silhouette,
        title:
          l === 0 || l === 10 || l === 20
            ? p.title
            : silhouette
              ? "剪影拼图"
              : rotate
                ? "旋转拼合"
                : preset
                  ? "补齐 " + (7 - preset) + " 块"
                  : "独立拼图",
      };
    }
  }
}
function gradedRule(i, p) {
  switch (i) {
    case 0:
      return p.rule;
    case 1:
      if (p.l < 3) return "四张牌相加得 24，先试试加法。";
      return [
        "用完四张牌，凑出 24。",
        "把 24 拆成两个因数，试试乘法。",
        "试着先想最后一步，再凑出需要的数。",
        "把四张牌分成两组，再合并两个结果。",
        "用完四张牌，试试用除法搭桥。",
        "保留中间的分数，最后凑出 24。",
      ][p.ch];
    case 2:
      return p.setup
        ? "先冲四逼白棋防守，再造" + (p.tier === 2 ? "活四" : "双线") + "取胜。"
        : p.moves === 2
          ? p.tier === 2
            ? "造出两头都空的四连，等白棋挡住一头再赢。"
            : "同时威胁两个方向，等白棋防守后连五。"
          : p.readBoard
            ? "你执黑。能连五就取胜，否则挡住白棋。"
            : goalRules[p.tier];
    case 3:
      if (p.n === 9) return nineRules[p.skill];
      return p.hidden
        ? "每行、列、宫不重复。找某个数唯一能放的位置。"
        : p.manual
          ? "自己找空格，行、列、宫都不能重复。"
          : rules[i];
    case 4:
      return "选对 " + p.count + " 道题，帮飞机穿过云层。";
    case 5:
      return "把数字从小到大排好，右下角留空。步数不限。";
    case 6:
      return p.hunt
        ? "前 " + p.hunt + " 对按指定图案找，之后自由配对。"
        : rules[i];
    case 7:
      return p.sequence
        ? "记住星星出现的先后，再按顺序点亮。"
        : "记住 " + p.count + " 颗星的位置，灯灭后点亮它们。";
    case 8:
      return "每轮找出 " + p.targets + " 处不同，共 " + p.rounds + " 轮。";
    case 9:
      return p.silhouette
        ? "观察整幅剪影，转动拼片，找准落点。"
        : p.turn
          ? "选好拼片，旋转到合适的角度再放入。"
          : rules[i];
  }
}
// Keyed by the upcoming level number displayed to the player.
const newSkills = [
  {
    4: "从 9 倒着数到 1。",
    7: "换成 4×4，自己记住下一个数。",
    13: "每次加 2，跳着找数字。",
    19: "先点奇数，再点偶数。",
    37: "从最小和最大两头轮流找。",
    53: "先顺着点奇数，再倒着点偶数。",
    57: "轮流点最小和最大的偶数。",
  },
  {
    4: "光靠加法不够了，试试减法。",
    11: "先把 24 拆成两个因数。",
    21: "从 24 倒推最后一步。",
    31: "分两组计算，再合并结果。",
    41: "这次一定要用到除法。",
    51: "中间出现分数也可以继续算。",
  },
  {
    6: "轮到你挡住白棋的五连。",
    11: "自己判断进攻还是防守。",
    21: "白棋会挡一头，记得补上另一头。",
    31: "同时在两个方向威胁连五。",
    41: "先逼白棋补防，再造活四。",
    51: "先冲四，再找两条线的交点。",
  },
  {
    11: "换成 6×6，自己选空格，每宫填 1 到 6。",
    41: "找一找，哪个数只剩一个位置能填？",
  },
  {
    6: "个位满十，向十位进一。",
    11: "个位不够减，向十位借一。",
    21: "试试乘法口诀。",
    26: "用乘法口诀算除法。",
    31: "先算乘除，再算加减。",
    41: "有括号时，先算括号里。",
    51: "先分别算好左右两组。",
    56: "括号和乘除法一起上场。",
  },
  {
    13: "最少要走 10 步，试着先摆好第一行。",
    29: "换成 4×4，先排好第一行和第一列。",
    44: "最少要走 30 步，可以慢慢想。",
  },
  { 26: "先找指定的一对，记住翻到的其他牌。", 46: "现在有 12 对伙伴要找。" },
  {
    11: "在 4×4 里记住亮起的位置。",
    21: "换成 5×5，试着把星星连成图。",
    31: "星星会逐个亮起，按相同顺序点回来。",
    41: "记住 6 颗星的顺序，试着分成两组。",
  },
  {
    5: "留意表情的小变化。",
    11: "看看蝴蝶结在哪一边。",
    18: "观察箭头的朝向。",
    26: "每轮有两处不同，两处都要找到。",
    41: "仔细比较形近字。",
    51: "每轮找出三处笔画差异。",
  },
  {
    21: "这次七块拼片都由你来摆。",
    26: "选中拼片，试着旋转再放好。",
    51: "拼片分界线藏起来了，从轮廓的角开始。",
  },
];
function puzzleTurns(p) {
  const turns = Array(7).fill(0);
  const rotate = shuffle([0, 1, 2, 4, 5, 6]).slice(0, p.rotate);
  for (const [j, i] of rotate.entries()) {
    const steps =
      i === 5
        ? 1
        : p.silhouette
          ? 2 + ((p.l + j) % 2)
          : 1 + ((p.l + j) % Math.min(p.rotate, 3));
    turns[i] = (4 - steps) % 4;
  }
  return turns;
}

// One new arithmetic skill per five levels. Include plausible mistakes such
// as forgetting a carry, using a neighbouring multiple or ignoring brackets.
function arithmeticLesson(p) {
  const rows = [],
    phase = Math.floor(p.l / 5),
    step = p.l % 5;
  for (let trial = 0; rows.length < p.count && trial < 400; trial++) {
    const i = rows.length;
    const x = 2 + rand(4 + step),
      y = 2 + rand(8),
      z = 2 + rand(8),
      product = x * y;
    const tens = step * 10,
      a = 5 + rand(5),
      b = 10 - a + rand(a);
    let q,
      v,
      tip,
      trap = [];
    if (p.strategy !== undefined) {
      const factor = 3 + rand(3 + (p.l % 4));
      if (p.strategy === 0) {
        const value = 12 + 10 * (p.l % 4) + rand(8);
        q = value + " × " + factor;
        v = value * factor;
        tip =
          "把 " +
          value +
          " 拆成 " +
          (value - (value % 10)) +
          " 和 " +
          (value % 10) +
          "，分别乘 " +
          factor +
          " 再相加。";
        trap = [v - factor, v + factor, v - 10];
      } else if (p.strategy === 1) {
        const base = (2 + (p.l % 4)) * 10,
          diff = (i % 2 ? 1 : -1) * (1 + rand(3));
        q = base + diff + " × " + factor;
        v = (base + diff) * factor;
        tip =
          "先算 " +
          base +
          " × " +
          factor +
          "，再" +
          (diff > 0 ? "加" : "减") +
          " " +
          Math.abs(diff) +
          " × " +
          factor +
          "。";
        trap = [(base - diff) * factor, base * factor, v + diff];
      } else {
        const total = 10 * (2 + rand(1 + (p.l % 4)));
        const sub = i % 2 !== 0,
          small = 3 + rand(14),
          first = total + (sub ? small : -small);
        q =
          first +
          " × " +
          factor +
          (sub ? " − " : " + ") +
          small +
          " × " +
          factor;
        v = total * factor;
        tip =
          "两边都有 × " +
          factor +
          "，先把 " +
          first +
          " 和 " +
          small +
          (sub ? " 相减。" : " 相加。");
        trap = [v + 10 * factor, v - factor, v + total, v + factor];
      }
    } else if (phase === 0) {
      const sum = 4 + step + rand(7 - step),
        part = 1 + rand(sum - 1);
      v = i % 2 ? sum - part : sum;
      q = i % 2 ? sum + " − " + part : sum - part + " + " + part;
      tip =
        i % 2
          ? "试着从 " + sum + " 往回数 " + part + " 下。"
          : "从较大的数接着往上数。";
    } else if (phase <= 3) {
      const add = phase === 1 || (phase === 3 && i % 2 === 0);
      const m = a + tens + (phase === 3 ? 10 : 0);
      const k = b + (phase === 3 ? 10 * (1 + rand(3)) : 0);
      v = add ? m + k : m;
      q = add ? m + " + " + k : m + k + " − " + k;
      tip = add
        ? "个位先凑十，记得向十位进 1。"
        : "个位不够减，从十位借 1 个十。";
      trap = [v - 10, v + 10, v + 2];
    } else if (phase <= 5) {
      const divide = phase === 5 && i % 3 !== 2;
      v = divide ? x : product;
      q = divide ? product + " ÷ " + y : x + " × " + y;
      tip = divide
        ? "想一想，" + y + " 乘几等于 " + product + "？"
        : "先算 " + (x - 1) + " × " + y + "，再加一个 " + y + "。";
      trap = divide ? [x - 1, x + 1, y] : [product - x, product + y, x + y];
    } else if (phase <= 7) {
      const divide = phase === 7 && i % 2 === 0;
      const prefix = 10 + rand(20 + 10 * step);
      const middle = divide ? product + " ÷ " + y : x + " × " + y;
      const result = divide ? x : product;
      const sub = i % 3 === 1;
      v = prefix + result;
      q = sub ? v + " − " + middle : prefix + " + " + middle;
      if (sub) v = prefix;
      tip = "先算 " + middle + "，再算前面的" + (sub ? "减法。" : "加法。");
      trap = [v + 10, v - 10, v + y];
    } else if (phase <= 9) {
      const divide = phase === 9 && i % 2 === 0;
      const diff = 1 + rand(4 + step);
      q = divide
        ? "(" + (product + diff) + " − " + diff + ") ÷ " + y
        : "(" + (x + diff) + " + " + z + ") × " + y;
      v = divide ? x : (x + diff + z) * y;
      tip = divide
        ? "先算括号里的差，再想乘法口诀。"
        : "先算括号里的和，再乘 " + y + "。";
      trap = [divide ? x + diff : x + diff + z * y, v + y, v - y];
    } else {
      const extra = 2 + rand(8);
      const first =
        phase === 10 ? x + " × " + y : "(" + (x + z) + " − " + z + ") × " + y;
      const second =
        phase === 10 && i % 2 === 0
          ? z + " × " + extra
          : z * extra + " ÷ " + extra;
      const rest = phase === 10 && i % 2 === 0 ? z * extra : z;
      const sub = i % 2 !== 0 && product > rest;
      v = product + (sub ? -rest : rest);
      q = first + (sub ? " − " : " + ") + second;
      tip =
        phase === 10
          ? "分别算出左右两组的结果，最后再合起来。"
          : "括号先算，再分别完成乘法和除法。";
      trap = [product + rest, product - rest, v + y, v - 10, v + 10];
    }
    if (rows.some((row) => row.q === q)) continue;
    const others = [
      ...new Set(
        [...trap, v - 1, v + 1, v + 2, v + 3].filter(
          (d) => d !== v && d > 0 && d < (p.strategy === undefined ? 250 : 500),
        ),
      ),
    ];
    rows.push({ q, v, tip, choices: shuffle([v, ...others.slice(0, 3)]) });
  }
  if (rows.length !== p.count) throw Error("口算题组不足 " + p.l);
  return rows;
}
