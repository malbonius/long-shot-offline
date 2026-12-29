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
function inspect(j, readOnly = false) {
  Market.inspect(j, readOnly);
}
// Set selection only. The live race market is rendered by Market.panel().
function cards() {
  return (
    '<div class="cards">' +
    map(
      N,
      (j) =>
        "<div>" +
        btn(picture(j), () => inspect(j)) +
        '<select aria-label="Set ' +
        j +
        '" onchange="market[' +
        (j - 1) +
        ']=this.value;render()">' +
        opts(keys, market[j - 1], (z) => sets[z]) +
        "</select></div>",
    ) +
    "</div>"
  );
}
function race() {
  return Track.panel(s);
}
