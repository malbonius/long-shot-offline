"use strict";
// Browser controller. The engine is independent of the DOM and storage.
let view, owner, price, ev, live, purchaseCost, toll;
let s,
  p,
  i,
  n,
  hist = [],
  callbacks = [],
  setup = true,
  count = 2,
  market = N.map(() => "A"),
  seed = Math.floor(Math.random() * 999999),
  deals = [0, 0, 0, 0],
  names = ["Player 1", "Player 2", "Player 3", "Player 4"],
  saved = true;

function begin(practiceState) {
  try {
    let next = LongShot.createRace({
      active,
      deals,
      market,
      count,
      names,
      mud,
      luck,
      seed,
    });
    if (practiceState)
      next = LongShot.transition(next, { ...practiceState, type: "practice" });
    s = next;
  } catch (err) {
    alert(err.message);
    return;
  }
  hist = [];
  setup = false;
  render();
  scrollTo(0, 0);
}
function step(command) {
  const previous = s,
    moves = [];
  const next = LongShot.transition(s, command, (event) => moves.push(event));
  hist.push(JSON.stringify(s));
  if (hist.length > 250) hist.shift();
  s = next;
  render();
  if (s.phase === "score") scrollTo(0, 0);
  else if (command.type !== "roll") {
    const turn = root.querySelector(".decisions");
    if (turn.getBoundingClientRect().top < -50)
      turn.scrollIntoView({ block: "start" });
  }
  if (command.type === "roll" || moves.length)
    Track.play(previous, moves, command.type === "roll");
}
function save() {
  try {
    localStorage.LSoffline = LongShot.storage.encode(s, hist);
    saved = true;
  } catch {
    saved = false;
  }
}
try {
  if (localStorage.LSoffline) {
    const session = LongShot.storage.decode(localStorage.LSoffline);
    s = session.s;
    hist = session.h;
    setup = false;
  }
} catch {
  saved = false;
}
function render() {
  Track.stop();
  callbacks = [];
  nav.innerHTML =
    (setup
      ? s
        ? btn("Resume", () => {
            setup = false;
            render();
          })
        : ""
      : btn(
          "Undo",
          () => {
            s = JSON.parse(hist.pop());
            render();
          },
          "",
          !hist.length,
        ) +
        btn("Export", download) +
        btn("New race", () => {
          setup = true;
          seed = Math.floor(Math.random() * 999999);
          deals = [0, 0, 0, 0];
          render();
        })) + btn("Load", loadGame);
  if (setup) {
    if (!saved)
      nav.innerHTML +=
        "<small>Autosave unavailable. Load an export or start a new race.</small>";
    return renderSetup();
  }
  view = LongShot.view(s);
  ({ p, i, n, owner, price, ev, live, purchaseCost, toll } =
    LongShot.context(s));
  root.innerHTML =
    (s.phase == "score" ? results() : "") +
    '<div class="split raceLayout"><div class="courseSide"><div class="trackArea">' +
    race() +
    eventInfo() +
    "</div>" +
    Market.stable() +
    '</div><div class="decisions">' +
    (s.phase == "score" ? "" : controls()) +
    Sheet.panel() +
    "</div></div>" +
    Market.panel() +
    "<section>" +
    map(
      s.players,
      (y) =>
        "<details><summary>" +
        esc(y.name) +
        " · $" +
        y.cash +
        " · " +
        y.w +
        " wilds</summary>" +
        sheet(y) +
        "</details>",
    ) +
    "<details><summary>Race log · seed " +
    s.seed +
    "</summary><div class=log>" +
    map(s.log, (l) => esc(l) + "<br>") +
    "</div></details></section>";
  Track.paint(root, s);
  save();
  if (!saved) nav.innerHTML += "<small>Use Export to save</small>";
}
render();
