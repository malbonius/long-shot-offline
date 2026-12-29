"use strict";
function picture(j) {
  if ((setup ? market[j - 1] : s.m[j]) === "R") return BarnCard.render(j);
  return (
    '<img alt="Horse ' +
    j +
    '" src="' +
    art[(setup ? market[j - 1] : s.m[j]) + j] +
    '">'
  );
}
function inspect(j) {
  if (modal.open) modal.close();
  show(
    "<h2>Horse " +
      j +
      "</h2>" +
      picture(j) +
      (setup
        ? ""
        : "<p>" +
          Track.position(s, j) +
          " · Current secondary movement · " +
          (s.marks[j].map(tag).join(" ") || "none") +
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
        btn(
          picture(j),
          () => inspect(j),
          !setup && s.phase === "act" && s.die === j ? "rolledCard" : "",
        ) +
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
  return Track.panel(s);
}
