// Printed plates are also the chapter art and the preview art.
function plate(i) {
  const classic = i < 14 || i === 41;
  const col = classic ? 5 : 3,
    j = classic ? (i === 41 ? 14 : i) : (i - 14) % 9;
  const sheet = classic
    ? "classic"
    : ["bay", "ridge", "port"][Math.floor((i - 14) / 9)];
  return `<svg aria-hidden="true" class="plate" viewBox="${(j % col) * 100 + 1} ${Math.floor(j / col) * 100 + 1} 98 98" preserveAspectRatio="none"><image href="assets/${sheet}.png" width="${col * 100}" height="300" preserveAspectRatio="none"/></svg>`;
}
const compassMark = () =>
  svg(
    "0 0 48 48",
    '<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M24 0L28 19L48 24L28 28L24 48L19 28L0 24L19 19Z" fill="#db9639"/><path d="M38 10L28 28L10 38L20 20Z" fill="currentColor"/><circle cx="24" cy="24" r="3" fill="#fbf1d2"/>',
  );
function coverStory(list) {
  const waiting = list
    .filter((i) => stars.tickets[keyOf(i, currentStage(i))])
    .sort(
      (a, b) =>
        stars.tickets[keyOf(b, currentStage(b))].serial -
        stars.tickets[keyOf(a, currentStage(a))].serial,
    );
  const i =
    waiting[0] ?? [29, 14, 20, 21].find((j) => list.includes(j)) ?? list[0];
  if (i == null) return "";
  const titles = {
    29: "峡谷上的第一座桥",
    14: "追踪金冠鱼",
    20: "海湾甜品铺",
    21: "萤火小径",
  };
  const lines = {
    29: "把木梁架在桥墩上，送货车去山那边。",
    14: "记住戴过王冠的小鱼，跟着它穿过水草。",
    20: "记下客人的心愿，端出他们点的甜品。",
    21: "记住萤火虫走过的路，踩亮溪水里的石头。",
  };
  const resume = waiting.length > 0;
  return `<section class="atlas-hero">
 <div><small>${compassMark()}${resume ? "上次停在这里" : "今日探险"}　/　${worlds[i][0]}</small>
 <h1>${resume || currentStage(i) !== 0 ? names[i] : titles[i] || names[i]}</h1>
 <p>${(!currentStage(i) && lines[i]) || gameRules(i, currentStage(i), stars.tickets[keyOf(i, currentStage(i))])}</p>
 <div class="expedition">${btn(icon("play", "currentColor") + (resume ? "继续这一关" : "出发　−3 分"), startAction(i), "depart")}${btn("随机推荐", "randomGame()", "sun")}</div></div>
 </section>`;
}
