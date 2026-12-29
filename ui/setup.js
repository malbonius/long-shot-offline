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
function dealImage(d) {
  const card = starts[d - 1];
  return (
    '<img class="deal" src="' +
    dealArt[d] +
    '" alt="Card ' +
    d +
    " · $" +
    card[5] +
    " on #" +
    card[4] +
    " and $" +
    card[7] +
    " on #" +
    card[6] +
    '">'
  );
}
function selectDeal(player) {
  const other = (d) =>
    deals
      .slice(0, count)
      .findIndex((choice, j) => j !== player && choice === d);
  const select = (d) => {
    modal.close();
    deals[player] = d;
    render();
  };
  show(
    "<h2>Starting card</h2><p>" +
      esc(names[player] || "Player " + (player + 1)) +
      '</p><div class="deals">' +
      map(N, (d) => {
        const taken = other(d);
        return btn(
          dealImage(d) +
            "<span>" +
            (taken < 0 ? "Card " + d : "Player " + (taken + 1)) +
            "</span>",
          () => select(d),
          deals[player] === d ? "on" : "",
          taken >= 0,
        );
      }) +
      "</div><p>" +
      btn("Random deal", () => select(0)) +
      "</p>",
  );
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
        ']=this.value">' +
        btn(
          deals[j] ? dealImage(deals[j]) + "Card " + deals[j] : "Random deal",
          () => selectDeal(j),
          "dealPick",
        ) +
        "</p>",
    ) +
    '<p class=row><label>Dice seed <input type=number min=1 value="' +
    seed +
    '" onchange="seed=+this.value"></label>' +
    btn("Start race", begin, "gold", active.length === 1) +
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
