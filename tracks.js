// Stable source numbers refer to the original 60 puzzles for each game.
// Keep the seed and puzzle together even when its display number changes.
const legacySize = 60;
const keepTwo = Array.from({ length: 12 }, (_, i) => [5 * i, 5 * i + 4]).flat();
const sources = [
  [0, 3, 6, 9, 12, 15, 18, 20, 24, 28, 32, 36, 40, 44, 48, 52, 59],
  range(60),
  range(60),
  [
    0, 2, 3, 4, 5, 7, 8, 9, 10, 12, 14, 16, 18, 19, 20, 23, 24, 26, 27, 29, 30,
    32, 34, 35, 36, 37, 38, 39, 40, 42, 43, 45, 47, 49, 50, 52, 55, 57, 58, 59,
  ],
  range(60),
  [
    ...range(18).map((k) => Math.ceil((k * 27) / 17)),
    ...range(20).map((k) => 28 + Math.ceil((k * 31) / 19)),
  ],
  keepTwo,
  keepTwo,
  [0, 3, 4, 6, 10, 15, 17, 23, 25, 30, 31, 35, 36, 39, 40, 45, 49, 50, 55, 59],
  [
    0,
    3,
    5,
    8,
    10,
    13,
    15,
    18,
    20,
    24,
    25,
    27,
    28,
    29,
    30,
    32,
    33,
    34,
    36,
    37,
    38,
    39,
    41,
    42,
    44,
    45,
    46,
    47,
    48,
    49,
    ...range(10).map((i) => 50 + i),
  ],
  ...voyages.map(() => []),
];
const arithmeticSkills = ["拆分两位数", "凑整补差", "提取公因数"];
const sizes = sources.map(
  (row, i) =>
    row.length +
    (voyageFor(i)?.stages.length ?? 0) +
    (i === 3 ? nineBoards.length : i === 4 ? arithmeticSkills.length * 4 : 0),
);
const TOTAL = sizes.reduce((a, b) => a + b, 0);
const soloStage = (i, l) => l >= 0 && l < sizes[i];
const rewardBand = (i, l) => Math.min(3, Math.floor((4 * l) / sizes[i]));
const nineSkills = [
  "九宫起步",
  "寻找落点",
  "连续排除",
  "区块排除",
  "数对排除",
  "综合推理",
];
const nineRules = [
  "每行、每列、每个粗框里都要有 1 到 9。",
  "有些数在整行、整列或整宫只有一个位置可放。",
  "找出唯一落点，再观察哪些空格能跟着确定。",
  "如果宫里的某个数只能在一行，这行的宫外就不能再填它。",
  "同组两格都只可能填相同的两个数，其他格就能排除它们。",
  "结合区块和数对排除，找出下一格。",
];
function activePlan(i, l) {
  if (voyageFor(i))
    return { ...voyageFor(i).stages[l], tier: rewardBand(i, l) };
  if (!soloStage(i, l)) return plan(i, legacySize + l - sizes[i]);
  const source = sources[i][l];
  if (source !== undefined) {
    const p = gradedPlan(i, plan(i, source));
    const previous = l ? sources[i][l - 1] : -1;
    const change = Object.entries(newSkills[i]).find(
      ([no]) => no > previous + 1 && no <= source + 1,
    );
    return { ...p, source, preview: change?.[1] };
  }
  const offset = l - sources[i].length;
  const common = { l, graded: true, tier: 3 };
  if (i === 3) {
    const board = nineBoards[offset];
    const title = nineSkills[board.skill];
    return {
      ...common,
      ...board,
      manual: true,
      title: "9×9 · " + title,
      preview:
        board.skill !== nineBoards[offset - 1]?.skill
          ? offset === 0
            ? "换成 9×9，试试用笔记记录候选数。"
            : nineRules[board.skill]
          : null,
    };
  }
  const strategy = Math.floor(offset / 4);
  return {
    ...common,
    strategy,
    title: arithmeticSkills[strategy],
    count: 8,
    preview:
      offset % 4 === 0
        ? [
            "把两位数拆成整十和个位分别算。",
            "先按整十数算，再补回差额。",
            "两个乘积有相同的因数，试试合并计算。",
          ][strategy]
        : null,
  };
}
function stageSeed(i, l) {
  if (voyageFor(i))
    return (
      (i + 1) * 4129117 + Number(voyageFor(i).stages[l].uid.slice(1)) * 35171
    );
  const src = sources[i][l];
  return src === undefined
    ? ((i + 1) * 4129117 + (l + 1) * 35171) >>> 0
    : seeds[i][src];
}
