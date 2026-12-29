"use strict";
// A completed command has already been saved. The review only controls when
// the next hand, queued animation or results are presented.
const TurnReview = (() => {
  const key = "ls.sheet.review";
  const choices = {
    0: "Switch immediately",
    2: "Show for 2 seconds",
    4: "Show for 4 seconds",
    manual: "Wait for Next",
  };
  let delay = "manual",
    current = null;
  try {
    const value = localStorage.getItem(key);
    if (Object.hasOwn(choices, value)) delay = value;
  } catch {}
  function settings() {
    return (
      '<label class="sheetDelay">After each turn<select onchange="TurnReview.setDelay(this.value)">' +
      opts(["manual", "2", "4", "0"], delay, (k) => choices[k]) +
      "</select></label>"
    );
  }
  function setDelay(value) {
    if (!Object.hasOwn(choices, value)) return;
    delay = value;
    try {
      localStorage.setItem(key, delay);
    } catch {}
  }
  function cancel() {
    if (!current) return;
    clearTimeout(current.timer);
    current = null;
    document.getElementById("jump").classList.remove("counting");
    document.body.classList.remove("checkingSheet");
  }
  function pause() {
    if (!current) return;
    clearTimeout(current.timer);
    current.timer = null;
    document.getElementById("jump").classList.remove("counting");
    document.querySelector(".pauseReview")?.remove();
  }
  function advance() {
    if (!current) return;
    const finish = current.finish;
    cancel();
    finish();
  }
  function describe(before, seat, choice) {
    const from = before.players[seat],
      to = s.players[seat],
      list = [];
    const changes = (key, values, name) => {
      for (const j of values) {
        const had = from[key].includes(j),
          has = to[key].includes(j);
        if (had !== has) list.push((has ? "" : "Cleared ") + name(j));
      }
    };
    changes(
      "c",
      idx([...grid]),
      (j) => "Concession " + "ABCD"[j >> 2] + ((j % 4) + 1),
    );
    changes("r", idx(bon), (j) => "Bonus " + (j + 1));
    changes("h", N, (j) => "Helmet #" + j);
    changes("j", N, (j) => "Jersey #" + j);
    changes("circled", N, (j) => "Circled pair #" + j);
    for (const j of N) {
      if (from.b[j] !== to.b[j])
        list.push("Bet #" + j + " $" + from.b[j] + " → $" + to.b[j]);
      if ((before.own[j] === seat) !== (s.own[j] === seat))
        list.push((s.own[j] === seat ? "Acquired #" : "Sold #") + j);
      for (const h of N) {
        const had = before.marks[j].includes(h),
          has = s.marks[j].includes(h);
        if (had !== has)
          list.push((has ? "Marked #" : "Erased #") + h + " on #" + j);
      }
    }
    for (const slot of s.used)
      if (!before.used.includes(slot)) list.push("Shared bonus " + (slot + 1));
    if (from.w !== to.w) list.push("Wilds " + from.w + " → " + to.w);
    if (!list.length && choice) list.push(choice.label);
    return list.join(" · ");
  }
  // Show the actual secondary movement strip when a jersey or an ability
  // changed a horse card. Use the same live artwork as the market.
  function changedCards(before) {
    return map(N, (j) => {
      const changes = N.filter(
        (k) => before.marks[j].includes(k) !== s.marks[j].includes(k),
      );
      if (!changes.length) return "";
      return (
        '<div class="changedCard"><strong>Horse #' +
        j +
        ' · Secondary movement</strong><div class="changedStrip">' +
        Market.face(j) +
        map(
          changes,
          (k) =>
            '<span class="changedSlot" style="left:' +
            (53.5 + 79.15 * (k - 1)) / 6.6 +
            '%"></span>',
        ) +
        "</div></div>"
      );
    });
  }
  function start(previous, choice, finish) {
    Layout.cancelReview();
    const before = previous.pending?.before || previous;
    const seat = LongShot.context(previous).i,
      y = s.players[seat],
      old = before.players[seat];
    const area = root.querySelector(".decisions");
    const top = area.querySelector(".sheetFrame").getBoundingClientRect().top;
    const height = area
      .querySelector(".turnPanel")
      .getBoundingClientRect().height;
    const next =
      s.phase === "roland"
        ? "Roland’s turn"
        : s.phase === "score"
          ? "Show scores"
          : s.phase === "roll"
            ? "Next round"
            : "Next player";
    const cash =
      old.cash === y.cash ? "$" + y.cash : "$" + old.cash + " → $" + y.cash;
    const entry = (current = { finish, timer: null });
    document.body.classList.add("checkingSheet");
    const jump = document.getElementById("jump");
    jump.innerHTML =
      btn("Undo", undo, "jumpUndo") +
      btn(next, advance, "advanceReview gold") +
      (delay === "manual" ? "" : btn("Pause", pause, "pauseReview"));
    // Retain the course in its original position until any movement plays.
    root.querySelector(".trackArea").inert = true;
    const eventRow = root.querySelector(".raceEvents");
    if (eventRow) eventRow.outerHTML = eventInfo(y);
    area.innerHTML =
      '<section class="turnPanel reviewLead" role="status"><div class="label">' +
      (s.finish.length === 3 ? "Final round · " : "") +
      "Turn complete</div>" +
      "<h2>" +
      Market.seat(y) +
      " " +
      esc(y.name) +
      " · " +
      cash +
      "</h2><p>" +
      esc(describe(before, seat, choice)) +
      "</p>" +
      (saved
        ? ""
        : "<p>Autosave unavailable. Use Export to keep this race.</p>") +
      '</section><section class="playerPanel">' +
      Sheet.completed(y, before) +
      changedCards(before) +
      "</section>";
    area.querySelector(".reviewLead").style.minHeight = height + "px";
    // A direct tap should leave the marked space under the player's finger.
    // Coming from the market, a secondary card or an enlarged sheet may instead
    // require bringing the confirmation into view.
    const frame = area.querySelector(".sheetFrame");
    const rect = frame.getBoundingClientRect();
    const narrow = matchMedia("(max-width:729px)").matches;
    const inset = narrow
      ? 0
      : document.querySelector("header").getBoundingClientRect().height;
    const low = innerHeight - (narrow ? jump.offsetHeight : 0);
    const anchor =
      area.querySelector(".sheetChange:not([data-change=cash])") || frame;
    const bounds = anchor.getBoundingClientRect();
    if (
      top >= inset - 2 &&
      top + rect.height <= low + 2 &&
      Math.abs(rect.top - top) < 12
    ) {
      window.scrollBy(0, rect.top - top);
    } else if (
      Math.abs(rect.top - top) >= 12 ||
      bounds.top < inset ||
      bounds.bottom > low ||
      area.getBoundingClientRect().top > low / 2
    ) {
      area.scrollIntoView({ block: "start" });
      const mark = anchor.getBoundingClientRect();
      if (anchor !== frame && (mark.top < inset || mark.bottom > low))
        anchor.scrollIntoView({ block: "center" });
    }
    jump.querySelector(".advanceReview").focus({ preventScroll: true });
    if (delay !== "manual" && !document.hidden) {
      jump.style.setProperty("--handover", delay + "s");
      jump.classList.add("counting");
      entry.timer = setTimeout(
        () => {
          if (current === entry) advance();
        },
        Number(delay) * 1000,
      );
    } else pause();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  return {
    settings,
    setDelay,
    enabled: () => delay !== "0",
    active: () => !!current,
    cancel,
    start,
  };
})();
