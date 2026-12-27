// Use the same illustrated stars, mascot and rounded shapes as the lobby.
function pieceToy(p, i, turn) {
  const poly = p.tile.poly[i];
  const xs = poly.map((v) => v[0]),
    ys = poly.map((v) => v[1]);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2,
    cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return svg(
    "-1.15 -1.15 2.3 2.3",
    group(
      "rotate(" + turn * 90 + ") translate(" + -cx + " " + -cy + ")",
      path("M" + poly.map((x) => x.join(" ")).join("L") + "Z", palette[i]),
    ),
  );
}
function setupToys(i) {
  const panel = $(".stage");
  if (voyageFor(i)?.studio) {panel.classList.add("studio");return;}
  if (voyageFor(i)) {
    panel.classList.add("voyage");
    panel.style.setProperty("--atlas-y", 0.32 + (i - firstFleet) * 33.12 + "%");
    return;
  }
  // Reef has its own full-bleed painting. Other phones use portrait backgrounds.
  const scene = i > 3 ? i - 1 : i;
  panel.style.setProperty(
    "--vista",
    [0.6, 50, 99.4][scene % 3] +
      "% " +
      [0.6, 50, 99.4][Math.floor(scene / 3)] +
      "%",
  );
  panel.style.setProperty(
    "--candy",
    [
      "#deefff",
      "#ffdfd4",
      "#ffe9c1",
      "#d0f8f1",
      "#e9e2ff",
      "#ffebc8",
      "#ffe4f1",
      "#dfdeff",
      "#daf7f8",
      "#dbecff",
    ][i],
  );
  panel.style.setProperty(
    "--tray",
    [
      "#3479da",
      "#e86b51",
      "#9d673e",
      "#198573",
      "#8553dd",
      "#c67223",
      "#aa4482",
      "#5241b3",
      "#1c7b8e",
      "#256ec4",
    ][i],
  );
  panel.classList.toggle(
    "modelPieces",
    i === 9 &&
      (run.version ? level > 0 : oldSlots.indexOf(run.oldLevel ?? level) > 1),
  );
}
// Atlas coordinates are the painted bounds in each original 1254px sheet.
// Use them directly as CSS layers, so changing values never bakes text into art.
function paintSheet(sheet, entries) {
  for (const [name, [x, y, w, h]] of Object.entries(entries)) {
    const width = 1254,
      height = 1254;
    document.documentElement.style.setProperty(
      "--art-" + name,
      `url("${sheet}.png") ${(x * 100) / (width - w)}% ${(y * 100) / (height - h)}% / ${(width * 100) / w}% ${(height * 100) / h}% no-repeat`,
    );
  }
}
paintSheet("relics", {
  coral: [8, 9, 612, 604],
  astro: [629, 7, 615, 605],
  ruins: [8, 619, 612, 613],
  glade: [628, 622, 616, 610],
});
paintSheet("keepsakes", {
  cockpit: [8, 7, 615, 603],
  basket: [631, 5, 616, 605],
  field: [4, 614, 619, 618],
  voyage: [625, 614, 624, 619],
});
paintSheet("inlays", {
  nacre: [20, 17, 398, 395],
  aqua: [427, 17, 398, 395],
  amber: [835, 17, 400, 395],
  galaxy: [19, 421, 399, 381],
  nova: [426, 421, 400, 381],
  stone: [835, 420, 400, 382],
  magic: [18, 810, 400, 400],
  berry: [425, 810, 401, 400],
  paper: [835, 810, 400, 400],
});
paintSheet("talismans", {
  sun: [11, 51, 295, 461],
  moon: [323, 51, 295, 461],
  vine: [636, 51, 295, 461],
  sky: [947, 51, 295, 461],
  pearl: [11, 552, 296, 298],
  ice: [320, 552, 295, 298],
  honey: [624, 552, 295, 298],
  scallop: [924, 538, 320, 322],
  wishing: [9, 896, 296, 296],
  plane: [852, 932, 395, 260],
  glass: [618, 889, 229, 325],
  origami: [306, 920, 313, 262],
});
function layMosaic(n, values, selected, blank) {
  const board = $(".board");
  const height = n === 9 ? 3 : 2,
    width = n / height;
  const tracks = (span) =>
    Array(n / span)
      .fill("repeat(" + span + ", minmax(0, 1fr))")
      .join(" 1.5% ");
  board.style.gridTemplateColumns = tracks(width);
  board.style.gridTemplateRows = tracks(height);
  board.style.aspectRatio = "1";
  board.querySelectorAll("button").forEach((cell, i) => {
    const r = Math.floor(i / n),
      c = i % n,
      boxX = Math.floor(c / width),
      boxY = Math.floor(r / height);
    cell.style.gridColumn = 1 + c + boxX;
    cell.style.gridRow = 1 + r + boxY;
    cell.classList.toggle("mint", (boxX + boxY) % 2 === 0);
    cell.setAttribute(
      "aria-label",
      `第${r + 1}行第${c + 1}列，${values[i] || "空格"}`,
    );
    cell.setAttribute("aria-pressed", String(selected === i));
    if (!blank.includes(i) || values[i]) cell.disabled = true;
  });
}
function pearlDrop(index, digit) {
  if (noMotion()) return;
  const source = $("#actions").children[digit],
    target = $(".board").children[index];
  const a = source.getBoundingClientRect(),
    b = target.getBoundingClientRect();
  const pearl = document.createElement("span");
  pearl.className = "pearlDrop";
  pearl.textContent = digit + 1;
  pearl.setAttribute("aria-hidden", "true");
  const x = b.x + b.width / 2 - a.x - a.width / 2,
    y = b.y + b.height / 2 - a.y - a.height / 2;
  pearl.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`;
  $(".stage").appendChild(pearl);
  pearl.animate(
    [
      { transform: "translate(0,0) scale(.88)" },
      {
        transform: `translate(${x * 0.52}px,${y * 0.5 - 24}px) scale(1.07)`,
        offset: 0.5,
      },
      { transform: `translate(${x}px,${y}px) scale(.64)`, opacity: 0 },
    ],
    { duration: 320, easing: "ease-out" },
  ).onfinish = () => pearl.remove();
}
function entrance() {
  const buttons = document.querySelectorAll(
    ".board button,#area .tools button",
  );
  if (noMotion() || id === 7 || id === 2) return;
  buttons.forEach((el, k) => {
    el.animate(
      [
        { opacity: 0, translate: "0 15px", scale: ".84" },
        { opacity: 1, translate: "0 -2px", scale: "1.03", offset: 0.8 },
        { translate: "0 0", scale: "1" },
      ],
      {
        duration: 285,
        delay: Math.min(k * 19, 195),
        fill: "backwards",
        easing: "ease-out",
      },
    );
  });
}
function dotEyes(mood = 0) {
  const eye = (x, closed) =>
    closed
      ? '<path d="M' +
        (x - 5) +
        ' -2 q5 -8 10 0" fill="none" stroke="#372956" stroke-width="4" stroke-linecap="round"/>'
      : circle(x, -4, 5, "#372956") + circle(x - 1.6, -6, 1.65, "white");
  return (
    eye(-13, mood === 1) +
    eye(13, mood === 2) +
    circle(-21, 5, 5, "#ff967d") +
    circle(21, 5, 5, "#ff967d") +
    (mood === 3
      ? circle(0, 7, 5, "#573259")
      : '<path d="M-6 4Q0 13 6 4" fill="none" stroke="#392b55" stroke-width="3.2" stroke-linecap="round"/>')
  );
}
const partners = [
  "月兔",
  "土星",
  "小熊",
  "星星",
  "狐狸",
  "云朵",
  "猫咪",
  "企鹅",
  "西瓜",
  "小花",
  "蘑菇",
  "小猪",
];
paintSheet("storybook", {
  pal0: [22, 6, 275, 320],
  pal1: [310, 40, 319, 265],
  pal2: [636, 22, 293, 299],
  pal3: [939, 19, 314, 290],
  pal4: [12, 333, 297, 306],
  pal5: [310, 346, 321, 260],
  pal6: [639, 325, 291, 312],
  pal7: [945, 323, 299, 316],
  pal8: [10, 640, 295, 289],
  pal9: [310, 636, 309, 287],
  pal10: [623, 639, 312, 287],
  pal11: [937, 640, 315, 296],
  apple0: [10, 939, 300, 307],
  apple1: [320, 939, 301, 307],
  apple2: [634, 939, 299, 307],
  apple3: [945, 939, 300, 307],
});
function friend(x) {
  return (
    '<span aria-hidden="true" class="pal" style="background:var(--art-pal' +
    x +
    ')"></span>'
  );
}
function oddFace(code) {
  const [ch, k] = code.slice(1, -1).split("-").map(Number),
    diff = code.endsWith("b");
  const fruit = ch === 0 && diff ? 3 : k % 3;
  let eyes = dotEyes(ch < 2 && diff ? 1 + (k % 3) : 0),
    extra = "";
  if (ch === 2) {
    const side = diff ? -1 : 1;
    extra = group(
      "translate(" + side * 17 + " -26) rotate(" + side * 14 + ")",
      path(
        "M-14 -4Q-14 -11 0 0Q14 -11 14 -4L14 6Q13 11 0 2Q-13 11 -14 6Z",
        "#8154e8",
      ) + circle(0, 1, 4, "#fff7b7"),
    );
  }
  if (ch === 3) {
    const r = diff ? 90 : 0;
    extra = group(
      "rotate(" + (r + 45 * (k % 3)) + ")",
      rect(-4, -36, 8, 14, 4, "#633987") +
        rect(-4, -12, 8, 48, 4, "#633987") +
        path("M-19 20L0 42L19 20Z", "#633987"),
    );
    eyes = "";
  }
  if (ch === 3) return svg("-48 -48 96 96", extra);
  return (
    '<span class="specimen" style="background:var(--art-apple' +
    fruit +
    ')" aria-hidden="true">' +
    svg("-48 -48 96 96", group("translate(0 8)", eyes + extra)) +
    "</span>"
  );
}
function toyName(x) {
  if (typeof x !== "string") return x;
  if (id === 6 && x === "?") return "未翻开";
  if (x.startsWith("mate")) return partners[Number(x.slice(4))];
  if (x.startsWith("f")) return "图形 " + x;
  return x.includes("<") ? "" : x;
}
function toyCell(x, k) {
  if (id === 1) {
    const size = Math.min(40, Math.floor(116 / String(x).length));
    return (
      '<span class="disc" style="font-size:' + size + 'cqi">' + x + "</span>"
    );
  }
  if (id === 6 && x !== "?") return friend(Number(x.slice(4)));
  if (id === 8 && String(x).startsWith("f")) return oddFace(x);
  if (id === 7 && x)
    return '<span class="starlight" aria-hidden="true"></span>';
  if (id === 6 && x === "?") return "";
  return x;
}

// Keep each tangram polygon as a single hit target. Slightly different
// diagonal paper folds follow each piece into the assembled silhouette.
function foldPaper() {
  const defs = palette
    .map((ink, i) => {
      const from = i % 2 ? "100%" : "0%";
      const to = i % 2 ? "0%" : "100%";
      const tone = (pct) =>
        "color-mix(in srgb," +
        ink +
        " " +
        pct +
        "%," +
        (pct > 85 ? "black" : "white") +
        ")";
      return `<linearGradient id="fold${i}" x1="${from}" x2="${to}" y1="0%" y2="100%">
      <stop stop-color="${tone(68)}"/>
      <stop offset="49.8%" stop-color="${ink}"/>
      <stop offset="50%" stop-color="${tone(86)}"/>
      <stop offset="100%" stop-color="${ink}"/>
    </linearGradient>`;
    })
    .join("");
  $("#area > svg").insertAdjacentHTML(
    "afterbegin",
    "<defs>" + defs + "</defs>",
  );
  document.querySelectorAll("#area svg path").forEach((path) => {
    const hue = palette.indexOf(path.getAttribute("fill"));
    if (hue !== -1) path.setAttribute("fill", "url(#fold" + hue + ")");
  });
}
