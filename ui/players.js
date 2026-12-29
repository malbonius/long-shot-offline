"use strict";
function sheet(y) {
  return (
    "<h3>" +
    esc(y.name) +
    " · $" +
    y.cash +
    "</h3><small>Starting card " +
    y.d +
    (ev(0) ? " · Circled " + (y.circled.join(", ") || "none") : "") +
    " · " +
    y.w +
    " wilds left · Owns " +
    (N.filter((j) => owner(j) == y).join(", ") || "none") +
    "</small><table><tr><th>Horse<th>Bet<th>Helmet<th>Jersey<th>Odds</tr>" +
    map(
      N,
      (j) =>
        "<tr><td>" +
        tag(j) +
        "<td>$" +
        y.b[j] +
        "<td>" +
        (y.h.includes(j) ? "✓" : "–") +
        "<td>" +
        (y.j.includes(j) ? "✓" : "–") +
        "<td>" +
        [odds[j], odds[j] - 1, odds[j] - 2].join("/") +
        "</tr>",
    ) +
    "</table><h3>Concessions</h3><div class=four>" +
    map(
      [...grid],
      (v, z) =>
        '<div style="text-align:center;background:' +
        (y.c.includes(z) ? "#bcd5c6" : "#f2ebdd") +
        ';padding:4px">' +
        (y.c.includes(z) ? "× " : "") +
        tag(+v) +
        "</div>",
    ) +
    "</div><hr><div class=grid>" +
    map(
      bon,
      (v, z) =>
        "<small>" +
        (y.r.includes(z) || (ev(1) && [3, 6].includes(z))
          ? "<s>" + v + "</s>"
          : v) +
        "</small>",
    ) +
    "</div>"
  );
}
function results() {
  let rows = view.standings,
    top = rows[0];
  return (
    "<section><div class=label>Final standings</div><h2>" +
    map(
      rows.filter((z) => z.total == top.total && z.rank == top.rank),
      (z) => esc(z.y.name) + " ",
    ) +
    "· $" +
    top.total +
    "</h2><table><tr><th>Player<th>Purse<th>Bets<th>Sets<th>Cash<th>Cards<th>Total</tr>" +
    map(
      rows,
      (z) =>
        "<tr><td>" +
        esc(z.y.name) +
        map(z.parts, (v) => "<td>" + v) +
        "<td><b>" +
        z.total +
        "</b></tr>",
    ) +
    "</table><p>Finish · " +
    s.finish.map(tag).join(" ") +
    "</p>" +
    btn(
      "Replay same deal & seed",
      () => {
        let a = s.practice;
        sync();
        begin(a);
      },
      "gold",
    ) +
    "</section>"
  );
}
