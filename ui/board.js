"use strict";
function picture(j) {
  return (
    '<img alt="Horse ' +
    j +
    '" src="' +
    art[(setup ? market[j - 1] : s.m[j]) + j] +
    '">'
  );
}
function inspect(j) {
  show(
    "<h2>Horse " +
      j +
      "</h2>" +
      picture(j) +
      (setup
        ? ""
        : "<p>Current secondary movement · " +
          s.marks[j].map(tag).join(" ") +
          "</p>Owner · " +
          esc(owner(j)?.name || (live(j) ? "Available" : "Finished")) +
          " · Cost $" +
          price(j)),
  );
}
function cards() {
  return (
    "<div class=cards>" +
    map(
      N,
      (j) =>
        "<div>" +
        btn(picture(j), () => inspect(j)) +
        (setup
          ? '<select aria-label="Set ' +
            j +
            '" onchange="market[' +
            (j - 1) +
            ']=this.value;render()">' +
            opts(keys, market[j - 1], (z) => sets[z]) +
            "</select>"
          : "<small>" +
            esc(owner(j)?.name || (live(j) ? "$" + price(j) : "Finished")) +
            " · Moves " +
            (s.marks[j].join(", ") || "none") +
            "</small>") +
        "</div>",
    ) +
    "</div>"
  );
}
function race() {
  return (
    '<section class=dark><div class=row style="justify-content:space-between"><strong>Golden Fields</strong><small>Red from 12 · Finish 16</small></div>' +
    map(
      N,
      (j) =>
        "<div class=lane>" +
        btn("#" + j, () => inspect(j)) +
        '<div class=rail><b class=tag style="left:' +
        (Math.min(15, s.pos[j]) + 0.5) * 6.25 +
        "%;background:#" +
        col[j] +
        ";color:" +
        ([1, 3, 5, 8].includes(j) ? "white" : "#152b24") +
        '">' +
        j +
        '</b></div><small style="text-align:right">' +
        (live(j) ? s.pos[j] : ["1st", "2nd", "3rd"][s.finish.indexOf(j)]) +
        "</small></div>",
    ) +
    "<small>" +
    esc(s.summary || "Tap a horse number to inspect its card.") +
    "</small></section>"
  );
}
