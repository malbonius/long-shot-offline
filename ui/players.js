"use strict";
function sheet(y) {
  return (
    "<h3>" +
    esc(y.name) +
    " · $" +
    y.cash +
    "</h3><div class=dealSummary>" +
    dealImage(y.d) +
    "<small>Starting card " +
    y.d +
    (ev(0) ? " · Circled " + (y.circled.join(", ") || "none") : "") +
    " · " +
    y.w +
    " wilds left · Owns " +
    (N.filter((j) => owner(j) == y).join(", ") || "none") +
    "</small></div><table><tr><th>Horse<th>Bet<th>Helmet<th>Jersey<th>Odds</tr>" +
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
        (y.c.includes(z) ? "var(--marked,#bcd5c6)" : "var(--empty,#f2ebdd)") +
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
function payTable(row) {
  const { y, tickets, parts, cards } = row;
  return (
    "<details><summary>" +
    esc(y.name) +
    " · Bet returns $" +
    parts[1] +
    (cards.length ? " · Card effects (" + cards.length + ")" : "") +
    "</summary>" +
    (tickets.length
      ? "<table><tr><th>Horse<th>Result<th>Stake<th>Odds<th>Return</tr>" +
        map(
          tickets,
          ({ horse, stake, place, multiplier, returnValue }) =>
            "<tr><td>" +
            tag(horse) +
            "<td>" +
            (place
              ? ["", "1st", "2nd", "3rd"][place]
              : multiplier
                ? "Past line"
                : "Before line") +
            "<td>$" +
            stake +
            "<td>×" +
            multiplier +
            "<td>$" +
            returnValue +
            "</tr>",
        ) +
        "</table>"
      : "<p>No bets.</p>") +
    (cards.length
      ? "<h3>Card effects</h3><table><tr><th>Horse<th>Included in<th>Amount</tr>" +
        map(
          cards,
          ({ code, name, value, column }) =>
            "<tr><td>" +
            tag(+code[1]) +
            " " +
            esc(name) +
            "<td>" +
            column +
            "<td>" +
            (value < 0 ? "−" : value > 0 ? "+" : "") +
            "$" +
            Math.abs(value) +
            "</tr>",
        ) +
        "</table>"
      : "") +
    "</details>"
  );
}
function results() {
  let rows = view.standings,
    top = rows[0],
    tied = rows.filter((z) => z.total === top.total),
    winners = tied.filter((z) => z.rank === top.rank);
  const reason =
    tied.length < 2
      ? ""
      : winners.length > 1
        ? "Shared win · no tied player owns a finisher."
        : "Tie broken by ownership of #" +
          s.finish[top.rank] +
          " (" +
          ["1st", "2nd", "3rd"][top.rank] +
          ").";
  return (
    '<section class="standings"><div class=label>Final standings</div><h2>' +
    map(
      rows.filter((z) => z.total == top.total && z.rank == top.rank),
      (z) => esc(z.y.name) + " ",
    ) +
    "· $" +
    top.total +
    "</h2>" +
    (reason ? "<p>" + reason + "</p>" : "") +
    "<div class=scoreWrap><table><tr><th>Player<th>Purse<th>Bets<th>Sets<th>Cash<th>Cards<th>Total</tr>" +
    map(
      rows,
      (z) =>
        "<tr><td>" +
        esc(z.y.name) +
        map(
          z.parts,
          (v, idx) =>
            '<td data-part="' +
            ["Purse", "Bets", "Sets", "Cash", "Cards"][idx] +
            '">' +
            v,
        ) +
        "<td><b>" +
        z.total +
        "</b></tr>",
    ) +
    "</table></div><p>Finish · " +
    s.finish.map(tag).join(" ") +
    "</p>" +
    map(rows, payTable) +
    (s.solo ? SoloUI.summary() : "") +
    "<hr>" +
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
