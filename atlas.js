// Painted illustrations are used within the story exercises.
function plate(i) {
  const classic = i < 14 || i === 41;
  const col = classic ? 5 : 3,
    j = classic ? (i === 41 ? 14 : i) : (i - 14) % 9;
  const sheet = classic ? "classic" : ["bay", "ridge", "port"][Math.floor((i - 14) / 9)];
  return `<svg aria-hidden="true" class="plate" viewBox="${(j % col) * 100 + 1} ${Math.floor(j / col) * 100 + 1} 98 98" preserveAspectRatio="none"><image href="assets/${sheet}.png" width="${col * 100}" height="300" preserveAspectRatio="none"/></svg>`;
}
const compassMark = () =>
  svg(
    "0 0 48 48",
    '<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M24 0L28 19L48 24L28 28L24 48L19 28L0 24L19 19Z" fill="#db9639"/><path d="M38 10L28 28L10 38L20 20Z" fill="currentColor"/><circle cx="24" cy="24" r="3" fill="#fbf1d2"/>',
  );
const practiceTints = [
  "#bbdcff",
  "#ffcfbe",
  "#a8efdf",
  "#dbd0ff",
  "#ffe797",
  "#fcd3aa",
  "#f6c9f1",
  "#c0ccff",
  "#baf3c8",
  "#bfeaff",
];
const focusSkills = [
  "视觉搜索",
  "运算组合",
  "攻防推演",
  "排除推理",
  "心算策略",
  "路径规划",
  "位置记忆",
  "顺序记忆",
  "辨别差异",
  "图形拼合",
  "空间推演",
  "程序设计",
  "路径推理",
  "词义辨析",
  "视觉追踪",
  "方向转换",
  "筛选信息",
  "细节观察",
  "切换规则",
  "图像记忆",
  "工作记忆",
  "路径记忆",
  "联想记忆",
  "逆序回想",
  "发现规律",
  "条件推理",
  "等量代换",
  "空间想象",
  "对称推理",
  "工程设计",
  "故事排序",
  "寻找证据",
  "因果推理",
  "提取信息",
  "组织表达",
  "想象表达",
  "时间管理",
  "统筹安排",
  "权衡取舍",
  "定位错误",
  "比较方法",
  "自我检查",
];
function categoryIcon(i) {
  const paths = [
    "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v5M1 12h5M12 18v5M18 12h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    "M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m-5 0 5-5M14 16h7M14 20h7",
    "M9 3h6v6H9zM12 9v4M6 16v-3h12v3M3 16h6v6H3zM15 16h6v6h-6z",
    "M12 5C9 1 4 3 5 7Q0 10 4 14C1 19 9 24 12 19C15 24 23 19 20 14Q24 10 19 7C20 3 15 1 12 5V19M5 7l3 2M19 7l-3 2M4 14h3M20 14h-3",
    "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10",
    "M8 7l-6 5 6 5M16 7l6 5-6 5M14 3l-4 18",
    "M3 4q6-1 9 2 3-3 9-2v15q-6-1-9 2-3-3-9-2zM12 6v15",
    "M8 5H4v16h16V5h-4M8 3h8v5H8zM8 14l3 3 5-6",
  ];
  return svg(
    "0 0 24 24",
    `<path d="${i === -1 ? "M9 3L7 9l-6 2 6 2 2 6 2-6 6-2-6-2zM18 2v5M15.5 4.5h5M19 15v6M16 18h6" : paths[i]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`,
  );
}
function modelPanel(i) {
  return `<div class="model-panel" style="--tint:${practiceTints[i % practiceTints.length]}">${exerciseModel(i)}</div>`;
}
function exerciseCard(i, history) {
  const saved = data.fav.includes(i);
  const note = history
    ? completed(i) + "/" + sizes[i] + " 关 · " + countWins(i) + " 局"
    : focusSkills[i] + " · " + ages[i] + " 岁";
  return `<article>
    <button class="card" onclick="${startAction(i)}">
      ${modelPanel(i)}
      <strong>${names[i]}</strong><footer>${note}</footer>
      <small class="levelPatch">${cardProgress(i)}</small><b>${icon("play", "currentColor")}</b>
    </button>
    <button aria-label="收藏${names[i]}" aria-pressed="${saved}" class="fav" onclick="fav(${i})">
      ${icon("heart", saved ? "currentColor" : "none")}
    </button>
  </article>`;
}
function coverStory(list) {
  const waiting = list
    .filter((i) => stars.tickets[keyOf(i, currentStage(i))])
    .sort(
      (a, b) =>
        stars.tickets[keyOf(b, currentStage(b))].serial -
        stars.tickets[keyOf(a, currentStage(a))].serial,
    );
  const i = waiting[0] ?? [29, 14, 20, 21].find((j) => list.includes(j)) ?? list[0];
  if (i == null) return "";
  const resume = waiting.length > 0;
  const stage = currentStage(i);
  const swap = svg(
    "0 0 24 24",
    '<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q2 0 4-3M15 8q2-2 4-2h2m-3-3 3 3-3 3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  );
  return `<section class="atlas-hero">
    <img class="orbit" src="assets/orbit.svg" alt="" fetchpriority="high">
    <div class="brief">
      <small><span>${svg("0 0 24 24", path("M14 1 3 14H10L9 23 21 9H14Z", "#ffdf55"))}${resume ? "继续练习" : "今日推荐"}</span>${types[cat[i]]} · 第 ${stage + 1} 关</small>
      <h1>${names[i]}</h1>
      <p>${practicePrompt(i, stage)}</p>
      <div class="expedition">
        ${btn(icon("play", "currentColor") + (resume ? "继续这一关" : "开始练习　−" + prices.start + " 分"), startAction(i), "depart")}
        ${btn(swap + "随机推荐", "randomGame()", "sun")}
      </div>
    </div>
  </section>`;
}
