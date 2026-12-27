// Keep the completed scene in place. Only the explicit action opens a ticket.
function showFinish(i, l, res, receipt, message, origin) {
  const stage = $(".stage"),
    solo = soloStage(i, l),
    last = l === sizes[i] - 1,
    next = currentStage(i),
    expected = stars.tickets[keyOf(i, next)]?.serial || 0,
    serial = run.serial;
  stage.classList.add("cleared");
  stage
    .querySelectorAll(".marked, .q-mark")
    .forEach((el) => el.classList.remove("marked", "q-mark"));
  $("#hint").textContent = "";
  $(".clue").insertAdjacentHTML(
    "afterend",
    res.synced
      ? '<span class="prize">已同步</span>'
      : `<span class="prize" aria-label="本关获得 ${res.amount} 分">${medal}+${res.amount} 分</span>`,
  );
  $(".status").textContent = last ? "全部通关！" : message;
  $(".gauge").style.setProperty("--progress", "100%");
  const title =
    next === 0
      ? "再来一轮"
      : next === l + 1
        ? "下一关"
        : "第 " + (next + 1) + " 关";
  const label = solo ? entryText(i, next, title) : "回大厅";
  const tally = res.synced
    ? "进度和积分已同步，本次没有重复计分。"
    : `${res.first ? "首次过关" : "完成本局"} +${res.amount}　开局 −${prices.start}　提示 −${res.tips * prices.hint}`;
  $(".play").insertAdjacentHTML(
    "beforeend",
    `<div class="finish-strip">
      <button class="look-back" aria-expanded="false" aria-controls="summary">本关回顾</button>
      <button class="proceed${solo ? " forward" : ""}">${label}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    ${res.badge ? `<div role="status" class="badgeNotice">${insignia(res.badge)}获得「${res.badge[1]}」徽章</div>` : ""}
    <div id="summary" hidden>
      <div>${receipt}</div>
      <p>${tally}</p>
      ${next === l + 1 ? nextSkill(i, l) : ""}
    </div>`,
  );
  const review = $(".look-back"),
    summary = $("#summary"),
    button = $(".proceed");
  review.onclick = () => {
    summary.hidden = !summary.hidden;
    review.setAttribute("aria-expanded", String(!summary.hidden));
    if (!summary.hidden) summary.scrollIntoView({ block: "nearest" });
  };
  // A second tap on the former submit control must not buy the next round.
  const strip = $(".finish-strip");
  const rest = $(".rest-note");
  if (rest) strip.after(rest);
  strip.style.pointerEvents = "none";
  setTimeout(() => strip.style.removeProperty("pointer-events"), 280);
  button.onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  button.onclick = () => {
    if (busy || dlg.open || !ended || run?.serial !== serial) return;
    fx();
    if (solo) begin(i, next, expected);
    else home();
  };
  if (!dlg.open) {
    // During a long trial the page may already be scrolled to a low control.
    // Keep the home button visible whenever both ends fit in the viewport.
    if (strip.getBoundingClientRect().bottom + scrollY + 6 <= innerHeight)
      window.scrollTo(0, 0);
    else strip.scrollIntoView({ block: "nearest" });
    if (
      document.activeElement?.matches(":focus-visible") ||
      document.activeElement === document.body
    )
      button.focus({ preventScroll: true });
  }
  if (!res.synced) celebrate(origin?.isConnected ? origin : $("#area"));
  else motion($(".prize"), [{ scale: 0.9 }, { scale: 1 }]);
}

// Small gold compass stars bloom above the finished object, then land on
// the earned points. All nodes belong to this stage, even on a quick exit.
function celebrate(origin) {
  if (noMotion()) return;
  const stage = $(".stage"),
    prize = $(".prize .medal"),
    from = origin.getBoundingClientRect(),
    to = prize.getBoundingClientRect(),
    bounds = stage.getBoundingClientRect(),
    x = from.left + from.width / 2,
    y = from.top + from.height / 2,
    dx = to.left + to.width / 2 - x,
    dy = to.top + to.height / 2 - y,
    inset = Math.max(bounds.left + 82, Math.min(x, bounds.right - 82)) - x;
  for (let j = -2; j <= 2; j++) {
    const spark = document.createElement("span");
    spark.className = "reward-spark";
    spark.setAttribute("aria-hidden", "true");
    spark.innerHTML = compassMark();
    spark.style.left = x - bounds.left + "px";
    spark.style.top = y - bounds.top + "px";
    stage.append(spark);
    const side = j * 31 + inset,
      rise = -62 + 9 * j * j;
    spark.animate(
      [
        { transform: "scale(.1) rotate(-75deg)", opacity: 0 },
        {
          transform: `translate(${side}px, ${rise}px) scale(${j ? 0.75 : 1.16}) rotate(0deg)`,
          opacity: 1,
          offset: 0.31,
          easing: "ease-in",
        },
        {
          transform: `translate(${side + dx * 0.42}px, ${rise + dy * 0.65}px) scale(.75) rotate(85deg)`,
          opacity: 1,
          offset: 0.77,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(.24) rotate(180deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 660 + 58 * Math.abs(j),
        delay: 23 * (j + 2),
        fill: "backwards",
      },
    ).onfinish = () => spark.remove();
  }
  prize.animate([{ scale: 1 }, { scale: 1.44 }, { scale: 1 }], {
    delay: 560,
    duration: 390,
  });
}
