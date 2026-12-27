const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      let j = rand(i + 1);
      [a[j], a[i]] = [a[i], a[j]];
    }
    return a;
  },
  rand = (n) => randomIndex(n),
  range = (n) => Array.from({ length: n }, (_, i) => i);
const rules = [
  "从 1 开始，按顺序点亮所有数字。",
  "点数字、运算符、再点数字，四张牌凑出 24。",
  "两人轮流落子，横、竖或斜向连成五颗获胜。",
  "点空格填数，行、列和每个粗框内不重复。",
  "选出正确答案，帮火箭完成 5 次加速。",
  "滑动相邻数字，从小到大排列，右下角留空。",
  "每次翻两张牌，找出所有相同的图案。",
  "记住亮起的位置，灯灭后点出它们，顺序不限。",
  "找出唯一不同的图案，完成 3 次观察。",
  "拖动或点选拼片，把它放进对应的轮廓。",
  ...voyages.map((v) => v.stages[0].rule),
];
const hint = (t) => {
    let el = $("#hint");
    el.textContent = t;
    mistakes = t ? mistakes + 1 : 0;
    updateHint();
    if (t) {
      if (mistakes >= 2 && helper) el.textContent += " 试试上方的提示吧。";
      fx("retry");
      motion(
        $("#area"),
        [{ translate: "-4px" }, { translate: "4px" }, { translate: "0" }],
        150,
      );
    }
    if (t && !matchMedia("(prefers-reduced-motion:reduce)").matches)
      el.animate(
        [
          { transform: "translateY(4px)", opacity: 0.4 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 220 },
      );
  },
  info = (t) => ($(".status").textContent = t);

let tap, act, ended;
function openGame(i, l) {
  if (
    !run ||
    !playable(i, l) ||
    stars.tickets[keyOf(i, l)]?.serial !== run.serial
  )
    return stale();
  puzzleSeed = run.seed;
  helper = null;
  mistakes = 0;
  tap = act = null;
  if (id < 0) startTime = Date.now();
  id = i;
  level = l;
  token++;
  ended = false;
  dlg.close();
  head();
  scene(i, l);
  window.scrollTo(0, 0);
  const cfg = run.version ? courseFor(i, l, run) : null;
  games[i](
    cfg?.tier ?? oldSlots.indexOf(run.oldLevel ?? l),
    JSON.parse(localStorage.getItem(snap()) || "{}"),
    cfg,
  );
  entrance();
  updateHint();
  showRestNote();
}
function actions(...labels) {
  $("#actions").innerHTML = labels
    .map((x, i) => btn(x, "act(" + i + ")"))
    .join("");
}
function grid(n, a, cls = () => "", extra = "") {
  $("#area").innerHTML =
    '<div class="board ' +
    extra +
    '" data-cols="' +
    n +
    '" style="grid-template-columns:repeat(' +
    n +
    ',1fr)">' +
    a
      .map(
        (x, i) =>
          '<button aria-label="第' +
          (i + 1) +
          "格 " +
          toyName(x) +
          '" class="' +
          cls(i) +
          '" onclick="if(!ended)tap(' +
          i +
          ')">' +
          toyCell(x, i) +
          "</button>",
      )
      .join("") +
    "</div>";
}
function later(f, ms) {
  let t = token;
  setTimeout(() => {
    if (t == token && !ended) f();
  }, ms);
}
function win(s, origin, message = s) {
  if (ended) return;
  ended = true;
  $("#area").inert = $("#actions").inert = true;
  $(".reset").disabled = $(".clue").disabled = true;
  fx("win");
  finish(s, origin, message);
}
const games = [
  (l, state, p) => {
    let n = p?.n ?? [3, 4, 5, 5][l],
      a = shuffle(range(n * n)),
      k = state.k || 0;
    const value = (x) => (p ? p.order[x] : l === 3 ? n * n - x : x + 1);
    function draw() {
      saveRun({ k });
      info(
        p?.graded && p.l >= 6 && k
          ? "上次 " + value(k - 1) + " · 已点 " + k + "/" + a.length
          : "下一颗星　" + value(k),
      );
      const j = a.indexOf(k),
        row = Math.floor(j / n);
      registerHelp(
        k,
        "看第 " + (row + 1) + " 行，找数字 " + value(k) + "。",
        () => ring(...range(n).map((x) => row * n + x)),
      );
      meter(k, a.length);
      grid(n, a.map(value), (i) =>
        a[i] < k ? "ok" : k === 0 && n === 3 && a[i] === 0 ? "firstTile" : "",
      );
    }
    tap = (i) => {
      if (a[i] != k) return hint("再找找数字 " + value(k));
      hint("");
      if (++k == a.length) {
        const star = $(".board").children[i];
        star.classList.add("ok");
        return win("全部点亮了！", star);
      }
      draw();
      hit(i);
    };
    draw();
  },
  (l, state, p) => {
    const original = shuffle(p?.hand ?? packs24[l][rand(packs24[l].length)]);
    let a = state.a || original,
      sel = state.sel ?? -1,
      op = state.op ?? -1,
      h = state.h || [],
      sign = sign24;
    function draw() {
      saveRun({ a, h, sel, op });
      const route = (p?.graded && solve24(a, "int")) || solve24(a),
        step = route?.[0];
      if (step) {
        const { i, j, op: operation } = step;
        registerHelp(
          a.join(","),
          "试试 " +
            format24(a[i]) +
            " " +
            sign[operation] +
            " " +
            format24(a[j]) +
            "，先点前面的数。",
          () => {
            sel = op = -1;
            draw();
            ring(i, j);
          },
        );
      } else {
        helper = null;
        $("#hint").textContent = "这条路凑不出 24，撤销一步再试，不扣分。";
      }
      updateHint();
      grid(
        a.length,
        a.map(format24),
        (i) =>
          (i == sel ? "on" : "") +
          (format24(a[i]).length > 3 ? " decimal" : ""),
      );
      info(
        a.length == 1
          ? "试试撤销一步"
          : sel < 0
            ? "目标 24"
            : format24(a[sel]) + " " + (op < 0 ? "…" : sign[op] + " ?"),
      );
      actions(...sign, "撤销一步");
      if (op >= 0) $("#actions").children[op].classList.add("selected");
      meter(h.length, 3);
    }
    tap = (i) => {
      hint("");
      if (sel < 0 || op < 0 || sel == i) {
        sel = i;
        op = -1;
        fx("paper");
        return draw();
      }
      let x = a[sel],
        y = a[i];
      if (op == 3 && Math.abs(y) < 1e-9) return hint("不能除以 0");
      h.push([...a]);
      a[sel] = [x + y, x - y, x * y, x / y][op];
      const before = document.querySelectorAll(".board button");
      const outgoing = getComputedStyle(before[i]);
      const face = outgoing.background,
        ink = outgoing.color;
      const row = before[sel].getBoundingClientRect(),
        other = before[i].getBoundingClientRect();
      const merged = sel - Number(i < sel);
      a.splice(i, 1);
      sel = op = -1;
      draw();
      hit(merged, "success", "flip");
      const result = $(".board").children[merged],
        dest = result.getBoundingClientRect();
      motion(result, [
        { translate: row.left - dest.left + "px 0", scale: 0.82 },
        { translate: "0", scale: 1 },
      ]);
      if (!noMotion()) {
        const fly = before[i];
        fly.inert = true;
        fly.style.cssText =
          "position:absolute;pointer-events:none;z-index:2;width:" +
          other.width +
          "px;left:" +
          (other.left - $("#area").getBoundingClientRect().left) +
          "px;top:" +
          (other.top - $("#area").getBoundingClientRect().top) +
          "px";
        fly.classList.add("ghostCard");
        fly.style.background = face;
        fly.style.color = ink;
        $("#area").append(fly);
        fly.animate(
          [
            { translate: "0", scale: 1 },
            {
              translate: dest.left - other.left + "px 0",
              scale: 0.35,
              opacity: 0,
            },
          ],
          210,
        ).onfinish = () => fly.remove();
      }
      if (a.length == 1 && Math.abs(a[0] - 24) < 1e-7) win("正好 24！", result);
    };
    act = (i) => {
      fx();

      if (i == 4) {
        if (h.length) a = h.pop();
        sel = op = -1;
      } else if (sel >= 0) op = i;
      else return hint("先选一张数字牌");
      hint("");
      draw();
    };
    draw();
  },
  (l, state, p) => {
    const solo = l < 4,
      n = p?.n ?? (l === 5 ? 13 : 9);
    let a =
        state.a ||
        (solo ? (p ? stageChess(p) : chessPuzzle(l)) : Array(n * n).fill(0)),
      h = state.h || [];
    let turn;
    function draw() {
      saveRun({ a, h });
      const player = (h.length % 2) + 1;
      if (solo && p?.graded) {
        const ply = h.length / 2;
        turn = tacticalStep(p, a, ply);
        info(
          (p.moves > 1 ? "第 " + (ply + 1) + "/" + p.moves + " 手" : "执黑") +
            " · " +
            turn.goal,
        );
        registerHelp(a.join(""), turn.tip, () => ring(turn.moves[0]));
      } else {
        info(
          solo
            ? "执黑 · " + ["一步连五", "防守堵截", "造活四", "双线冲四"][l]
            : "同屏双人 · 轮到" + (player === 1 ? "黑" : "白") + "棋",
        );
        const j = solo
          ? a.findIndex((_, x) => meetsGoal(a, n, x, l))
          : bestStone(a, n, player);
        const prompt = solo
          ? [
              "在黑棋中间补一颗。",
              "白棋再补一颗就能赢，守住这里。",
              "给连成的四子两端留出空位。",
              "留意两条进攻线的交点。",
            ][l]
          : "试试这个位置，注意连线和防守。";
        registerHelp(a.join(""), prompt, () => ring(j));
      }
      grid(
        n,
        a.map((x) =>
          x
            ? '<i style="background:' +
              (x == 1 ? "#292343" : "white") +
              '"></i>'
            : "",
        ),
        () => "",
        "chess",
      );
      if (h.length) $(".board").children[h.at(-1)].classList.add("latest");
    }
    tap = (i) => {
      if (a[i]) return;
      if (turn) {
        if (!turn.moves.includes(i)) return hint(turn.tip);
        hint("");
        a[i] = 1;
        h.push(i);
        if (h.length === p.moves * 2 - 1) {
          $(".board").children[i].innerHTML =
            '<i style="background:#292343"></i>';
          return win(
            p.moves === 1 && p.tier === 1 ? "防守成功！" : "黑棋连成五子！",
            $(".board").children[i],
          );
        }
        const reply = turn.reply(i);
        a[reply] = 2;
        h.push(reply);
        draw();
        fx("stone");
        motion(
          $(".board").children[reply].firstElementChild,
          [
            { opacity: 0, scale: 0.4 },
            { opacity: 0, scale: 0.5, offset: 0.4 },
            { opacity: 1, scale: 1 },
          ],
          420,
        );
        return;
      }
      if (solo && !meetsGoal(a, n, i, l))
        return hint(
          [
            "这一手还没有连成五颗。",
            "白棋仍有机会连成五颗。",
            "找找两头都能继续延长的四连。",
            "再找找能同时威胁两处的交点。",
          ][l],
        );
      hint("");
      let v = (h.length % 2) + 1;
      a[i] = v;
      h.push(i);
      if (solo) {
        $(".board").children[i].innerHTML =
          '<i style="background:#292343"></i>';
        return win(
          ["连成五子！", "防守成功！", "造出活四！", "双线进攻成功！"][l],
          $(".board").children[i],
        );
      }
      draw();
      $(".board").children[i].classList.add("latest");
      hit(i, "stone", "drop");
      for (let [x, y] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        let c = 1;
        for (let d of [-1, 1])
          for (
            let u = (i % n) + d * x, w = Math.floor(i / n) + d * y;
            u >= 0 && u < n && w >= 0 && w < n && a[u + n * w] == v;
            u += d * x, w += d * y
          )
            c++;
        if (c >= 5) return win((v == 1 ? "黑" : "白") + "棋连成五子！", $(".board").children[i]);
      }
      if (h.length == a.length) win("平局，势均力敌！");
    };
    if (!solo) actions("悔一步");
    act = () => {
      fx("stone");
      if (h.length) a[h.pop()] = 0;
      draw();
    };
    draw();
  },
  (l, state, p) => {
    const { a: base, n, sol, blank, peer } = sudoku(l, p);
    let a = state.a || base;
    let pencil = !!state.pencil;
    const notes = state.notes || Array(a.length).fill(0);
    const related = (i, j) =>
      Math.floor(i / 9) === Math.floor(j / 9) ||
      i % 9 === j % 9 ||
      (Math.floor(i / 27) === Math.floor(j / 27) &&
        Math.floor((i % 9) / 3) === Math.floor((j % 9) / 3));
    if (n === 9) {
      $(".stage").classList.add("standardSudoku");
      const toggle = document.createElement("button");
      toggle.className = "pencil";
      toggle.onclick = () => {
        pencil = !pencil;
        $("#hint").textContent = pencil
          ? "轻点数字做笔记，再点一次擦除。关闭笔记后填数。"
          : "";
        draw();
      };
      $(".readout").append(toggle);
    }
    function nextSelection() {
      if (p?.graded) {
        if (!a.includes(0)) return;
        return p.manual ? -1 : sudokuStep(a, n).i;
      }
      return blank.find((i) => !a[i]);
    }
    let s = state.s ?? nextSelection();
    const row = (i) => Math.floor(i / n);
    function draw() {
      if (s != null) {
        saveRun({ a, s, notes, pencil });
        const next = p?.graded ? sudokuStep(a, n, s) : null;
        const target = next
          ? next.i
          : peer && new Set(a.filter((v, j) => v && peer(s, j))).size === n - 1
            ? s
            : blank.find((i) => !a[i]);
        const digit = next?.v ?? sol[target];
        const where =
          "第 " + (row(target) + 1) + " 行第 " + ((target % n) + 1) + " 格";
        const clue = next?.steps?.length
          ? where +
            " 填 " +
            digit +
            "。" +
            next.steps[0].text +
            (next.steps.length > 1 ? "再继续排除。" : "")
          : next?.unit
            ? where +
              " 填 " +
              digit +
              "。这一" +
              next.unit +
              "的其他空格都不能填 " +
              digit +
              "。"
            : where + "，排除行、列、宫已有的数，只剩 " + digit + "。";
        registerHelp(target, clue, () => {
          pencil = false;
          s = target;
          draw();
          ring(target);
        });
      }
      meter(blank.filter((i) => a[i]).length, blank.length);
      info(
        (s === -1 && n !== 9 ? "先选空格 · " : "") +
          "还剩 " +
          a.filter((x) => !x).length +
          " 格",
      );
      grid(
        n,
        a.map((x) => x || ""),
        (i) =>
          s == i ? "on" : !blank.includes(i) ? "fixed" : a[i] ? "ok" : "",
      );
      layMosaic(n, a, s, blank);
      if (n === 9) {
        const toggle = $(".pencil");
        toggle.textContent = pencil ? "笔记已开" : "记笔记";
        toggle.setAttribute("aria-pressed", String(pencil));
        $(".board")
          .querySelectorAll("button")
          .forEach((cell, i) => {
            if (s >= 0 && s !== i && related(i, s)) cell.classList.add("peer");
            if (a[i] || !notes[i]) return;
            cell.classList.add("noted");
            const marks = range(9).map((k) =>
              notes[i] & (1 << k) ? k + 1 : "",
            );
            cell.innerHTML =
              '<span class="candidates">' +
              marks.map((v) => "<span>" + v + "</span>").join("") +
              "</span>";
            cell.setAttribute(
              "aria-label",
              cell.getAttribute("aria-label") +
                "，笔记 " +
                marks.filter(Boolean).join("、"),
            );
          });
      }
    }
    tap = (i) => {
      if (!a[i]) {
        fx("bubble");
        s = i;
        draw();
      }
    };
    actions(...range(n).map((i) => i + 1));
    act = (i) => {
      if (s === -1) return hint("先点一个能确定数字的空格。");
      if (n === 9 && pencil) {
        if (a.some((v, k) => v === i + 1 && related(k, s)))
          return hint("同行、同列或同宫已经有这个数字了。");
        notes[s] ^= 1 << i;
        hint("");
        draw();
        return;
      }
      if (i + 1 != sol[s]) return hint("看看同一行和同一列，再试一次。");
      hint("");
      const prev = s;
      a[s] = i + 1;
      if (n === 9)
        for (const j of blank)
          if (related(j, s)) notes[j] = j === s ? 0 : notes[j] & ~(1 << i);
      s = nextSelection();
      draw();
      hit(prev, "bubble");
      pearlDrop(prev, i);
      if (s == null) win("每一格都填对了！", $(".board").children[prev]);
    };
    draw();
  },
  (l, state, p) => {
    const rows = p ? courseMath(p) : arithmetic(l);
    let k = state.k || 0,
      a,
      v;
    function draw() {
      const row = rows[k];
      v = row.v;
      a = row.choices;
      saveRun({ k });
      info("飞行能量　" + k + " / " + rows.length);
      meter(k, rows.length);
      registerHelp(k, row.tip, () =>
        ring(
          a.indexOf(v),
          a.findIndex((x) => x !== v),
        ),
      );
      grid(2, a);
      $(".board").insertAdjacentHTML(
        "beforebegin",
        "<h1>" + row.q + " = ?</h1>",
      );
      if (row.q.length > 12) $("#area h1").classList.add("longSum");
    }
    tap = (i) => {
      if (a[i] != v)
        return hint(a[i] > v ? "小一点，再算算" : "大一点，再算算");
      hint("");
      if (++k == rows.length) {
        $("#area h1").textContent = rows[k - 1].q + " = " + v;
        const answer = $(".board").children[i];
        answer.classList.add("final-answer");
        return win("火箭成功升空！", answer);
      }
      draw();
      hit(i, "launch");
    };
    draw();
  },
  (l, state, p) => {
    const start = slideBoard(l, p),
      { n } = start;
    let a = state.a || start.a,
      path = state.path || start.path,
      b = a.indexOf(0),
      k = state.k || 0;
    const near = (i) =>
      Math.abs((i % n) - (b % n)) +
        Math.abs(Math.floor(i / n) - Math.floor(b / n)) ==
      1;
    function swap(i) {
      a[b] = a[i];
      a[i] = 0;
      b = i;
    }
    const solved = () => a.every((x, i) => x == (i + 1) % a.length);
    function draw() {
      if (!solved()) {
        const j = nextSlide(a, n, path);
        saveRun({ a, k, path });
        registerHelp(a.join(","), "把数字 " + a[j] + " 移到空格里。", () =>
          ring(j),
        );
      }
      info("已移动 " + k + " 步");
      grid(
        n,
        a.map((x) => x || ""),
        (i) => (b == i ? "fixed" : near(i) ? "on" : ""),
      );
    }
    tap = (i) => {
      if (near(i)) {
        hint("");
        let prev = b;
        if (i === path.at(-1)) path.pop();
        else path.push(b);
        swap(i);
        k++;
        draw();
        fx("slide");
        let cells = $(".board").children;
        motion(
          cells[prev],
          [
            {
              translate:
                cells[i].offsetLeft -
                cells[prev].offsetLeft +
                "px " +
                (cells[i].offsetTop - cells[prev].offsetTop) +
                "px",
            },
            { translate: "0 0" },
          ],
          165,
        );
        if (solved()) win(k + " 步，归位成功！", cells[prev]);
      }
    };
    draw();
  },
  (l, state, p) => {
    let n = p?.pairs ?? [3, 4, 6, 8][l],
      a = shuffle([...range(n), ...range(n)]),
      seen = state.seen || [],
      pair = state.pair || [];
    const targets = p?.hunt ? shuffle(range(n)).slice(0, p.hunt) : [];
    const seeking = () => targets[seen.length / 2];
    function draw() {
      if (pair.length < 2 && seen.length < a.length) {
        saveRun({ seen, pair });
        const j =
          seeking() != null
            ? a.indexOf(seeking())
            : (pair[0] ?? a.findIndex((_, i) => !seen.includes(i)));
        const mate = a.findIndex((v, i) => v === a[j] && i !== j);
        registerHelp(
          "pair" + a[j],
          "亮框里的两张是一对，记住它们的位置。",
          () => {
            if (pair.length && a[pair[0]] !== a[j]) {
              pair = [];
              draw();
            }
            ring(j, mate);
          },
        );
      } else helper = null;
      updateHint();
      meter(seen.length / 2, n);
      info(
        (seeking() != null ? "先找" + partners[seeking()] + " · " : "已配对 ") +
          seen.length / 2 +
          " / " +
          n +
          " 对",
      );
      grid(
        p?.n ?? (n === 3 ? 3 : 4),
        a.map((x, i) =>
          seen.includes(i) || pair.includes(i) ? "mate" + x : "?",
        ),
        (i) => (seen.includes(i) ? "ok" : pair.includes(i) ? "on" : ""),
      );
    }
    tap = (i) => {
      if (pair.length == 2 || seen.includes(i) || pair.includes(i)) return;
      $("#hint").textContent = "";
      pair.push(i);
      draw();
      hit(i, "paper", "flip");
      if (pair.length == 2)
        later(() => {
          const same = a[pair[0]] === a[pair[1]];
          const match = same && (seeking() == null || a[pair[0]] === seeking()),
            old = pair;
          if (match) seen.push(...pair);
          pair = [];
          draw();
          if (match) {
            hint("");
            hit(old[0]);
            burst($(".board").children[old[1]]);
          } else {
            if (same)
              hint("这是一对，记好位置。现在先找" + partners[seeking()] + "。");
            else {
              mistakes++;
              updateHint();
              fx("paper");
            }
            old.forEach((i) =>
              motion($(".board").children[i], [
                { transform: "rotateY(-85deg)" },
                { transform: "rotateY(0)" },
              ]),
            );
          }
          if (seen.length == a.length) win("全部配对成功！", $(".board").children[i]);
        }, p?.delay ?? 700);
    };
    draw();
  },
  (l, state, p) => {
    let n = p?.n ?? (l < 2 ? 3 : 4),
      s = p
        ? starLocations(p)
        : shuffle(range(n * n)).slice(0, [2, 3, 5, 7][l]),
      picked = state.picked || [],
      show = !state.started;
    let flashing = -1;
    function draw() {
      helper = null;
      if (!show && picked.length < s.length) {
        saveRun({ started: true, picked });
        const next = s.find((i) => !picked.includes(i));
        registerHelp(
          next,
          p?.sequence
            ? "接下来点亮框里的第 " + (picked.length + 1) + " 颗。"
            : "还记得这里吗？先点亮这一颗。",
          () => ring(next),
        );
      }
      updateHint();
      const lit = (i) =>
        show
          ? p?.sequence
            ? i === flashing
            : s.includes(i)
          : picked.includes(i);
      info(
        show
          ? p?.sequence
            ? "记顺序 · " + (s.indexOf(flashing) + 1) + " / " + s.length
            : "记住星星的位置"
          : (p?.sequence ? "按顺序点 · " : "已找到 ") +
              picked.length +
              " / " +
              s.length,
      );
      grid(
        n,
        range(n * n).map((i) => (lit(i) ? "★" : "")),
        (i) => (lit(i) ? (show ? "on" : "ok") : ""),
      );
    }
    function reveal(k = 0) {
      show = true;
      flashing = s[k];
      draw();
      later(
        () => {
          if (p?.sequence && k + 1 < s.length) return reveal(k + 1);
          show = false;
          $("#hint").textContent = "";
          draw();
        },
        p?.duration ?? [3500, 3000, 2800, 2400][l],
      );
    }
    tap = (i) => {
      if (show || picked.includes(i)) return;
      if (p?.sequence ? i !== s[picked.length] : !s.includes(i)) {
        if (!p?.graded) return hint("换一格试试");
        hint(
          "再看一次，" + (p.sequence ? "按亮起的顺序点。" : "记住亮起的位置。"),
        );
        picked = [];
        saveRun({ picked, started: false });
        return reveal();
      }
      picked.push(i);
      hint("");
      draw();
      if (picked.length === s.length)
        return win("星星全找到了！", $(".board").children[i]);
      hit(i);
    };
    if (show) reveal();
    else draw();
  },
  (l, state, p) => {
    const n = p?.n ?? [3, 4, 4, 5][l],
      rounds = p?.rounds ?? [3, 4, 4, 5][l];
    const challenge = p ? oddSet(p) : null;
    const pairList =
      challenge?.pairs ??
      shuffle(
        [
          ["🐶🐱", "🌙⭐", "🍏🍐", "🌻🌷", "🐯🦁", "🍇🍊"],
          ["😀😃", "😊😌", "😛😜", "😐😑", "🙂🙃", "😮😯"],
          ["未末", "土士", "日目", "己已", "千干", "木本", "石右"],
          ["戊戌", "乌鸟", "冶治", "侯候", "辩辨", "拔拨", "微徽", "晴睛"],
        ][l],
      );
    const targets = challenge?.targets ?? range(rounds).map(() => rand(n * n));
    let k = state.k || 0,
      found = state.found || [],
      goals;
    function draw() {
      saveRun({ k, found });
      goals = [targets[k]].flat();
      const next = goals.find((i) => !found.includes(i));
      const r = Math.floor(next / n);
      registerHelp(
        p?.graded ? k + "-" + next : k,
        "集中看第 " + (r + 1) + " 行。",
        () =>
          ring(
            ...range(n)
              .map((x) => r * n + x)
              .filter((x) => !found.includes(x)),
          ),
      );
      meter(k * goals.length + found.length, rounds * goals.length);
      info(
        "第 " +
          (k + 1) +
          " / " +
          rounds +
          " 轮" +
          (goals.length > 1
            ? " · 还差 " + (goals.length - found.length) + " 处"
            : ""),
      );
      grid(
        n,
        range(n * n).map((i) => Array.from(pairList[k])[+goals.includes(i)]),
        (i) => (found.includes(i) ? "spotted" : ""),
      );
    }
    tap = (i) => {
      if (found.includes(i)) return;
      if (!goals.includes(i)) return hint("仔细看看形状");
      hint("");
      found.push(i);
      if (found.length < goals.length) {
        draw();
        hit(i);
        return;
      }
      if (++k == rounds) {
        const target = $(".board").children[i];
        target.classList.add("spotted");
        win("好眼力！", target);
      } else {
        found = [];
        draw();
        hit(i, "bubble");
        motion($(".board"), [
          { opacity: 0.4, translate: "18px" },
          { opacity: 1, translate: "0" },
        ]);
      }
    };
    draw();
  },
  (l, state, p) => {
    let order = shuffle(range(7)),
      picked = -1,
      placed =
        state.placed ||
        (p
          ? Object.fromEntries(
              [0, 1, 3, 5].slice(0, p.preset).map((j) => [j, j]),
            )
          : l === 0
            ? { 0: 0, 1: 1, 3: 3, 5: 5 }
            : {}),
      used = Object.values(placed),
      kind = [0, 0, 2, 3, 2, 5, 6],
      angle = 0;
    const turns =
      state.turns ||
      (p?.graded ? puzzleTurns(p) : null) ||
      range(7).map((j) =>
        p?.turn && j !== 3 ? (p.ch === 4 ? 3 : 1 + rand(3)) : 0,
      );
    const design = p ? tangramLayout(p) : null;
    const shape = design?.shape ?? (l < 2 ? pieces : silhouettes[l - 2]);
    const view =
      design?.view ??
      ["-76 -76 152 152", "-76 -76 152 152", "-1 -1.5 6 6", "-1 -1.5 6 6"][l];
    function draw() {
      saveRun({ placed, turns });
      if (p?.turn) {
        actions("↻ 旋转 90°");
        const spin = $("#actions button");
        spin.disabled = picked < 0;
        spin.onclick = () => {
          if (picked < 0) return;
          turns[picked] = (turns[picked] + 1) % 4;
          hint("");
          draw();
          fx("paper");
          motion(
            $("#area .tools .on svg"),
            [
              { rotate: "-90deg", scale: 1 },
              { rotate: "8deg", scale: 1.38 },
              { rotate: "0deg", scale: 1 },
            ],
            320,
          );
        };
      }
      const piece = picked >= 0 ? picked : order.find((i) => !used.includes(i));
      const target = kind.findIndex(
        (v, i) => v === kind[piece] && !(i in placed),
      );
      const rotations =
        piece == null ? 0 : turnsNeeded(p, piece, target, turns[piece]);
      registerHelp(
        "piece" + piece,
        rotations
          ? "选亮框里的拼片，旋转 " + rotations + " 次再放进金色区域。"
          : "把亮框里的拼片放进金色轮廓。",
        () => {
          document
            .querySelectorAll("#area>svg path")
            [target]?.classList.add("marked");
          $("#area .tools").children[order.indexOf(piece)]?.classList.add(
            "marked",
          );
        },
      );
      updateHint();
      meter(used.length, 7);
      info("已拼好 " + used.length + " / 7 块");
      $("#area").innerHTML =
        svg(
          view,
          group(
            "rotate(" + angle + ")",
            shape
              .map(
                (p, i) =>
                  '<path tabindex="0" role="button" aria-label="位置 ' +
                  (i + 1) +
                  "\" onkeydown=\"if(event.key==='Enter')tap(" +
                  i +
                  ')" onclick="tap(' +
                  i +
                  ')" d="' +
                  p +
                  '" fill="' +
                  (palette[placed[i]] || "#dddff6") +
                  '"/>',
              )
              .join(""),
          ),
        ) +
        '<div class="tools">' +
        order
          .map(
            (i) =>
              '<button aria-label="拼片 ' +
              (i + 1) +
              '" ' +
              (used.includes(i) ? 'disabled style="opacity:.2"' : "") +
              ' class="' +
              (picked == i ? "on" : "") +
              '" onclick="act(' +
              i +
              ')">' +
              (p?.turn
                ? pieceToy(p, i, turns[i])
                : svg(
                    [
                      "-68 -70 136 82",
                      "-69 -68 82 136",
                      "22 -70 48 79",
                      "-5 -36 72 72",
                      "-36 -5 72 42",
                      "-68 25 105 43",
                      "-5 -5 72 72",
                    ][i],
                    path(pieces[i], palette[i]),
                  ).replace(
                    "<svg",
                    '<svg style="width:100%;height:100%;margin:0;scale:' +
                      [1, 1, 0.54, 0.78, 0.54, 0.86, 0.75][i] +
                      '"',
                  )) +
              "</button>",
          )
          .join("") +
        "</div>";
      foldPaper();
      if (p?.silhouette) $("#area>svg").classList.add("silhouette");
    }
    act = (i) => {
      fx("paper");
      picked = i;
      hint("");
      draw();
    };
    tap = (i) => {
      if (ended || i in placed) return;
      if (picked < 0) return hint("先从下方选一块");
      if (kind[picked] != kind[i]) return hint("比一比边长和角度");
      if (turnsNeeded(p, picked, i, turns[picked]))
        return hint("形状对了，再转一转！");
      hint("");
      placed[i] = picked;
      used.push(picked);
      picked = -1;
      hint("");
      draw();
      fx("slide");
      burst($("#area>svg").querySelectorAll("path")[i]);
      motion(
        $("#area>svg").querySelectorAll("path")[i],
        [{ scale: 0.87, opacity: 0.5 }, { scale: 1.05 }, { scale: 1 }],
        220,
      );
      if (used.length === 7) win("七块都拼好啦！", $("#area>svg").querySelectorAll("path")[i]);
    };
    draw();
  },
];
