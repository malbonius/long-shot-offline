"use strict";
function practice() {
  show(
    "<h2>Practice setup</h2><p>Assign horses for free and set their starting spaces. Use this to test abilities before the first roll. Purchase triggers are skipped.</p><table><tr><th>Horse<th>Owner<th>Space</tr>" +
      map(
        N,
        (j) =>
          "<tr><td>" +
          tag(j) +
          "<td><select id=o" +
          j +
          ">" +
          opts([-1, ...idx(s.players)], s.own[j], (v) =>
            v < 0 ? "Market" : esc(s.players[v].name),
          ) +
          "</select><td><select id=x" +
          j +
          ">" +
          opts(idx(Array.from({ length: 16 })), s.pos[j]) +
          "</select></tr>",
      ) +
      "</table><p>" +
      btn(
        "Apply practice setup",
        () => {
          modal.close();

          step({
            type: "practice",
            own: [-1, ...N.map((j) => +document.getElementById("o" + j).value)],
            pos: [0, ...N.map((j) => +document.getElementById("x" + j).value)],
          });
        },
        "gold",
      ) +
      "</p>",
  );
}
function controls() {
  let t =
    '<section class="turnPanel"><div class="turnTitle"><div><div class=label>Round ' +
    s.round +
    (s.finish.length === 3
      ? '<span class="finalRound"> · Final round</span>'
      : "") +
    " · " +
    (s.solo
      ? "Solo · Your turn"
      : s.phase == "roll"
        ? "First player"
        : "Action " + (s.t + 1) + " of " + s.players.length) +
    "</div><h2>" +
    esc(p.name) +
    " · $" +
    p.cash +
    "</h2></div>" +
    (s.phase === "act"
      ? Track.dice(s) + btn("Actions", Sheet.showActions, "gold actionMenu")
      : btn(
          s.nextHorse ? "Roll movement die" : "Roll dice",
          () => step({ type: "roll" }),
          "gold rollNow",
        )) +
    "</div>";
  if (s.finish.length === 3)
    t +=
      '<p class="ruleNote finalRound finalNotice" role="status">#' +
      s.finish[2] +
      " took third. No more race rolls. " +
      (s.solo
        ? "Roland plays after you, then scoring begins."
        : s.t + 1 === s.players.length
          ? "Scoring follows this turn."
          : "Finish this round, then score.") +
      "</p>";
  if (s.phase === "act") t += Market.shortcut();
  if (s.nextHorse && s.finish.length < 3)
    t +=
      '<p class="ruleNote">Numbers Game · Horse die fixed at #1 ' +
      (s.phase === "roll" ? "this" : "next") +
      " round.</p>";
  if (s.phase == "roll")
    return (
      t +
      '<div class="rollTools">' +
      Market.shortcut() +
      (s.round === 1 ? btn("Practice setup", practice) : "") +
      '</div><details><summary>Set dice manually</summary><div class="manualDice"><label>Horse <select id=horse' +
      (s.nextHorse ? " disabled" : "") +
      ">" +
      opts(s.nextHorse ? [1] : N, 1) +
      "</select></label><label>Move <select id=dist>" +
      opts([1, 2, 3], 2) +
      "</select></label>" +
      (s.solo
        ? '<label>Roland’s extra die, if needed <select id="soloDie">' +
          opts([0, ...N], 0, (v) => v || "Auto") +
          "</select></label>"
        : "") +
      btn("Apply", () =>
        step({
          type: "roll",
          horse: +horse.value,
          distance: +dist.value,
          extra: s.solo
            ? +document.getElementById("soloDie").value || undefined
            : undefined,
        }),
      ) +
      "</div></details>" +
      (s.solo ? SoloUI.summary() : "") +
      "</section>"
    );

  const { title } = view,
    a = s.q[0]?.[0];
  if (s.wild)
    t +=
      '<p class="wildNotice">Wild ' +
      tag(n) +
      " · original roll " +
      tag(s.die) +
      "</p>";
  if (!a)
    t +=
      '<p class="horseInfo"><small>On #' +
      n +
      " · Bet $" +
      p.b[n] +
      " · Helmet " +
      (p.h.includes(n) ? "yes" : "no") +
      " · Jersey " +
      (p.j.includes(n) ? "yes" : "no") +
      " · " +
      (owner(n) ? esc(owner(n).name) : live(n) ? "$" + price(n) : "Finished") +
      "</small></p>";
  if (!a) {
    const reason = !live(n)
      ? "Finished · no bets or purchases"
      : s.pos[n] >= 12 && !p.h.includes(n)
        ? "Past the No Bet line · helmet required"
        : p.cash === 0
          ? "No cash for paid bets"
          : "";
    if (reason) t += '<p class="ruleNote">' + reason + "</p>";
  }
  if (a === "bonus" && s.q.filter((v) => v[0] === "bonus").length > 1)
    t +=
      '<p class="ruleNote">Two bonuses remaining. Resolve the first before choosing the second.</p>';
  if (!a || a === "R2" || a === "buy" || a === "bonus") {
    const ctx = LongShot.context(s);
    if (ctx.toll())
      t +=
        '<p class="ruleNote">Tollbooth Tina · Buying a second horse costs an extra $2 payable to ' +
        esc(owner(5).name) +
        ".</p>";
  }
  if (a && ["move", "mixed", "three"].includes(a)) {
    const { has } = LongShot.context(s);
    const backwards =
      a === "mixed" ? !s.q[0][1] : a === "move" && s.q[0][1] < 0;
    const powers = ["F8", ...(backwards ? ["D3"] : [])].filter(has);
    if (powers.length)
      t +=
        '<p class="ruleNote">' +
        powers.map(LongShot.cardName).join(" and ") +
        " · Choose up to " +
        powers.length +
        " extra " +
        (powers.length === 1 ? "space" : "spaces") +
        " per horse.</p>";
  }
  if (LongShot.cardName(a)) {
    const j = +a[1];
    return (
      t +
      '<div class="effectLine">' +
      btn(Market.face(j), () => inspect(j), "effectCard") +
      "<h3>" +
      esc(title) +
      "</h3></div></section>"
    );
  }
  return (
    t +
    (a || title !== "Choose an action" ? "<h3>" + esc(title) + "</h3>" : "") +
    "</section>"
  );
}
