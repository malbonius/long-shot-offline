"use strict";
let active = [],
  mud = 5,
  luck = [1, 2, 3, 4];
function sync() {
  active = [...s.events];
  mud = s.mud;
  luck = [...s.luck];
  market = s.m.slice(1);
  names = [0, 1, 2, 3].map((j) => s.players[j]?.name || "Player " + (j + 1));
  count = s.players.length;
  deals = s.players.map((y) => y.d).concat([0, 0]);
  seed = s.seed;
}
function renderSetup() {
  root.innerHTML =
    "<section class=dark><div class=label>Golden Fields · Offline</div><h2>Set up a race</h2><div class=row>" +
    map([2, 3, 4], (j) =>
      btn(
        j + " hands",
        () => {
          count = j;
          render();
        },
        j == count ? "gold" : "",
      ),
    ) +
    "</div><p>You control every hand. Player 1 rolls first.</p>" +
    map(
      idx(names.slice(0, count)),
      (j) =>
        '<p class=row><input maxlength=16 aria-label="Player ' +
        (j + 1) +
        '" value="' +
        esc(names[j]) +
        '" oninput="names[' +
        j +
        ']=this.value"><select aria-label="Deal ' +
        (j + 1) +
        '" onchange="deals[' +
        j +
        ']=+this.value">' +
        opts([0, ...N], deals[j], (v) =>
          v
            ? "Card " +
              v +
              " · #" +
              starts[v - 1][4] +
              " & #" +
              starts[v - 1][6]
            : "Random deal",
        ) +
        "</select></p>",
    ) +
    '<p class=row><label>Dice seed <input type=number min=1 value="' +
    seed +
    '" onchange="seed=+this.value"></label>' +
    btn("Start race", begin, "gold") +
    "</p><small>Reuse the seed for the same rolls. Choose specific cards to repeat the deal.</small></section>" +
    eventSetup() +
    "<section><h2>Horse market</h2><p class=row>" +
    map(keys, (a) =>
      btn(
        sets[a],
        () => {
          market.fill(a);
          render();
        },
        market.every((v) => v == a) ? "on" : "",
      ),
    ) +
    btn("Shuffle", () => {
      market = N.map(() => pick(keys));
      render();
    }) +
    "</p>" +
    cards() +
    "</section>";
  return;
}
