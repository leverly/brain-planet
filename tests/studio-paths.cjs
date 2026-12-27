// Legal play traces. These tests run outside the shipped application.
function studioPath(k, l, seed, phase = 0) {
  const list = (n) => Array.from({ length: n }, (_, i) => i);
  const perm = (arr, d = 0) => Studio.mix(arr, seed + 137 * d);
  const ids = (n) => perm(list(n));
  const alt = (s) => s.split("").map(Number);
  switch (k) {
    case 0:
      return ids(4 + l).slice(0, l ? 2 : 1);
    case 1:
      return alt(["222", "0202", "1313", "02132"][l]).map(
        (n, i) => (n + (ids(4)[i] ?? 1)) % 4,
      );
    case 2:
      return alt(["111", "000", "10010"][l]).map(
        (n, i) => ((ids(4)[i] ?? 1) + (n ? 1 + (i % 3) : 0)) % 4,
      );
    case 3:
      return ids(12).slice(0, [1, 2, 2, 3][l]);
    case 4:
      return alt(["0000", "1111", "01011", "21202"][l]).map((r, i) => {
        const n = ids(4)[i] ?? 2;
        return r === 1 ? Math.floor(n / 2) : r === 2 ? 1 - (n % 2) : n % 2;
      });
    case 5:
      return perm(perm(list(9), 2).slice(0, 4 + l), 4).slice(
        0,
        [1, 2, 2, 3][l],
      );
    case 6:
      return alt(["01", "221", "410", "552", "0142"][l]);
    case 7:
      return [
        [0, 1, 2, 6, 10],
        [12, 8, 9, 5, 9, 10],
        [13, 9, 5, 6, 7, 3],
        [9, 10, 6, 2, 1, 0, 4, 8],
      ][l];
    case 8:
      return alt(["012", "201", "234501", "420531"][l]);
    case 9:
      return alt(["102", "1303", "30241", "421"][l]);
    case 10:
      return alt(["10", "13", "20", "10"][l]);
    case 11:
      return alt(["210", "102", "012", "120"][l]);
    case 12:
      return alt(["01", "12", "02", "012"][l]);
    case 13:
      return alt(["033", "0021", "1123", "11222"][l]);
    case 14:
      return [
        [1, 2],
        [4, 8],
        [5, 6, 9, 10],
        [8, 2],
      ][l];
    case 15:
      return alt(["11", "21", "211", "122"][l]);
    case 16:
      return alt(["1032", "2031", "1320", "2301"][l]);
    case 17:
      return alt(["1", "2", "02", "13"][l]);
    case 18:
      return alt(["041523", "051324", "041523"][l]);
    case 19:
      return alt(["13", "12", "01", "234"][l]);
    case 20:
      return alt(["20", "201", "142", "214"][l]);
    case 21:
      return alt(["122", "1000", "21114"][l]);
    case 22:
      return alt(["102", "012", "102", "1302"][l]);
    case 23:
      return alt(["0123", "0231", "0213", "0231"][l]);
    case 24:
      return alt(["14", "03", "234", "034"][l]);
    case 25:
      return alt(["11", "1230", "22", "1235"][l]);
    case 26:
      return l === 2
        ? alt(phase ? "0426" : "5206")
        : perm(list(9), phase ? 2 : 0).slice(0, 4);
    case 27:
      return alt(["110123", "1001230", "11012301"][l]);
  }
}
module.exports = studioPath;
