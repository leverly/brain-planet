const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const group = (t, s) => '<g transform="' + t + '">' + s + "</g>";
const circle = (x, y, r, c) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const path = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
const rect = (x, y, w, h, r, c) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const label = (x, y, s, t, c = "#fff") =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-size="' +
  s +
  '" font-weight="900" fill="' +
  c +
  '">' +
  t +
  "</text>";
const star = (x, y, k, c = "#ffdf59") =>
  group(
    "translate(" + x + " " + y + ") scale(" + k + ")",
    path(
      "M0 -17 Q2 -5 6 -4 L15 0 Q4 2 3 7 L0 17 Q-2 4 -7 3 L-15 0 Q-4 -2 -3 -7Z",
      c,
    ),
  );
const svg = (box, s) =>
  '<svg aria-hidden="true" viewBox="' +
  box +
  '" xmlns="http://www.w3.org/2000/svg">' +
  s +
  "</svg>";
function planet(x, y, k, c = "#7258f6", b = "#aa93ff", ring = "#ffca38") {
  return group(
    "translate(" + x + " " + y + ") scale(" + k + ") rotate(-26)",
    circle(0, 0, 40, c) +
      path("M-37 -15 A40 40 0 0 1 38 -12Q0 5 -37 -15", b) +
      circle(-13, -24, 5, "#ffffff88") +
      path(
        "M-38 -10 C-85 -4 -58 17 0 17 S85 -4 38 -10 L39 -5 Q76 6 0 6 T-39 -5Z",
        ring,
      ),
  );
}
const face =
  circle(-15, 0, 5, "#332963") +
  circle(15, 0, 5, "#332963") +
  circle(-22, 8, 5, "#ff9a9d") +
  circle(22, 8, 5, "#ff9a9d") +
  '<path d="M-6 5 Q0 14 6 5" stroke="#332963" stroke-width="3" stroke-linecap="round" fill="none"/>';
function bunny() {
  return group(
    "rotate(10)",
    rect(-29, -73, 22, 56, 12, "white") +
      rect(7, -73, 22, 56, 12, "white") +
      rect(-23, -64, 10, 35, 6, "#ffadb3") +
      rect(13, -64, 10, 35, 6, "#ffadb3") +
      rect(-43, -40, 86, 74, 35, "white") +
      face,
  );
}
function hero() {
  return svg(
    "0 0 600 260",
    seq(32, (i) =>
      circle((i * 97) % 600, (i * i * 29) % 255, 1 + (i % 3), "#ffffff88"),
    ) +
      planet(490, 65, 0.79, "#ff9861", "#ffca68", "#ffedac") +
      planet(92, 172, 0.51, "#35bbd4", "#79efee", "#e0fcff") +
      star(165, 42, 1) +
      star(405, 35, 0.64, "white") +
      star(498, 171, 1.25) +
      star(62, 87, 0.7, "white") +
      '<path d="M-30 249 Q76 160 159 207 T311 176" fill="none" stroke="#fff9" stroke-width="3" stroke-dasharray="7 9"/>' +
      group(
        "translate(302 158) rotate(-20) scale(.96)",
        path("M-70 -21 Q-135 -53 -187 0 Q-127 43 -70 20", "#ff9843") +
          path("M-80 -14Q-118 -29 -157 0 Q-114 22 -80 12", "#ffed67") +
          path(
            "M-20 -23 Q-56 -92 -111 -68 L-78 -12 M-12 26 Q-56 90 -113 69 L-74 10",
            "#ff624f",
          ) +
          group(
            "translate(-15 -71) rotate(13) scale(.87)",
            circle(0, -10, 69, "#b3f6ff88") +
              '<circle cy="-10" r="68" fill="none" stroke="#ffffffdd" stroke-width="5"/>' +
              bunny() +
              rect(-72, -19, 17, 35, 8, "#ffb531") +
              rect(55, -19, 17, 35, 8, "#ffb531") +
              path("M-53 -36 Q-46 -61 -21 -65 Q-41 -52 -53 -36", "white"),
          ) +
          rect(-93, -24, 29, 48, 8, "#413390") +
          path("M-80 -29 Q42 -81 138 0 Q42 81 -80 29Z", "#d0ddff") +
          path("M-80 -29 Q42 -81 138 0 Q35 34 -80 13Z", "white") +
          path("M79 -36 Q117 -21 138 0 Q115 22 79 36 Q94 0 79 -36", "#ff6552") +
          circle(33, 0, 29, "#5344b4") +
          circle(33, 0, 21, "#49c9fc") +
          circle(27, -7, 7, "#bcfaff") +
          path("M-20 0 Q-70 -22 -125 0 Q-70 24 -20 0", "#ff7157") +
          rect(-50, -48, 28, 20, 10, "white"),
      ) +
      seq(6, (i) =>
        circle(435 + i * 38, 272 - [0, 3, 17, 8, 49, 14][i], 46, "#ffffff38"),
      ),
  );
}
const colors = ["#ff745c", "#7456ed", "#18b795", "#ffb121", "#368ded"];
function tile(x, y, n, c, w = 40) {
  return group(
    "translate(" + x + " " + y + ")",
    rect(0, 5, w, w, 9, "#38266744") +
      rect(0, 0, w, w, 9, c) +
      rect(3, 2, w - 6, 4, 3, "#ffffff44") +
      label(w / 2, w * 0.74, w * 0.65, n, c == "white" ? "#403677" : "white"),
  );
}
function art(i) {
  if (voyageFor(i)?.studio) return studioCover(i);
  if (voyageFor(i)) return voyageCover(i);
  let a = "";
  if (i == 0 || i == 5 || i == 7 || i == 4) {
    let w = i == 5 ? 36 : 34;
    a =
      rect(-63, -58, 126, 126, 17, "#34216145") +
      rect(
        -63,
        -63,
        126,
        126,
        17,
        i == 5 ? "#dc8e34" : i == 7 ? "#443497" : "white",
      ) +
      seq(9, (j) => {
        let n = [
          [6, 2, 9, 4, 1, 7, 8, 5, 3],
          [],
          [],
          [],
          ["+", "−", "×", "8", "=", "2", "÷", "6", "?"],
          [1, 2, 3, 4, 5, 6, 7, "", 8],
          [],
          ["", "", "", "", "", "", "", "", ""],
        ][i][j];
        let c =
          i == 7
            ? [1, 3, 5, 8].includes(j)
              ? "#fff677"
              : "#8370f5"
            : i == 5
              ? n
                ? "#ffc645"
                : "#b57232"
              : i == 0
                ? colors[[4, 4, 4, 4, 0, 4, 4, 4, 4][j]]
                : colors[j % 5];
        return tile((j % 3) * 39 - 56, Math.floor(j / 3) * 39 - 56, n, c, w);
      });
  }
  if (i == 1)
    a = seq(3, (j) =>
      group(
        "rotate(" +
          [-23, 21, 0][j] +
          " 0 49) translate(" +
          [-19, 18, 0][j] +
          " " +
          [0, 0, 7][j] +
          ")",
        rect(-41, -63, 82, 117, 12, "#992e2855") +
          rect(-41, -68, 82, 117, 12, "white") +
          label(-24, -42, 19, [6, 8, 4][j], colors[j]) +
          circle(0, -6, 33, colors[j]) +
          label(0, 7, 39, [6, 8, 24][j]),
      ),
    );
  if (i == 2)
    a =
      rect(-68, -55, 136, 121, 9, "#bd7236") +
      rect(-68, -61, 136, 121, 9, "#ffd788") +
      seq(
        5,
        (j) =>
          rect(-55 + j * 27, -55, 2, 108, 0, "#b67736") +
          rect(-55, -55 + j * 27, 110, 2, 0, "#b67736"),
      ) +
      seq(8, (j) => {
        let x = [0, 1, 2, 1, 2, 3, 3, 4][j] * 27 - 54,
          y = [1, 2, 3, 1, 2, 3, 1, 1][j] * 27 - 54;
        return (
          circle(x, y + 3, 13, "#77390455") +
          circle(x, y, 13, j < 3 || j == 6 ? "#302c50" : "white") +
          circle(x - 4, y - 5, 4, "#ffffff55")
        );
      });
  if (i == 3)
    a =
      rect(-63, -58, 126, 126, 11, "#22746755") +
      rect(-63, -63, 126, 126, 11, "white") +
      seq(16, (j) => {
        let x = (j % 4) * 29 - 57,
          y = Math.floor(j / 4) * 29 - 57;
        return (
          rect(
            x,
            y,
            27,
            27,
            4,
            j == 6 ? "#ffb52d" : j % 4 < 2 == j < 8 ? "#bdf4e7" : "#e0f8f4",
          ) +
          label(
            x + 13,
            y + 21,
            21,
            "12 434? 2 43 32 "[j],
            j == 6 ? "white" : "#207770",
          )
        );
      });
  if (i == 6)
    a =
      group(
        "rotate(-12)",
        rect(-78, -51, 77, 110, 12, "#6143b7") +
          rect(-78, -56, 77, 110, 12, "white") +
          rect(-72, -50, 65, 98, 9, "#9874fa") +
          label(-40, 19, 58, "?"),
      ) +
      group(
        "rotate(16)",
        rect(-6, -57, 84, 115, 12, "#592d9055") +
          rect(-6, -62, 84, 115, 12, "white") +
          group(
            "translate(36 8) scale(.75)",
            circle(0, -15, 50, "#ffdc82") + bunny(),
          ),
      );
  if (i == 8)
    a = seq(9, (j) =>
      group(
        "translate(" +
          ((j % 3) * 47 - 47) +
          " " +
          (Math.floor(j / 3) * 44 - 42) +
          ") scale(.5)",
        circle(0, 0, 39, j == 5 ? "#ff8267" : "#ffd551") +
          face +
          (j == 5 ? rect(-21, -22, 14, 8, 4, "#693953") : ""),
      ),
    );
  if (i == 9) a = pieces.map((p, j) => path(p, palette[j])).join("");
  return svg(
    "0 0 260 168",
    circle(130, 85, 76, "#ffffff29") +
      circle(130, 85, 65, "#ffffff26") +
      star(49, 61, 0.74, "white") +
      star(206, 123, 0.58) +
      star(218, 46, 0.42, "white") +
      circle(62, 127, 4, "#fff9") +
      group(
        "translate(130 83) rotate(" +
          [-7, 0, 9, -6, -7, 6, 0, -7, 0, 0][i] +
          ") scale(.97)",
        a,
      ),
  );
}
const palette = [
  "#ff684e",
  "#ffb519",
  "#7955ee",
  "#1bc495",
  "#418cff",
  "#ff82ad",
  "#274d9d",
];
const pieces = [
  "M-62 -62H62L0 0Z",
  "M-62 -62V62L0 0Z",
  "M62 -62V0L31 -31Z",
  "M0 0L31 -31L62 0L31 31Z",
  "M0 0L31 31H-31Z",
  "M-62 62L-31 31H31L0 62Z",
  "M62 0V62H0Z",
];
