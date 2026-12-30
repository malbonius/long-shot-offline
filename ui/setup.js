"use strict";
let active = [],
  mud = 5,
  luck = [1, 2, 3, 4];
function sync() {
  solo = !!s.solo;
  active = [...s.events];
  mud = s.mud;
  luck = [...s.luck];
  market = s.m.slice(1);
  names = [0, 1, 2, 3].map((j) => s.players[j]?.name || "Player " + (j + 1));
  if (solo) names[1] = "Player 2";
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
      esc(
        solo && player === 1
          ? "Roland Wright"
          : names[player] || "Player " + (player + 1),
      ) +
      '</p><div class="deals">' +
      map(N, (d) => {
        const taken = other(d);
        return btn(
          dealImage(d) +
            "<span>" +
            (taken < 0
              ? "Card " + d
              : solo && taken === 1
                ? "Roland"
                : "Player " + (taken + 1)) +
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
  const players = map(
    idx(names.slice(0, count)),
    (j) =>
      '<div class="setupHand"><span class="seatNumber seat' +
      (j + 1) +
      '">' +
      (j + 1) +
      "</span>" +
      (solo && j === 1
        ? '<strong class="soloName">Roland Wright</strong>'
        : '<input maxlength="16" aria-label="Player ' +
          (j + 1) +
          '" value="' +
          esc(names[j]) +
          '" oninput="names[' +
          j +
          ']=this.value">') +
      btn(
        deals[j] ? dealImage(deals[j]) + "Card " + deals[j] : "Random deal",
        () => selectDeal(j),
        "dealPick",
      ) +
      "</div>",
  );
  const handCount = map([1, 2, 3, 4], (j) =>
    btn(
      j === 1 ? "Solo" : j + " hands",
      () => {
        solo = j === 1;
        const previous = count;
        count = solo ? 2 : j;
        // A hidden seat's card may have been taken by a remaining player.
        for (let k = previous; k < count; k++)
          if (deals[k] && deals.indexOf(deals[k]) < k) deals[k] = 0;
        render();
      },
      (solo ? j === 1 : j === count) ? "gold" : "",
    ),
  );
  const presets = map(
    setGroups,
    ([title, codes]) =>
      '<div class="setGroup" role="group" aria-label="' +
      title +
      '"><h3 class="label">' +
      title +
      "</h3><div>" +
      map(codes, (a) =>
        btn(
          sets[a],
          () => {
            market.fill(a);
            render();
          },
          market.every((v) => v === a) ? "on" : "",
        ),
      ) +
      "</div></div>",
  );
  const shuffle = btn(
    "Shuffle",
    () => {
      market = N.map(() => pick(keys));
      render();
    },
    "shuffle",
  );
  const status =
    active.length === 1
      ? "Pick one more event"
      : (solo ? "Solo" : count + " hands") +
        " · " +
        (active.length ? "2 events" : "No events");
  root.innerHTML =
    '<div class="setupLayout"><div class="setupSide">' +
    '<section class="dark setupHands"><div class="label">Golden Fields</div><h2>Set up a race</h2><div class="handCount">' +
    handCount +
    "</div>" +
    (solo
      ? "<p>You go first each round. Roland starts with $20 and his two bets. He follows his sheet automatically.</p>"
      : "<p>You control every hand. Player 1 rolls first.</p>") +
    '<div class="setupNames">' +
    players +
    "</div>" +
    (solo
      ? btn("View Roland’s sheet", () => SoloUI.open(true), "previewSolo")
      : "") +
    '<label class="seedRow">Dice seed <input type="number" min="1" value="' +
    seed +
    '" onchange="seed=+this.value"></label>' +
    "<small>Keep the seed for the same rolls. Pick starting cards to repeat the deal.</small>" +
    '<div class="startLine"><strong>' +
    status +
    "</strong>" +
    btn("Start race", begin, "gold", active.length === 1) +
    "</div></section>" +
    eventSetup() +
    '</div><section class="setupMarket"><div class="setHead"><h2>Horse market</h2>' +
    shuffle +
    "</div>" +
    '<p>Choose a set or mix the cards below. Tap any horse to inspect it.</p><div class="setPresets">' +
    presets +
    "</div>" +
    cards() +
    "</section></div>";
}
