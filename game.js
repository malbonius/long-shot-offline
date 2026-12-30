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
  solo = false,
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
      solo,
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
  if (TurnReview.active()) return;
  const previous = s,
    moves = [];
  const next = LongShot.transition(s, command, (event) => moves.push(event));
  hist.push(JSON.stringify(s));
  if (hist.length > 250) hist.shift();
  s = next;
  const ended =
    previous.phase === "act" && (next.phase !== "act" || next.t !== previous.t);
  if (ended && TurnReview.enabled()) {
    // The race is committed now. Only the handover is deferred.
    save();
    TurnReview.start(previous, view.choices[command.index], () =>
      present(previous, command, moves),
    );
    return;
  }
  present(previous, command, moves);
}
// One undo step reverts the human decision and Roland’s automatic response.
function resolveOpponent(moves) {
  if (s?.phase !== "roland") return;
  s = LongShot.transition(s, { type: "roland" }, (event) =>
    moves?.push({
      ...event,
      event: event.event ? "Roland · " + event.event : "Roland",
    }),
  );
}
function present(previous, command, moves) {
  resolveOpponent(moves);
  const continuing =
    previous.phase === "act" &&
    s.phase === "act" &&
    previous.t === s.t &&
    command.type !== "cancel";
  render(continuing ? previous : null);
  // A last action can still affect stakes at the red line or take
  // third place through Narrow Track. Show that movement before scoring.
  if (
    s.phase === "score" &&
    (!Track.animated() || !moves.some((m) => m.from !== m.to))
  ) {
    scrollTo(0, 0);
    return;
  }
  // With a narrow viewport the course and active hand are stacked. Keep
  // movement visible, then return to the next decision unless the user moved.
  const rolled = command.type === "roll";
  if (rolled || moves.length) {
    Layout.follow("track");
    Track.play(previous, moves, rolled, Layout.afterMovement());
  } else Layout.follow("turn");
}
function saveNoticeText(text) {
  const notice = document.getElementById("saveNotice");
  notice.textContent = text;
  notice.hidden = !text;
}
function save() {
  try {
    const reduced = LongShot.storage.autosave(localStorage, s, hist);
    saved = true;
    saveNoticeText(
      reduced
        ? "Race saved. Storage is low, so fewer undo steps will be available after reloading."
        : "",
    );
  } catch {
    saved = false;
    saveNoticeText(
      "This turn could not be saved. Use Export before leaving or reloading.",
    );
  }
}
try {
  if (localStorage.LSoffline) {
    const session = LongShot.storage.decode(localStorage.LSoffline);
    s = session.s;
    hist = session.h;
    sync();
    setup = false;
  }
} catch {
  saved = false;
}
function undo() {
  if (!hist.length) return;
  s = JSON.parse(hist.pop());
  render();
  Layout.follow("turn");
}
function render(changedFrom = null) {
  TurnReview.cancel();
  Track.stop(false);
  if (!setup) resolveOpponent();
  callbacks = [];
  nav.innerHTML =
    (setup
      ? s
        ? btn("Resume", () => {
            setup = false;
            render();
            Layout.follow("turn");
          })
        : ""
      : btn("Undo", undo, "", !hist.length) +
        btn("Export", download) +
        btn("New race", () => {
          setup = true;
          seed = Math.floor(Math.random() * 999999);
          deals = [0, 0, 0, 0];
          render();
          scrollTo(0, 0);
        })) + btn("Load", loadGame);
  Layout.header();
  if (setup) {
    if (!saved)
      saveNoticeText(
        s
          ? "Resume and export your unsaved race before leaving."
          : "Autosave unavailable. Load an export or start a new race.",
      );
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
    Sheet.panel(changedFrom) +
    "</div></div>" +
    Market.panel() +
    '<section class="raceNotes">' +
    map(s.players, (y) =>
      s.solo && y === s.players[1]
        ? SoloUI.notes()
        : "<details><summary>" +
          esc(y.name) +
          " · $" +
          y.cash +
          " · " +
          y.w +
          " wilds</summary>" +
          sheet(y) +
          "</details>",
    ) +
    '<details class="raceLog"><summary>Race log · seed ' +
    s.seed +
    "</summary><div class=log>" +
    map(s.log, (l) => esc(l) + "<br>") +
    "</div></details></section>";
  if (s.phase !== "score")
    root
      .querySelector(".sheetTools")
      .insertAdjacentHTML("afterend", TurnReview.settings());
  Track.paint(root, s);
  save();
}
render();
if (!setup && s.phase === "act") Layout.follow("turn");
