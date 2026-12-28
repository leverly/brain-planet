// One vector model per exercise. Draw once, then reuse the same model in the
// catalogue, recommendations and practice views, even when opened as file://.
function buildModels() {
  const materials = {
    snow: ["#ffffff", "#f3fbff", "#c7e1ff", "#94abde"],
    ink: ["#546790", "#253658", "#131e39", "#0b1130"],
    ocean: ["#59c8ff", "#2b87ff", "#2453ee", "#153cba"],
    violet: ["#caa3ff", "#9561ff", "#6737de", "#4720a7"],
    berry: ["#ffb0d8", "#ff60a1", "#ef3266", "#c91f59"],
    lime: ["#bcfb79", "#80dc41", "#3ab95c", "#229057"],
    mint: ["#78ffe4", "#25d9b6", "#03ab9d", "#087f86"],
    sun: ["#fff998", "#ffda47", "#ffac17", "#ed7914"],
    coral: ["#ffba77", "#ff8148", "#ff5239", "#cf3527"],
    sky: ["#93f5ff", "#36ceff", "#1492ea", "#0a61ba"],
    sand: ["#fff1b2", "#ffda87", "#ffb653", "#e98a34"],
  };
  const fill = (m) => "url(#model-" + m + ")";
  const dark = (m) => materials[m][3];
  const at = (x, y, d, a = 0, k = 1) => group(`translate(${x} ${y}) rotate(${a}) scale(${k})`, d);
  const line = (d, c = "#fff", w = 3, extra = "") =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none" ${extra}/>`;
  const text = (x, y, str, size, c = "white") =>
    `<text x="${x}" y="${y}" fill="${c}" font-family="Arial Rounded MT Bold, Arial, PingFang SC, sans-serif" font-weight="900" text-anchor="middle" font-size="${size}">${str}</text>`;
  const orb = (x, y, r, m) =>
    circle(x, y, r, fill(m + "Orb")) + circle(x - r * 0.34, y - r * 0.49, r * 0.16, "#ffffff95");
  const badge = (x, y, w, h, m, r = 9, z = 5) =>
    rect(x - w / 2, y - h / 2 + z, w, h, r, dark(m)) +
    rect(x - w / 2, y - h / 2, w, h, r, fill(m)) +
    `<rect x="${x - w / 2 + 1}" y="${y - h / 2 + 1}" width="${w - 2}" height="${h - 2}" rx="${r - 1}" stroke="#ffffff89" stroke-width="1.7" fill="none"/>`;
  const chip = (x, y, content, m, angle = 0, k = 1) =>
    at(
      x,
      y,
      badge(0, 0, 44, 44, m, 11) + text(0, 10, content, 29, m === "snow" ? "#2d51cf" : "white"),
      angle,
      k,
    );
  const beam = (x, y, end, angle, m = "ocean") => at(x, y, badge(0, 0, end, 13, m, 6, 3), angle);
  const block = (x, y, m, k = 1) =>
    at(
      x,
      y,
      path("M0-24L23-12V13L0 26L-23 13V-12Z", fill(m)) +
        path("M23-12V13L0 26V1Z", "#1a19664d") +
        path("M0-24L23-12L0 1L-23-12Z", "#ffffff65") +
        line("M-22-12L0 1L22-12M0 1V24", "#ffffff92", 1.5),
      0,
      k,
    );
  const gem = (x, y, m, k = 1) =>
    at(
      x,
      y,
      path("M-24-8L-13-19H13L24-8L0 20Z", fill(m)) +
        path("M-23-8H23L0 20Z", "#10247a31") +
        path("M-9-8L0-19L9-8L0 20Z", "#ffffff68") +
        line("M-22-8H22", "#fff9", 2),
      0,
      k,
    );
  const mark = (x, y, m, k = 1) =>
    at(
      x,
      y,
      path("M0-20L6-7L21-5L11 5L13 20L0 13L-13 20L-11 5L-21-5L-6-7Z", fill(m)) +
        path("M0-20L0 1L-21-5L-6-7Z", "#ffffff66"),
      0,
      k,
    );
  const glass = (x, y, k = 1) =>
    at(
      x,
      y,
      beam(32, 32, 50, 45, "ocean") +
        beam(42, 42, 29, 45, "ink") +
        circle(0, 0, 32, "#294590") +
        circle(0, -3, 32, fill("sky")) +
        circle(0, -3, 26, "#ffffffba") +
        line("M-18-6Q-15-20 0-21", "white", 5),
      0,
      k,
    );
  const paths = (points, edges, m) =>
    edges
      .map(
        ([a, b]) =>
          line("M" + points[a].join(" ") + "L" + points[b].join(" "), "#ffffff", 10) +
          line("M" + points[a].join(" ") + "L" + points[b].join(" "), dark(m), 5),
      )
      .join("") + points.map(([x, y], i) => orb(x, y, 12, i === 0 ? "sun" : m)).join("");
  const arrow = (x, y, rot, m) =>
    at(
      x,
      y,
      path("M-36-11H3V-25L35 0L3 25V11H-36Z", dark(m)) +
        path("M-36-15H3V-29L35-4L3 21V7H-36Z", fill(m)),
      rot,
    );
  const paper = () =>
    badge(0, -3, 86, 104, "snow", 10, 4) +
    line("M-26-32H18M-26-13H26M-26 5H18M-26 23H23", "#879de1", 6);
  const dial = (x, y, r, m) =>
    at(
      x,
      y,
      circle(0, 4, 45, dark(m)) +
        circle(0, 0, 45, fill(m)) +
        circle(0, 0, 36, "white") +
        seq(12, (j) => group("rotate(" + j * 30 + ")", line("M0-28V-31", "#5268a6", 3))) +
        line("M0-18V0L16 9", "#253070", 6) +
        orb(0, 0, 5, "coral"),
      -9,
      r / 45,
    );
  const models = [];
  function gridKeys(n, nums, color, base, angle) {
    const size = 114 / n,
      half = (n - 1) / 2;
    return at(
      0,
      -2,
      badge(0, 0, 128, 128, base, 17, 7) +
        seq(n * n, (i) => {
          const m = color(i),
            x = ((i % n) - half) * size,
            y = (Math.floor(i / n) - half) * size - 2;
          return m
            ? badge(x, y, size - 4, size - 5, m, 6, 3) +
                text(
                  x,
                  y + size * 0.21,
                  nums[i] ?? "",
                  size * 0.65,
                  m === "snow" ? "#263977" : "white",
                )
            : rect(x - size / 2 + 2, y - size / 2 + 2, size - 4, size - 4, 6, "#17236346");
        }),
      angle,
      0.92,
    );
  }
  // The first ten exercises use their actual objects and valid visual examples.
  models[0] = gridKeys(3, "629417853", (i) => (i === 4 ? "sun" : "snow"), "ocean", -9);
  models[1] = ["ocean", "violet", "coral"]
    .map((m, i) =>
      at(
        [-42, 43, 0][i],
        [6, 4, -5][i],
        badge(0, 0, 70, 93, m, 11, 5) +
          rect(-30, -41, 60, 82, 7, "#ffffff28") +
          text(0, 13, [6, 8, 24][i], i === 2 ? 39 : 42) +
          mark(-21, -30, "snow", 0.26) +
          mark(21, 29, "snow", 0.26),
        [-24, 23, -3][i],
      ),
    )
    .join("");
  const board = (n, step, m) =>
    badge(0, 0, n * step + 14, n * step + 14, m, 14, 10) +
    seq(n, (j) => {
      const v = (j - (n - 1) / 2) * step,
        r = ((n - 1) * step) / 2;
      return line(`M${v} ${-r}V${r}M${-r} ${v}H${r}`, "#8e541ba8", 1.6);
    });
  models[2] = group(
    "matrix(.99 .25 -.47 .74 0 -3)",
    board(7, 18, "sand") +
      [".......", "..xo...", ".ooxo..", "...xx..", "..oxxo.", "...o...", "......."]
        .map((row, y) =>
          seq(7, (x) =>
            row[x] === "."
              ? ""
              : orb((x - 3) * 18, (y - 3) * 18 - 3, 9, row[x] === "x" ? "ink" : "snow"),
          ),
        )
        .join(""),
  );
  models[3] = gridKeys(
    4,
    "1 3  4 2 1 34 2 ",
    (i) => ([0, 1, 4, 5, 10, 11, 14, 15].includes(i) ? "violet" : "snow"),
    "violet",
    8,
  );
  models[4] =
    at(-40, -19, chip(0, 0, "+", "ocean"), -16, 1.25) +
    chip(19, -32, "−", "mint", 12) +
    chip(51, 15, "÷", "violet", 18, 1.18) +
    chip(-13, 24, "×", "coral", -8, 1.28) +
    orb(-65, 32, 9, "sun");
  models[5] = gridKeys(
    3,
    "1234567 8",
    (i) => (i === 7 ? null : i === 8 ? "ocean" : "sun"),
    "coral",
    8,
  );
  const pairCard = (m, token) =>
    badge(0, 0, 61, 85, "snow", 11, 5) + rect(-26, -38, 52, 76, 7, fill(m)) + token;
  models[6] =
    at(-32, -6, pairCard("violet", gem(0, 0, "sky")), -19) +
    at(31, -3, pairCard("ocean", gem(0, 0, "sky")), 14);
  models[7] =
    gridKeys(3, "", (i) => ([1, 3, 5, 8].includes(i) ? "sun" : "violet"), "ink", -7) +
    star(24, -41, 0.65, "white");
  const bug = (x, y, m, a) =>
    at(
      x,
      y,
      orb(0, -14, 9, "ink") +
        orb(0, 0, 17, m) +
        line("M0-15V16", "#222448", 2) +
        circle(-7, -4, 3, "#222448") +
        circle(7, 4, 3, "#222448"),
      a,
    );
  models[8] =
    bug(-50, -21, "coral", -22) +
    bug(0, -24, "coral", 11) +
    bug(50, -20, "coral", 28) +
    bug(-50, 24, "coral", 23) +
    bug(50, 24, "coral", -12) +
    bug(0, 22, "sun", -5);
  const tangram = [
    ["M0 0H112L56 56Z", "ocean"],
    ["M0 0V112L56 56Z", "sky"],
    ["M112 0V56L84 28Z", "sun"],
    ["M84 28L112 56L84 84L56 56Z", "coral"],
    ["M112 56V112H56Z", "violet"],
    ["M56 56L84 84H28Z", "berry"],
    ["M0 112H56L84 84H28Z", "mint"],
  ];
  models[9] = at(
    0,
    -3,
    group(
      "translate(-56 -56)",
      tangram.map(([d, m]) => group("translate(0 5)", path(d, dark(m)))).join("") +
        tangram
          .map(
            ([d, m]) =>
              `<path d="${d}" fill="${fill(m)}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`,
          )
          .join(""),
    ),
    -10,
  );
  models[10] =
    badge(0, -3, 149, 101, "ink", 18, 7) +
    line("M-63 18H-28V-22H29V20H60", "#ffee88", 6) +
    line("M-63 18H-28V-22H29V20H60", "white", 2) +
    seq(4, (j) =>
      at(
        [-28, -28, 29, 29][j],
        [18, -22, -22, 20][j],
        badge(0, 0, 32, 8, "sky", 3, 2),
        [-45, -45, 45, 45][j],
      ),
    ) +
    orb(-63, 18, 10, "coral") +
    gem(62, 20, "mint", 0.65);
  const bot =
    badge(0, 0, 89, 71, "snow", 25, 6) +
    badge(0, 2, 70, 48, "ink", 20, 1) +
    line("M-13-2V8M13-2V8", "#59ffff", 7) +
    orb(0, -48, 8, "sun") +
    badge(-46, 1, 13, 30, "ocean", 6) +
    badge(46, 1, 13, 30, "ocean", 6);
  models[11] =
    line("M-84-37H-51V52H30V31H82V-28", "#617ab9", 6, 'stroke-dasharray="8 11"') +
    mark(79, -26, "sun", 0.7) +
    at(-9, -1, bot, -10);
  models[12] = paths(
    [
      [-63, 21],
      [-8, -49],
      [52, 21],
      [-65, -21],
      [5, 43],
      [65, -32],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ],
    "ocean",
  );
  models[13] =
    chip(-31, -25, "画", "ocean", -10) +
    chip(25, -29, "龙", "mint", 6) +
    chip(-24, 26, "点", "violet", -6) +
    chip(31, 22, "睛", "coral", 9);
  // Movement, attention and memory.
  const fish = (x, y, m, a, k) =>
    at(
      x,
      y,
      path("M-24 0L-48-18Q-45 0-48 18Z", fill(m)) +
        path("M-18-8L-13-26L13-10Z", fill(m)) +
        `<ellipse rx="34" ry="22" fill="${fill(m + "Orb")}"/>` +
        circle(15, -5, 7, "white") +
        circle(17, -5, 4, "#163365") +
        path("M-1 4Q-23-12-21 7Q-20 18-1 4", fill(m)),
      a,
      k,
    );
  models[14] =
    fish(-41, -27, "ocean", 15, 0.7) +
    fish(-28, 30, "mint", -14, 0.8) +
    fish(29, 3, "coral", -9, 1.26) +
    at(29, -37, path("M-15 9L-22-10L-7 0L0-15L8 0L22-10L16 9Z", fill("sun")), -13);
  models[15] =
    arrow(-14, -27, 0, "ocean") +
    arrow(16, 24, 180, "coral") +
    orb(54, -31, 11, "sun") +
    orb(-53, 30, 11, "mint");
  models[16] =
    at(-34, -16, badge(0, 0, 74, 71, "snow") + text(0, 16, "红", 43, "#3468ff"), -13) +
    at(33, 11, badge(0, 0, 74, 71, "snow") + text(0, 16, "蓝", 43, "#ff4c5d"), 12);
  const house = (color) =>
    badge(0, 12, 64, 48, "snow", 5) +
    badge(-11, 20, 15, 26, "ocean", 4, 1) +
    rect(5, 1, 17, 17, 3, fill("sky")) +
    path("M-42 0L0-38L42 0Z", fill(color)) +
    line("M-40 0L0-38L40 0", dark(color), 4);
  models[17] =
    at(-38, -7, house("coral"), -6) + at(38, -7, house("violet"), 6) + glass(7, 16, 0.72);
  models[18] =
    block(-48, 15, "ocean", 1.35) +
    block(48, 15, "sun", 1.35) +
    block(0, -32, "mint", 0.94) +
    line("M-18-32H-50V-22M18-32H50V-22", "#3856ad", 4, 'stroke-dasharray="5 8"');
  models[19] =
    at(
      -28,
      0,
      badge(0, 0, 85, 77, "ocean", 14) +
        path("M-40-30L-25-54H29L40-30Z", fill("sky")) +
        rect(-8, -31, 18, 25, 2, fill("sun")),
      -10,
    ) + chip(36, 6, "?", "snow", 16, 1.55);
  const berry = (x, y, k) =>
    at(x, y, orb(0, 0, 23, "berry") + path("M-3-19Q2-40 25-34Q22-15-3-19", fill("lime")), 0, k);
  models[20] =
    at(
      23,
      0,
      path("M-35-32H35L24 55H-23Z", fill("snow")) +
        path("M-29-20H29L20 46H-19Z", fill("berry")) +
        line("M3-25L10-58H33", "#3274ef", 7) +
        badge(0, -30, 81, 13, "sky", 5),
      10,
    ) +
    berry(-33, 20, 1.4) +
    berry(-4, 35, 0.78);
  models[21] = at(
    0,
    -4,
    paths(
      [
        [-71, 28],
        [-35, -22],
        [3, 15],
        [38, -36],
        [73, 4],
      ],
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
      ],
      "ocean",
    ) + mark(73, 5, "sun"),
    -4,
  );
  models[22] =
    at(-12, 1, house("violet"), 0, 1.38) + gem(44, -13, "sun", 1.28) + orb(-59, 34, 16, "mint");
  models[23] =
    chip(-52, -8, 1, "ocean", -9) +
    chip(0, -19, 2, "violet") +
    chip(52, -8, 3, "coral", 9) +
    line("M57 24Q8 64-58 30L-36 26M-58 30L-45 46", "#4f55d9", 8);
  // Reasoning, spatial construction and engineering.
  models[24] =
    orb(-73, 7, 16, "berry") +
    block(-35, -12, "ocean", 0.8) +
    orb(2, 7, 16, "berry") +
    block(42, -12, "ocean", 0.8) +
    chip(75, 24, "?", "snow", 10, 0.78) +
    line("M-74 38Q-22 56 29 36", "#6156bd", 3, 'stroke-dasharray="4 7"');
  models[25] = at(-18, -3, paper(), -13) + glass(16, -4, 1.18) + text(15, 3, "?", 34, "#354ea8");
  models[26] =
    badge(0, 46, 69, 13, "ocean", 7) +
    badge(0, 9, 14, 65, "sky", 5) +
    beam(0, -23, 144, 0, "ocean") +
    orb(0, -23, 11, "sun") +
    seq(2, (i) =>
      at(
        i ? 61 : -61,
        0,
        line("M-28 21L0-19L28 21", "#445ba9", 2.5) +
          (i ? block(0, 3, "violet", 0.75) : orb(0, 6, 17, "coral")) +
          badge(0, 22, 64, 12, "sun", 5),
      ),
    );
  models[27] =
    block(-25, -7, "ocean") +
    block(24, -7, "violet") +
    block(-50, 7, "mint") +
    block(49, 7, "coral") +
    block(0, 7, "sky") +
    block(0, 7 - 26, "sun") +
    block(-25, 21, "violet") +
    block(24, 21, "mint") +
    block(0, 35, "ocean");
  models[28] = at(
    0,
    -2,
    path("M-74-29L79-50L3 60L-13 14Z", fill("sky")) +
      path("M-74-29L79-50L-15 5Z", fill("snow")) +
      path("M-15 5L79-50L-5 17L-16 44Z", fill("ocean")) +
      path("M-16 44L-5 17L8 36Z", fill("ink")) +
      path("M-5 17L79-50L22 56Z", fill("violet")),
    4,
  );
  const truck =
    badge(0, 0, 74, 32, "sun", 6) +
    badge(-13, -11, 46, 40, "coral", 6, 3) +
    line("M-26-14H-3M-26-7H-12", "#ffdc85", 3) +
    rect(31, 5, 5, 6, 2, "white") +
    rect(16, -12, 17, 15, 4, "#2550aa") +
    seq(2, (i) => orb(i * 45 - 22, 15, 10, "ink") + circle(i * 45 - 22, 15, 4, "white"));
  models[29] =
    line("M-81 47Q-49-6 0 48Q46-6 81 47", "#4a57c9", 9) +
    seq(3, (i) => badge((i - 1) * 73, 27, 17, 46, "ocean", 4)) +
    badge(0, 8, 174, 14, "sun", 6) +
    at(-16, -17, truck) +
    line("M-60-25H-76M-65-13H-89", "#fff", 5);
  // Language and self-directed practice.
  const panel = (x, y, m, inside, a) =>
    at(x, y, badge(0, 0, 66, 82, "snow", 8, 4) + rect(-28, -35, 56, 69, 6, fill(m)) + inside, a);
  models[30] =
    panel(-50, 3, "ocean", mark(0, 0, "sun"), -17) +
    panel(50, 3, "coral", gem(0, 0, "sky"), 17) +
    panel(0, -8, "violet", orb(0, 0, 18, "sun"), -2);
  const book =
    badge(0, 4, 140, 84, "ocean", 12) +
    seq(2, (i) =>
      group(
        "scale(" + (i ? -1 : 1) + " 1)",
        path("M0-31Q-31-47-64-38V38Q-28 31 0 45Z", fill("snow")) +
          line("M-51-19Q-26-21-12-15M-51-3Q-26-5-12 1M-51 13Q-26 11-12 17", "#8da0e6", 4),
      ),
    );
  models[31] = at(-3, -2, book, -8) + glass(19, -7, 0.95);
  models[32] = at(
    0,
    0,
    line("M-56-31H-27C5-31-5 31 28 31H56M-56 31H-27C5 31-5-31 28-31H56", "#fff", 10) +
      line("M-56-31H-27C5-31-5 31 28 31H56", "#4770ec", 6) +
      line("M-56 31H-27C5 31-5-31 28-31H56", "#ee633b", 6) +
      orb(-56, -31, 17, "ocean") +
      orb(56, 31, 17, "ocean") +
      orb(-56, 31, 17, "coral") +
      orb(56, -31, 17, "coral"),
    -5,
  );
  models[33] =
    at(-11, -5, paper() + rect(-33, -22, 66, 17, 5, "#ffcd3bd0"), -10) +
    at(
      48,
      8,
      badge(0, -6, 19, 88, "sun", 4) +
        path("M-9 38L0 58L9 38Z", fill("sand")) +
        path("M-4 50L0 58L4 50Z", "#324182"),
      32,
    );
  models[34] =
    badge(0, 35, 10, 32, "ink") +
    badge(0, 49, 63, 11, "ocean") +
    line("M-37-11V-5A37 37 0 0 0 37-5V-11", "#3459bb", 9) +
    badge(0, -22, 50, 75, "ocean", 26) +
    seq(3, (j) => line("M-13 " + (-40 + j * 12) + "h26", "#a4efff", 4)) +
    seq(2, (i) =>
      group(
        "scale(" + (i ? -1 : 1) + " 1)",
        line("M54-35Q72-17 54 1M66-43Q92-15 66 10", "#8463df", 5),
      ),
    );
  models[35] =
    at(0, 11, book, -4, 0.92) +
    mark(13, -32, "sun", 1.05) +
    star(-28, -32, 0.78, "white") +
    star(53, -42, 0.53, "white");
  models[36] =
    at(
      -8,
      -4,
      badge(0, 0, 88, 96, "violet", 14) +
        rect(-39, -23, 78, 66, 8, "white") +
        seq(2, (i) => badge(i * 41 - 21, -45, 11, 23, "ink", 5)) +
        seq(6, (i) =>
          rect(
            -29 + (i % 3) * 21,
            -10 + Math.floor(i / 3) * 22,
            12,
            12,
            3,
            fill(i === 1 ? "berry" : "sky"),
          ),
        ),
      -9,
    ) + dial(38, 18, 35, "sun");
  models[37] =
    at(-13, 0, truck, 0, 1.38) +
    line("M-82 40H79", "#5168b4", 6, 'stroke-dasharray="14 12"') +
    block(-37, -16, "ocean", 0.69) +
    block(43, -37, "mint", 0.7);
  const pin =
    path("M0 29Q-44-18-13-30A23 23 0 0 1 19 0Z", fill("coral")) + circle(0, -12, 9, "white");
  models[38] =
    at(
      0,
      8,
      path("M-74-31L-25-43L25-28L74-40V33L25 47L-25 32L-74 47Z", fill("snow")) +
        path("M-25-43L25-28V47L-25 32Z", fill("mint")) +
        line("M-57 16Q-45-23-10 9T47 2", "#4a55d6", 5, 'stroke-dasharray="5 10"'),
      -6,
    ) + at(33, -23, pin, 7);
  models[39] =
    at(
      -16,
      -4,
      seq(8, (i) => group("rotate(" + 45 * i + ")", badge(0, -42, 21, 23, "ocean", 5))) +
        orb(0, 0, 44, "ocean") +
        circle(0, 0, 21, "#152c7a") +
        orb(0, 0, 15, "sky"),
      9,
    ) +
    at(
      38,
      11,
      badge(0, 15, 19, 72, "violet", 8) + line("M-17-34V-24A17 17 0 0 0 17-24V-34", "#8155ed", 12),
      32,
    );
  const flask = (m) =>
    path("M-13-42V-10L-38 32Q-42 46-29 46H29Q42 46 38 32L13-10V-42Z", fill("snow")) +
    path("M-20 8Q-4 4 20 8L34 35Q35 41 25 41H-25Q-35 41-34 35Z", fill(m)) +
    orb(-7, 20, 6, "snow") +
    orb(8, 30, 4, "snow") +
    badge(0, -43, 38, 10, m, 4);
  models[40] =
    at(-36, -4, flask("violet"), -9) + at(38, 5, flask("mint"), 11, 0.88) + orb(8, -46, 9, "sun");
  models[41] =
    at(-9, -5, paper() + badge(0, -48, 39, 14, "ocean", 4), -9) +
    orb(32, 18, 32, "mint") +
    line("M16 19L27 30L48 6", "white", 7);

  const gradients = Object.entries(materials)
    .map(
      ([key, [a, b, c, d]]) =>
        `<linearGradient id="model-${key}" x2=".18" y2="1">
       <stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
     </linearGradient>
     <radialGradient id="model-${key}Orb" cx=".34" cy=".22" r=".8">
       <stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset=".9" stop-color="${c}"/><stop offset="1" stop-color="${d}"/>
     </radialGradient>`,
    )
    .join("");
  return (
    gradients +
    `<g id="model-truck">${truck}</g>` +
    models.map((body, i) => `<g id="exercise-${i}">${body}</g>`).join("")
  );
}
function exerciseModel(i) {
  return `<svg aria-hidden="true" class="model" viewBox="-130 -80 260 160"><use href="#exercise-${i}"/></svg>`;
}
