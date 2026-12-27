// Each vector piece is drawn in its own 100-unit square. The same silhouettes
// appear in the cover and on the touch targets.
const relic = {
  beacon:
    path("M6 88L16 75L30 69H72L96 87L84 94H17Z", "#183755") +
    path("M27 80L36 29H64L73 80Z", "#fff4d7") +
    path("M34 42L65 34L68 47L31 56ZM29 66L69 57L72 70L27 79Z", "#ef4639") +
    rect(24, 29, 52, 7, 2, "#123454") +
    rect(33, 13, 34, 18, 3, "#713526") +
    rect(38, 15, 24, 14, 2, "#ffef91") +
    rect(48, 12, 4, 20, 1, "#713526") +
    path("M19 15L50 2L81 15Z", "#ff5540") +
    rect(44, 67, 12, 15, 5, "#283457") +
    star(50, 20, 0.58, "white"),
  lens:
    circle(45, 52, 40, "#123247") +
    circle(45, 50, 35, "#e68832") +
    circle(45, 48, 31, "#ffcd53") +
    circle(45, 48, 25, "#8c401d") +
    circle(45, 48, 21, "#ffe164") +
    circle(45, 48, 14, "#fff") +
    path("M55 39H71V26L97 49L71 72V59H55Z", "#fff7cf"),
  rock:
    path("M6 70L19 37L40 16L65 19L83 37L94 79L65 90L25 88Z", "#102d40") +
    path("M9 68L24 33L44 17L67 24L81 36L69 58L34 71Z", "#61879a") +
    path("M44 17L67 23L81 37L58 34L24 47Z", "#9cbbbd") +
    path("M27 76L47 37L67 35L55 67Z", "#3a556b") +
    path("M50 83L66 55L87 55L92 79Z", "#2e4a69") +
    path("M7 81Q30 93 45 86Q62 94 94 83L77 92H25Z", "#83e5ed"),
  crystal:
    path("M8 40L29 13H71L92 40L50 92Z", "#432267") +
    path("M14 40L32 18H68L86 40L50 85Z", "#e070ff") +
    path("M14 40L32 18L43 40L50 85Z", "#9e45f7") +
    path("M32 18H68L60 40H43Z", "#fff1ff") +
    path("M43 40L60 40L50 85Z", "#ffb6ea") +
    star(74, 30, 0.76, "white"),
  mirror:
    '<g transform="rotate(-45 50 50)">' +
    rect(2, 37, 96, 28, 9, "#202f42") +
    rect(3, 34, 94, 25, 8, "#ffa63d") +
    rect(8, 35, 84, 20, 6, "#fff6ae") +
    rect(12, 37, 76, 15, 4, "#16aed6") +
    path(
      "M12 40H88L82 44H14ZM27 51L40 37H47L35 51ZM59 51L72 37H76L63 51Z",
      "white",
    ) +
    circle(7, 46, 3, "#925526") +
    circle(93, 46, 3, "#925526") +
    "</g>",
  bot:
    rect(45, 8, 8, 20, 4, "#493530") +
    circle(49, 9, 8, "#d8560d") +
    circle(48, 7, 5, "#ffe96f") +
    rect(8, 66, 84, 28, 12, "#272935") +
    seq(5, (j) => rect(13 + 16 * j, 71, 9, 18, 3, "#646064")) +
    rect(21, 52, 58, 28, 9, "#8e431b") +
    rect(26, 57, 48, 18, 5, "#ff9b1c") +
    rect(40, 65, 20, 5, 2, "#ffe379") +
    rect(2, 28, 96, 27, 10, "#663817") +
    rect(7, 15, 86, 51, 16, "#602f22") +
    rect(10, 17, 80, 46, 15, "#ffab18") +
    rect(24, 17, 30, 4, 2, "#ffed9e") +
    rect(15, 24, 70, 35, 13, "#122b3a") +
    rect(23, 30, 16, 3, 2, "#335368") +
    rect(28, 35, 8, 15, 4, "#71fffa") +
    rect(64, 35, 8, 15, 4, "#71fffa") +
    '<path d="M44 46Q50 53 56 46" fill="none" stroke="#77fdfa" stroke-width="3"/>',
  stump:
    circle(50, 57, 42, "#3c592b") +
    path(
      "M9 83Q24 68 20 28H79Q78 69 95 80L79 78L64 91L37 85L18 92L21 78Z",
      "#553b23",
    ) +
    path(
      "M16 80L29 63L28 36H72L76 67L86 77L72 73L58 84L61 54L50 81L31 73L24 85L34 54Z",
      "#9c5326",
    ) +
    '<ellipse cx="49" cy="30" rx="34" ry="21" fill="#ffc77a" stroke="#5e391f" stroke-width="6"/><ellipse cx="49" cy="30" rx="20" ry="11" fill="none" stroke="#bc773c" stroke-width="4"/>' +
    path(
      "M71 63Q55 30 99 27Q98 54 71 63M21 69Q2 66 1 42Q28 48 21 69",
      "#76ba2d",
    ) +
    circle(79, 41, 5, "#c2e551"),
  dock:
    '<ellipse cx="49" cy="81" rx="41" ry="14" fill="#295442"/><ellipse cx="49" cy="78" rx="33" ry="10" fill="#ffe662"/>' +
    rect(29, 10, 8, 71, 3, "#552b20") +
    path(
      "M35 14Q51 2 68 14L92 15L80 30L90 47Q74 54 61 46Q46 40 35 48Z",
      "#9c2c14",
    ) +
    path(
      "M35 12Q51 0 68 12L88 13L77 28L85 44Q74 49 61 42Q46 36 35 44Z",
      "#ff4639",
    ) +
    star(57, 24, 0.67, "#fff5b6") +
    circle(33, 10, 7, "#ffdc6b"),
  battery:
    rect(39, 6, 22, 23, 5, "#234439") +
    rect(20, 14, 60, 77, 11, "#144048") +
    rect(24, 18, 52, 69, 9, "#fff599") +
    rect(29, 22, 42, 60, 7, "#088775") +
    path("M54 23L33 57H47L43 79L67 43H53L60 23Z", "#fff06f"),
  nova:
    path(
      "M50 4L64 32L96 36L73 59L79 91L50 76L21 91L27 59L4 36L36 32Z",
      "#eb802f",
    ) +
    path(
      "M50 4L64 32L96 36L71 55L76 84L50 70L23 84L29 55L4 36L36 32Z",
      "#ffdf65",
    ) +
    path("M50 4V47L4 36L36 32ZM50 47L96 36L71 55L76 84Z", "#fff9ba"),
};
function voyageCover(i) {
  const piece = [
    relic.beacon,
    relic.bot,
    relic.nova,
    rect(6, 6, 88, 88, 12, "#bc3027") +
      rect(11, 11, 78, 78, 10, "#ffe0a1") +
      label(50, 69, 55, "字", "#a52a23"),
  ][i - firstFleet];
  return svg(
    "0 0 260 168",
    '<image href="assets/voyages.png" x="-27" y="' +
      (-2 - 171 * (i - firstFleet)) +
      '" width="684" height="684"/>' +
      group(
        "translate(172 76) rotate(9) scale(.77)",
        circle(50, 52, 51, "#1a21477a") + piece,
      ),
  );
}
const pieceIcon = (name, cls = "") =>
  '<span class="q-piece ' +
  cls +
  '">' +
  svg("0 0 100 100", relic[name]) +
  "</span>";
const cellTitle = (k, n) =>
  "第" + (Math.floor(k / n) + 1) + "行第" + ((k % n) + 1) + "列";
function mapBase(p, robot) {
  const n = p.n,
    divs = seq(
      n - 1,
      (i) =>
        '<path d="M' +
        (i + 1) * 100 +
        " 0v" +
        n * 100 +
        "M0 " +
        (i + 1) * 100 +
        "h" +
        n * 100 +
        '"/>',
    );
  return (
    '<div class="q-map" style="--side:' +
    n +
    '">' +
    seq(n * n, (k) => {
      const piece =
        k === p.start
          ? robot
            ? ""
            : "lens"
          : k === p.goal
            ? robot
              ? "dock"
              : "beacon"
            : p.gems.includes(k)
              ? robot
                ? "battery"
                : "crystal"
              : p.walls.includes(k)
                ? robot
                  ? "stump"
                  : "rock"
                : "";
      const title =
        cellTitle(k, n) +
        ({
          lens: "光源",
          beacon: "灯塔",
          dock: "终点",
          battery: "电池",
          crystal: "水晶",
          rock: "暗礁",
          stump: "树桩",
        }[piece] || "");
      const html = piece
        ? pieceIcon(piece)
        : robot
          ? k === p.start
            ? '<span class="q-start">起</span>'
            : ""
          : "<i></i>";
      return robot || piece
        ? '<div class="q-cell" aria-label="' + title + '">' + html + "</div>"
        : '<button class="q-cell" aria-label="' +
            title +
            ' 放镜" onclick="tap(' +
            k +
            ')">' +
            html +
            "</button>";
    }) +
    '<svg aria-hidden="true" class="q-wire" viewBox="0 0 ' +
    n * 100 +
    " " +
    n * 100 +
    '"><g stroke="' +
    (robot ? "#16381799" : "#a1faff88") +
    '" stroke-width="2.5" stroke-dasharray="6 4">' +
    divs +
    '</g><g class="q-ray"></g></svg></div>'
  );
}
function rayGraphic(p, ray) {
  const xy = (k) => [(k % p.n) * 100 + 50, Math.floor(k / p.n) * 100 + 50],
    coords = ray.path.map(xy);
  if (ray.edge) {
    const [x, y] = coords.at(-1);
    coords.push([x + [0, 50, 0, -50][ray.d], y + [-50, 0, 50, 0][ray.d]]);
  }
  const line =
    'fill="none" stroke-linejoin="round" stroke-linecap="round" d="M' +
    coords.join("L") +
    '"';
  return (
    "<path " +
    line +
    ' stroke="#ff8716" stroke-width="16" opacity=".72"/><path ' +
    line +
    ' stroke="#ffed56" stroke-width="9"/><path class="glint" ' +
    line +
    ' stroke="#fff" stroke-width="4" stroke-dasharray="20 14"/>'
  );
}
