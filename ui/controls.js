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
    "<section><div class=label>Round " +
    s.round +
    (s.finish.length == 3 ? " · Final round" : "") +
    " · " +
    (s.phase == "roll"
      ? "First player"
      : "Action " + (s.t + 1) + " of " + s.players.length) +
    "</div><h2>" +
    esc(p.name) +
    " · $" +
    p.cash +
    "</h2>";
  if (s.phase == "roll")
    return (
      t +
      btn("Roll dice", () => step({ type: "roll" }), "gold") +
      (s.round === 1 ? " " + btn("Practice setup", practice) : "") +
      "<details><summary>Set dice manually</summary><div class=row>Horse <select id=horse>" +
      opts(N, 1) +
      "</select> Move <select id=dist>" +
      opts([1, 2, 3], 2) +
      "</select>" +
      btn("Apply", () =>
        step({ type: "roll", horse: +horse.value, distance: +dist.value }),
      ) +
      "</div></details></section>"
    );

  const { title, choices: list, wilds } = view,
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
      "<p><small>On #" +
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
  if (wilds.length && title !== "Use a wild to act")
    t +=
      "<details><summary>Use a wild · " +
      p.w +
      " left</summary><div class=row>" +
      map(wilds, (j) => btn(tag(j), () => step({ type: "wild", horse: j }))) +
      "</div></details>";
  if (a && art[a])
    t +=
      '<img style="display:block;width:min(100%,300px);margin:10px auto" src="' +
      art[a] +
      '">';
  return (
    t +
    "<h3>" +
    (art[title] ? "Optional ability" : title) +
    '</h3><div class="row opts">' +
    map(list, ({ label, command }) =>
      btn(label, () => step(command), label === "Decline" ? "" : "on"),
    ) +
    (view.canCancel
      ? btn("Cancel action", () => step({ type: "cancel" }))
      : "") +
    "</div></section>"
  );
}
