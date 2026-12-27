// Activities own the moves and visuals. The platform owns points, retries,
// paid clues, snapshots and transitions, including cross-tab checks.
const questBoard = (html) => {
  $("#area").innerHTML = '<div class="q-frame">' + html + "</div>";
};
function questReset() {
  $("#hint").textContent = "";
  document
    .querySelectorAll(".q-mark")
    .forEach((el) => el.classList.remove("q-mark"));
  helper = null;
  updateHint();
}
function questEnd(message, el, headline) {
  helper = null;
  win(message, el, headline);
}
function playLight(_, state, p) {
  const glass = state.glass || {},
    history = state.history || [],
    solutions = beamSolutions(p);
  questBoard(mapBase(p, false));
  const cells = $(".q-map").children;
  actions("↶ 撤销", "收回全部");
  function draw(changed) {
    questReset();
    const ray = beam(p, glass),
      used = Object.keys(glass).length;
    $(".q-ray").innerHTML = rayGraphic(p, ray);
    for (const k of range(p.n * p.n)) {
      const cell = cells[k];
      cell.classList.toggle(
        "charged",
        ray.lit.has(k) || (k === p.goal && !!ray.win),
      );
      if (!mirrorSlot(p, k)) continue;
      const m = glass[k];
      cell.setAttribute(
        "aria-label",
        cellTitle(k, p.n) +
          (m === 1
            ? " 右上斜镜，点按旋转"
            : m === 2
              ? " 右下斜镜，点按收回"
              : " 放镜"),
      );
      cell.innerHTML = m
        ? pieceIcon("mirror", m === 2 ? "turned" : "")
        : "<i></i>";
      if (changed === k && m)
        motion(cell.firstChild, [
          { transform: "scale(.6)" },
          { transform: "scale(1.16)" },
          { transform: "scale(1)" },
        ]);
    }
    info(
      "镜子 " +
        used +
        " / " +
        p.limit +
        (p.gems.length ? "　水晶 " + ray.lit.size + " / " + p.gems.length : ""),
    );
    $("#actions").children[0].disabled = !history.length;
    $("#actions").children[1].disabled = !used;
    if (ray.win) return questEnd("灯塔亮起来了！", cells[p.goal]);
    if (ray.arrived) hint("灯塔收到光了，沿途还有水晶没亮。");
    const { cell, mirror } = mirrorAdvice(p, glass, solutions);
    const target = !mirror
      ? "收回镜子，给别处留位置。"
      : mirror === 1
        ? "摆成右上斜镜 ／。"
        : "摆成右下斜镜 ＼。";
    const action =
      "点" + ((mirror - (glass[cell] || 0) + 3) % 3) + "次，" + target;
    registerHelp(
      "mirror-" + cell + "-" + mirror,
      cellTitle(cell, p.n) + "，" + action,
      () => cells[cell].classList.add("q-mark"),
    );
    saveRun({ glass, history });
  }
  tap = (k) => {
    if (ended || !mirrorSlot(p, k)) return;
    if (!glass[k] && Object.keys(glass).length === p.limit)
      return hint("镜子用完了。点已有的镜子，旋转或收回。");
    history.push({ ...glass });
    if (history.length > 80) history.shift();
    if (glass[k] === 2) delete glass[k];
    else glass[k] = (glass[k] || 0) + 1;
    fx("glass");
    draw(k);
  };
  act = (i) => {
    if (ended) return;
    if (i === 0 && !history.length) return;
    if (i) history.push({ ...glass });
    for (const k of Object.keys(glass)) delete glass[k];
    if (!i) Object.assign(glass, history.pop());
    fx("slide");
    draw();
  };
  draw();
}
function playBot(_, state, p) {
  const program = state.program || [];
  let running = false;
  questBoard(mapBase(p, true));
  const map = $(".q-map"),
    cells = map.children;
  map.insertAdjacentHTML("beforeend", pieceIcon("bot", "runner"));
  $("#area").insertAdjacentHTML(
    "beforeend",
    '<div class="program" aria-label="指令序列"></div>',
  );
  const runner = $(".runner"),
    cmds = p.repeat ? 5 : 4;
  actions(...arrows.slice(0, cmds), "↶", "运行");
  const keys = $("#actions").children;
  const labels = ["向上", "向右", "向下", "向左", "重复前两步"];
  for (let j = 0; j < cmds; j++) keys[j].setAttribute("aria-label", labels[j]);
  keys[cmds].setAttribute("aria-label", "撤销最后一条");
  keys[cmds + 1].classList.add("execute");
  function show({ k, mask, pc }) {
    runner.style.left = ((k % p.n) * 100) / p.n + "%";
    runner.style.top = (Math.floor(k / p.n) * 100) / p.n + "%";
    runner.setAttribute("aria-label", "机器人在" + cellTitle(k, p.n));
    for (const [j, g] of p.gems.entries())
      cells[g].classList.toggle("taken", !!(mask & (1 << j)));
    for (const [n, slot] of Array.from($(".program").children).entries())
      slot.classList.toggle("reading", n === pc);
    info(
      running && pc >= 0
        ? "执行第 " +
            (pc + 1) +
            " 格" +
            (p.gems.length
              ? " · 电池 " +
                p.gems.filter((_, i) => mask & (1 << i)).length +
                "/" +
                p.gems.length
              : "")
        : "指令 " +
            program.length +
            " / " +
            p.limit +
            (p.gems.length ? "　收集 " + p.gems.length + " 块电池" : ""),
    );
  }
  function draw(afterRun = false) {
    questReset();
    saveRun({ program });
    $(".program").innerHTML = seq(p.limit, (n) =>
      n < program.length
        ? '<button aria-label="从第' +
          (n + 1) +
          '格删起" onclick="tap(' +
          n +
          ')">' +
          arrows[program[n]] +
          "</button>"
        : "<span></span>",
    );
    for (const [j, b] of Array.from(keys).entries())
      b.disabled =
        j >= cmds
          ? !program.length
          : program.length >= p.limit || (j === 4 && program.length < 2);
    if (!afterRun) {
      $(".q-ray").innerHTML = "";
      show({ ...botHome(p), pc: -1 });
    }
    // Never flag a wrong turn while a child is still entering instructions.
    // They choose when to test their idea. A failed prefix receives a free
    // diagnostic. A paid action always offers an actual next instruction.
    if (!afterRun && program.length) {
      if (program.length === p.limit)
        registerGuide("运行验证", () => act(cmds + 1));
      else registerGuide("检查指令", () => guide(true));
    } else guide(false);
  }
  function guide(report) {
    const solution = botPlan(p, program);
    if (!solution) {
      const diagnose = () => {
        let last = program.length - 1;
        while (last > 0 && !botPlan(p, program.slice(0, last))) last--;
        $(".program").children[last].classList.add("collision");
        const error =
          programTrace(p, program.slice(0, last + 1)).blocked !== undefined
            ? "会撞到障碍或边界。"
            : "开始就没法在格数内完成了。";
        hint("第 " + (last + 1) + " 格" + error + "点这格，从这里改起。");
      };
      registerGuide("查错 · 免费", diagnose);
      if (report) diagnose();
      return;
    }
    const cmd = solution[0];
    registerHelp(
      program.join("") + "-" + cmd,
      cmd === 4
        ? "前两步正好还能再走一遍，用 ×2 节省一格。"
        : "第 " +
            (program.length + 1) +
            " 格试试" +
            labels[cmd] +
            " " +
            arrows[cmd] +
            "。从这格往后想。",
      () => keys[cmd].classList.add("q-mark"),
    );
    if (report) $("#hint").textContent = "前面这段可行。下一步往哪里走？";
  }
  tap = (n) => {
    if (ended || running) return;
    program.splice(n);
    fx("click");
    draw();
  };
  act = (i) => {
    if (ended || running || keys[i].disabled) return;
    if (i === cmds) return tap(program.length - 1);
    if (i < cmds) {
      program.push(i);
      fx("gear");
      draw();
      return;
    }
    running = true;
    questReset();
    for (const b of [...keys, ...$(".program").children]) b.disabled = true;
    const result = programTrace(p, program);
    function step(index) {
      if (index < result.frames.length) {
        const frame = result.frames[index];
        show(frame);
        if (index) {
          fx(frame.mask !== result.frames[index - 1].mask ? "success" : "gear");
          const line = result.frames
            .slice(0, index + 1)
            .map(({ k }) => [
              (k % p.n) * 100 + 50,
              Math.floor(k / p.n) * 100 + 50,
            ]);
          $(".q-ray").innerHTML =
            '<polyline points="' +
            line.join(" ") +
            '" fill="none" stroke="#fff790" stroke-width="10" stroke-linecap="round" stroke-dasharray="3 17"/>';
        }
        return later(
          () => step(index + 1),
          noMotion() ? 60 : index ? 320 : 140,
        );
      }
      if (result.win) return questEnd("机器人平安抵达！", runner);
      running = false;
      const failed = result.blocked,
        last = result.frames.at(-1);
      draw(true);
      show(last);
      if (failed !== undefined)
        $(".program").children[failed].classList.add("collision");
      const at =
        failed !== undefined
          ? "第 " + (failed + 1) + " 格撞到了障碍或边界。"
          : last.mask !== (1 << p.gems.length) - 1
            ? "还没收齐电池。"
            : "最后要停在红旗上。";
      hint(
        at +
          (botPlan(p, program) ? "再添几步试试。" : "点指令格，从那里改起。"),
      );
    }
    step(0);
  };
  draw();
}
function playStars(_, state, p) {
  const trail = state.trail || [];
  const positions = p.points.map(([x, y]) => [10 + 20 * x, 10 + 20 * y]);
  questBoard(
    '<div class="sky-chart"><svg class="q-wire" viewBox="0 0 100 100" aria-hidden="true"></svg>' +
      seq(positions.length, (i) => {
        const [x, y] = positions[i];
        return (
          '<button style="left:' +
          x +
          "%;top:" +
          y +
          '%" aria-label="' +
          cellTitle(p.points[i][1] * 5 + p.points[i][0], 5) +
          '星星" data-star="' +
          i +
          '" onclick="if(!event.detail)tap(' +
          i +
          ')">' +
          pieceIcon("nova") +
          "</button>"
        );
      }) +
      "</div>",
  );
  const chart = $(".sky-chart"),
    dots = chart.querySelectorAll("button");
  actions("↶ 退一星", "重新落笔");
  function draw() {
    questReset();
    const left = untraced(p, trail),
      here = trail.at(-1);
    $(".sky-chart svg").innerHTML = p.edges
      .map((e) => {
        const [a, b] = e;
        return (
          '<path d="M' +
          positions[a] +
          "L" +
          positions[b] +
          '" class="' +
          (left.includes(e) ? "thread" : "thread sewn") +
          '"/>'
        );
      })
      .join("");
    for (const [i, dot] of dots.entries()) {
      dot.classList.toggle("current", i === here);
      dot.classList.toggle("visited", trail.includes(i));
      dot.classList.toggle(
        "linked",
        left.some((e) => e.includes(i) && e.includes(here)),
      );
      dot.setAttribute("aria-pressed", String(i === here));
    }
    for (const button of $("#actions").children)
      button.disabled = !trail.length;
    info(
      here === undefined
        ? "先选起点"
        : "已连 " + (trail.length - 1) + " / " + p.edges.length + " 段",
    );
    meter(p.edges.length - left.length, p.edges.length);
    if (!left.length)
      return questEnd("点亮了「" + p.title + "」！", dots[here]);
    saveRun({ trail });
    const next = traceChoices(p, trail);
    if (!next.length)
      return hint(
        trail.length === 1
          ? "这个起点走不完。按退一星，选连着奇数条线的星。"
          : "这条路线会留下孤立的线，退一星再试。",
      );
    const k = next[0],
      point = p.points[k];
    registerHelp(
      "star-" + trail.join("."),
      (here === undefined
        ? next.length === 2
          ? "从连着奇数条线的星出发。"
          : "这里可以绕一圈回到起点。"
        : "这一步能给剩下的线留条路。") +
        cellTitle(point[1] * 5 + point[0], 5) +
        "。",
      () => dots[k].classList.add("q-mark"),
    );
  }
  tap = (k) => {
    if (ended || trail.at(-1) === k) return;
    const here = trail.at(-1);
    if (
      here !== undefined &&
      !untraced(p, trail).some((e) => e.includes(k) && e.includes(here))
    )
      return hint("沿着还没变成金色的虚线走。");
    trail.push(k);
    fx("spark");
    draw();
    if (!ended) burst(dots[k], 5);
  };
  act = (i) => {
    if (ended) return;
    if (i) trail.length = 0;
    else trail.pop();
    fx("click");
    draw();
  };
  let drag = null;
  chart.onpointerdown = (e) => {
    const dot = e.target.closest("button");
    if (!dot || !e.isPrimary || e.button !== 0 || ended) return;
    chart.setPointerCapture(e.pointerId);
    drag = e.pointerId;
    tap(+dot.dataset.star);
  };
  chart.onpointermove = (e) => {
    if (e.pointerId !== drag || ended) return;
    const dot = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-star]");
    if (
      dot &&
      chart.contains(dot) &&
      untraced(p, trail).some(
        (edge) =>
          edge.includes(trail.at(-1)) && edge.includes(+dot.dataset.star),
      )
    )
      tap(+dot.dataset.star);
  };
  chart.onlostpointercapture = chart.onpointercancel = () => {
    drag = null;
  };
  draw();
}
function playWords(_, state, p) {
  // Revisit missed links once after the chain, in a new order. The clue still
  // belongs to the same word. Mistakes never erase links or cost extra points.
  let turn = state.turn || 0,
    waiting = false,
    missed = state.missed || [],
    review = state.review || 0;
  const chain = [p.first, ...p.items.map((t) => t.word)];
  let options, link;
  const savePage = () => saveRun({ turn, missed, review });
  function draw() {
    questReset();
    savePage();
    const revisiting = turn === p.items.length;
    link = revisiting ? missed[review] : turn;
    const item = p.items[link],
      word = chain[link];
    options = item.options.slice();
    if (revisiting) options.push(options.shift());
    info(
      revisiting
        ? "温习 " + (review + 1) + " / " + missed.length
        : "接龙 " + turn + " / " + p.items.length,
    );
    meter(turn, p.items.length);
    const lastWords = revisiting
      ? "换个位置，再认一次"
      : turn
        ? chain.slice(0, turn).join(" → ")
        : "接住最后一个字";
    questBoard(
      '<div class="scroll-body"><div class="q-chain">' +
        lastWords +
        '</div><div class="brush-word">' +
        word.slice(0, -1) +
        "<b>" +
        word.at(-1) +
        '</b></div><div class="meaning">' +
        item.task +
        '</div><div class="fans">' +
        options.map(([text], j) => btn(text, "tap(" + j + ")")).join("") +
        "</div></div>",
    );
    Array.from($(".fans").children).forEach((el, j) =>
      el.setAttribute("aria-label", options[j][0]),
    );
    const avoid = options.indexOf(item.options.find(([w]) => w !== item.word));
    registerHelp("ink-" + link, item.tip, () =>
      $(".fans").children[avoid].classList.add("faded"),
    );
  }
  tap = (k) => {
    if (ended || waiting) return;
    const item = p.items[link],
      [choice, why] = options[k],
      el = $(".fans").children[k];
    if (choice !== item.word) {
      if (!missed.includes(link)) missed.push(link);
      savePage();
      el.classList.add("faded");
      return hint(
        why
          ? choice + "指" + why + "。再读一遍卷轴。"
          : "要用「" + chain[link].at(-1) + "」开头。",
      );
    }
    waiting = true;
    questReset();
    fx("ink");
    burst(el);
    el.classList.add("sealed");
    $(".meaning").textContent = item.task.replace("____", choice);
    if (turn < p.items.length) turn++;
    else review++;
    meter(turn, p.items.length);
    info("接上了 · " + choice);
    if (turn === p.items.length && review === missed.length)
      return questEnd(
        '接龙成功！<small class="recap">' + chain.join(" → ") + "</small>",
        el,
        "接龙成功！",
      );
    savePage();
    later(() => {
      waiting = false;
      draw();
    }, 850);
  };
  draw();
}
games.push(playLight, playBot, playStars, playWords);
