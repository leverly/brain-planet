const names = [
  "舒尔特方格",
  "24 点挑战",
  "五子棋",
  "迷你数独",
  "口算星球",
  "数字华容道",
  "翻牌配对",
  "闪烁方格",
  "找异类",
  "七巧板",
  ...voyages.map((v) => v.name),
];
const types = [
    "全部游戏",
    "专注观察",
    "数学计算",
    "逻辑策略",
    "记忆训练",
    "空间想象",
    "科学编程",
    "语言文字",
    "规划自主",
  ],
  cat = [1, 2, 3, 3, 2, 5, 4, 4, 1, 5, ...voyages.map((v) => v.type)],
  ages = [
    "7–15",
    "9–15",
    "7–15",
    "7–15",
    "7–12",
    "7–15",
    "7–12",
    "7–15",
    "7–12",
    "7–15",
    ...voyages.map((v) => v.age),
  ];
const bg = [
  "#84ccff",
  "#ffb38c",
  "#ffd574",
  "#70dfc6",
  "#c2a6ff",
  "#ffcc80",
  "#fcabca",
  "#989aff",
  "#87e2e2",
  "#93c4ff",
  ...voyages.map((v) => v.sky),
];
const icons = {
  home: "M3 10L12 3L21 10V20H15V14H9V20H3Z",
  heart: "M12 21L4 13C-3 5 7 0 12 7C17 0 27 5 20 13Z",
  chart: "M4 20V12H8V20ZM10 20V4H14V20ZM16 20V8H20V20Z",
  shield: "M12 2L21 6V12Q21 19 12 22Q3 19 3 12V6ZM8 12L11 15L16 9",
  play: "M6 4L20 12L6 20Z",
  back: "M20 12H4L11 5M4 12L11 19",
  clock: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14",
  pad: "M8 5H16Q21 5 22 17Q22 22 16 16H8Q2 22 2 17Q3 5 8 5ZM6 11H10M8 9V13M15 12H15.3M18 10H18.3",
};
const icon = (n, fill = "none") =>
  svg(
    "0 0 24 24",
    '<path d="' +
      icons[n] +
      '" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="' +
      fill +
      '"/>',
  );
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog");
let data = JSON.parse(localStorage.brain1 || "null") || {
    fav: [],
    done: [],
    minutes: 15,
  },
  tab = 0,
  filter = 0,
  age = 0,
  id = -1,
  level = 0,
  token = 0,
  last = Date.now();
data.done = names.map((_, i) => data.done?.[i] ?? 0);
function save() {
  localStorage.brain1 = JSON.stringify(data);
}
function btn(t, f, c = "") {
  return '<button class="' + c + '" onclick="' + f + '">' + t + "</button>";
}
function modal(s) {
  dlg.innerHTML = s;
  if (!dlg.open) dlg.showModal();
}
function head() {
  $("#bar").innerHTML =
    btn(
      compassMark() + "脑力星球",
      "home(0,0)",
      "brand",
    ) +
    "<nav>" +
    ["游戏大厅", "我的收藏", "成长记录"]
      .map((t, i) =>
        btn(
          icon(["home", "heart", "chart"][i]) + t,
          "home(" + i + ",0)",
          tab == i && id < 0 ? "active" : "",
        ),
      )
      .join("") +
    "</nav>" +
    headerStars() +
    btn(icon("shield") + "家长中心", "parentPanel()", "parent") +
    '<span class="avatar">' +
    svg("-50 -78 100 130", bunny()) +
    "</span>";
  $(".parent").setAttribute("aria-label", "家长中心");
}
function parentPanel() {
  modal(
    "<h2>家长中心</h2><p>每次连续游玩多久提醒休息？</p>" +
      [10, 15, 20]
        .map((m) =>
          btn(
            m + " 分钟",
            "data.minutes=" + m + ";save();parentPanel()",
            m == data.minutes ? "primary" : "",
          ),
        )
        .join("") +
      "<p>提醒会在练习下方显示 10 秒，无需确认。回到大厅再开局或刷新后重新计时。收藏和完成次数只保存在本机浏览器。</p>" +
      btn("完成", "dlg.close()", "primary"),
  );
}
let startTime = 0, restUntil = 0;
function showRestNote() {
  if (id < 0) return;
  const now = Date.now();
  const note = $(".rest-note");
  if (!ended && !dlg.open && data.minutes > 0 && now - startTime >= data.minutes * 60000) {
    startTime = now;
    restUntil = now + 10000;
  }
  if (now >= restUntil) {
    note?.remove();
    return;
  }
  // No focus, scrolling or acknowledgement. A new round only inherits
  // the remaining display time, never a fresh timer or a second reminder.
  if (!note)
    $(".play").insertAdjacentHTML(
      "beforeend",
      '<div class="rest-note" role="status">放松双手，看看远处吧。</div>',
    );
}
setInterval(showRestNote, 1000);
function matches(i) {
  const [low, high] = ages[i].split("–").map(Number);
  return (
    (!age || (low <= [0, 9, 12, 15][age] && high >= [0, 7, 10, 13][age])) &&
    (!filter || (filter === -1 ? !!voyageFor(i)?.studio : filter === cat[i])) &&
    (tab != 1 || data.fav.includes(i))
  );
}
function fav(i) {
  data.fav = data.fav.includes(i)
    ? data.fav.filter((x) => x != i)
    : [...data.fav, i];
  save();
  home();
}
function home(t = tab, f = filter) {
  token++;
  restUntil = 0;
  dlg.close();
  stars = loadStars();
  run = null;
  id = -1;
  tab = t;
  filter = f;
  head();
  let list = names.map((_, i) => i).filter(matches);
  main.innerHTML =
    (tab === 0 ? coverStory(list) : "") +
    '<div class="line"><h2>' +
    icon(["pad", "heart", "chart"][tab]) +
    ["探索图鉴", "我的收藏", "成长记录"][tab] +
    "</h2>" +
    (tab == 2
      ? "累计完成 " + names.reduce((a, _, i) => a + countWins(i), 0) + " 局"
      : '<select aria-label="年龄筛选" onchange="age=+this.value;home()">' +
        ["全部年龄", "7–9 岁", "10–12 岁", "13–15 岁"]
          .map(
            (x, i) =>
              '<option value="' +
              i +
              '" ' +
              (age == i ? "selected" : "") +
              ">" +
              x +
              "</option>",
          )
          .join("") +
        "</select>") +
    "</div>" +
    (tab == 2
      ? ""
      : '<div class="chips">' +
        [0, -1, ...types.slice(1).map((_, i) => i + 1)]
          .map((i) =>
            btn(
              i === -1 ? "本期上新" : types[i],
              "home(tab," + i + ")",
              filter === i ? "primary" : i === -1 ? "newFilter" : "",
            ),
          )
          .join("") +
        "</div>") +
    (tab === 2 ? growth() : "") +
    '<div class="cards">' +
    (tab == 2 ? names.map((_, i) => i) : list)
      .map(
        (i) =>
          '<article><button class="card" onclick="' +
          startAction(i) +
          '"><div style="background:linear-gradient(145deg,#ffffff40,transparent),' +
          bg[i] +
          '">' +
          plate(i) +
          '<small class="levelPatch">' +
          cardProgress(i) +
          "</small>" +
          "</div><strong>" +
          names[i] +
          "</strong><footer>" +
          (tab == 2
            ? completed(i) + "/" + sizes[i] + " 关 · " + countWins(i) + " 局"
            : types[cat[i]] + " · " + ages[i] + " 岁") +
          "</footer><b>" +
          icon("play", "currentColor") +
          '</b></button><button aria-label="收藏' +
          names[i] +
          '" aria-pressed="' +
          data.fav.includes(i) +
          '" class="fav" onclick="fav(' +
          i +
          ')">' +
          icon("heart", data.fav.includes(i) ? "currentColor" : "none") +
          "</button></article>",
      )
      .join("") +
    "</div>" +
    (tab === 0 && list.includes(2) ? localChess() : "") +
    (tab != 2 && !list.length
      ? "<center>这里还没有游戏，点卡片上的爱心即可收藏。<br>" +
        btn("浏览全部", "age=0;home(0,0)", "primary") +
        "</center>"
      : "");
  const active=$(".chips .primary");
  if(active)active.parentNode.scrollLeft=Math.max(0,active.offsetLeft-44);
}
function randomGame() {
  let l = names.map((_, i) => i).filter(matches);
  if (l.length) recommend(l[Math.floor(Math.random() * l.length)]);
  else
    modal(
      "<p>这个年龄段暂时没有匹配的游戏。</p>" +
        btn("查看全部", "age=0;home(0,0)", "primary"),
    );
}
