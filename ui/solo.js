"use strict";
const SoloUI = (() => {
  const instruction = (r, defaultRow = false) =>
    LongShot.solo.chart[defaultRow ? 8 : r.horse - 1][r.distance - 1];
  function turn(r) {
    if (!r)
      return "<p>Roland uses the race dice after your action. He rolls an extra horse die only when his sheet calls for it.</p>";
    return (
      '<div class="soloAction">' +
      Track.dice({ die: r.horse, v: r.distance }) +
      (r.extra
        ? '<div class="extraRoll"><small>Target</small><img class="horseDie" src="' +
          raceArt["d8-" + r.extra] +
          '" alt="Extra horse ' +
          r.extra +
          '"></div>'
        : "") +
      "<div><small>Round " +
      r.round +
      " · " +
      (r.reason ? "Default action" : "Roland’s action") +
      "</small><strong>" +
      esc(r.result) +
      "</strong></div></div>" +
      (r.reason
        ? '<p class="soloWhy">' +
          esc(r.reason) +
          " · " +
          esc(instruction(r, true)) +
          "</p>"
        : "")
    );
  }
  function summary() {
    const y = s.players[1],
      r = s.lastRoland;
    return (
      '<div class="soloSummary" role="status"><div class="soloHead"><h3>' +
      Market.seat(y) +
      " Roland Wright · $" +
      y.cash +
      "</h3>" +
      btn("View sheet", () => open(), "viewRoland") +
      "</div>" +
      turn(r) +
      (r
        ? "<details><summary>How Roland played</summary><p>Row " +
          r.horse +
          " · Column " +
          r.distance +
          " · " +
          esc(instruction(r)) +
          "</p><p>Cash $" +
          r.cash +
          " → $" +
          y.cash +
          "</p></details>"
        : "") +
      "</div>"
    );
  }
  function notes() {
    const y = s.players[1];
    return (
      "<details><summary>Roland Wright · $" +
      y.cash +
      " · Solo</summary>" +
      summary() +
      "</details>"
    );
  }
  // Coordinates in a 1150-unit reference of the original 2493 × 1490 scan.
  function scan(preview) {
    const image =
      '<img class="soloScan" src="assets/soloSheet.jpg" width="2493" height="1490" alt="Golden Fields · Roland Wright’s solo action and scoring sheet">';
    if (preview) return '<div class="soloPaper">' + image + "</div>";
    const y = s.players[1],
      r = s.lastRoland,
      score = view.standings.find((z) => z.y === y);
    const pin = (x, y, w, h, cls, text = "") =>
      '<span class="soloInk ' +
      cls +
      '" style="left:' +
      x / 11.5 +
      "%;top:" +
      y / 6.873 +
      "%;width:" +
      w / 11.5 +
      "%;height:" +
      h / 6.873 +
      '%">' +
      text +
      "</span>";
    let ink = pin(790, 600, 69, 46, "soloMoney", y.cash);
    for (const j of N) {
      const cy = 160 + (j - 1) * 54.35;
      if (y.b[j]) ink += pin(658, cy, 45, 43, "soloStake", y.b[j]);
      if (s.own[j] === 1) ink += pin(591, cy, 13, 13, "soloOwner");
      if (score) {
        const ticket = score.tickets.find((t) => t.horse === j);
        if (ticket) {
          ink += pin(914, cy, 51, 43, "soloReturn", ticket.returnValue);
          if (ticket.multiplier)
            ink += pin(
              731 + 38 * (ticket.place ? ticket.place - 1 : 3),
              cy,
              36,
              49,
              "soloRate",
            );
        }
      }
    }
    if (r) {
      const x = [0, 505, 352, 184][r.distance],
        w = r.distance === 3 ? 171 : r.distance === 2 ? 150 : 140;
      ink += pin(
        x,
        161 + (r.horse - 1) * 54.6,
        w,
        49,
        r.reason ? "attemptedCell" : "chosenCell",
      );
      if (r.reason) ink += pin(x, 596, w, 48, "chosenCell");
    }
    if (score) {
      ink += pin(919, 600, 50, 45, "soloReturn", score.parts[1]);
      [score.parts[0], score.parts[1], y.cash].forEach(
        (value, k) =>
          (ink += pin(1104, 497 + k * 49, 42, 38, "soloTotal", value)),
      );
      ink += pin(1084, 644, 81, 39, "soloTotal", score.total);
    }
    return '<div class="soloPaper">' + image + ink + "</div>";
  }
  function open(preview = false) {
    const y = preview ? null : s.players[1],
      r = preview ? null : s.lastRoland;
    const body = preview
      ? "<p>You take the first turn every round. Roland reads the movement die column and horse die row. If the action is unavailable he uses the star in the same column.</p>"
      : turn(r) +
        (r
          ? '<p class="soloLookup">Row ' +
            r.horse +
            " · Column " +
            r.distance +
            " · " +
            esc(instruction(r)) +
            "</p>"
          : "");
    const detail = preview
      ? "<p>He receives the two starting bets on his card and $20. He has no concessions, helmets, jerseys or wilds. His horses have no abilities.</p>"
      : '<div class="dealSummary">' +
        dealImage(y.d) +
        "<div><b>Starting card " +
        y.d +
        "</b><p>Current bets · " +
        (N.filter((j) => y.b[j])
          .map((j) => "#" + j + " $" + y.b[j])
          .join(" · ") || "None") +
        "</p></div></div>" +
        Market.owned(y, true);
    show(
      "<h2>Roland Wright" +
        (y ? " · $" + y.cash : "") +
        "</h2>" +
        body +
        '<div class="zoomBar">' +
        btn("Zoom in", () => {
          const area = modal.querySelector(".soloPan");
          const large = area.classList.toggle("zoomSolo");
          modal.querySelector(".zoomBar button").textContent = large
            ? "Fit width"
            : "Zoom in";
          area.scrollTo(0, 0);
        }) +
        "<small>" +
        (r
          ? "Gold shows the action taken. " +
            (r.reason ? "The dashed box shows the blocked action." : "")
          : "Movement die across, horse die down.") +
        "</small></div>" +
        '<div class="soloPan" tabindex="0">' +
        scan(preview) +
        "</div>" +
        detail,
    );
    modal.className = "soloDialog";
    modal.scrollTop = 0;
  }
  return { open, summary, notes };
})();
