"use strict";
// One original sheet, four cards across by two down. All marks and active
// areas are HTML so the same artwork works at every zoom level.
function eventFace(z, state, interactive = false) {
  let marks = "";
  if (state && z === 3) {
    marks = map(shared, (text, slot) => {
      const used = state.used.includes(slot);
      const choice =
        interactive &&
        view.choices.find(
          (c) => c.target?.kind === "sharedBonus" && c.target.slot === slot,
        );
      const label = "Bonus " + (slot + 1) + " · " + text;
      // Printed columns have different widths, particularly the two bets.
      const [x, w] = [
        [144, 100],
        [255, 72],
        [336, 138],
        [483, 103],
      ][slot % 4];
      const pos =
        'style="left:' +
        x / 7.32 +
        "%;width:" +
        w / 7.32 +
        "%;top:" +
        (56.3 + Math.floor(slot / 4) * 14.8) +
        '%"';
      if (used)
        return (
          '<span class="eventMark taken" aria-hidden="true" ' + pos + "></span>"
        );
      if (!interactive) return "";
      if (!choice)
        return '<span class="eventMark unavailable" ' + pos + "></span>";
      return btn("", () => takeEvent(choice), "eventMark available").replace(
        "<button",
        "<button " +
          pos +
          ' aria-label="' +
          esc(label) +
          '" title="' +
          esc(label) +
          '" data-bonus="' +
          slot +
          '"',
      );
    });
  }
  return (
    '<span class="eventFace" data-event="' +
    z +
    '" style="background-position:' +
    ((z % 4) * 100) / 3 +
    "% " +
    (z >= 4 ? 100 : 0) +
    '%">' +
    marks +
    "</span>"
  );
}
function takeEvent(choice) {
  if (modal.open) modal.close();
  step(choice.command);
}
function sharedList(choosing) {
  const { blockedBonus } = LongShot.context(s);
  return (
    '<div class="rewardList">' +
    map(shared, (text, slot) => {
      const choice =
        choosing &&
        view.choices.find(
          (c) => c.target?.kind === "sharedBonus" && c.target.slot === slot,
        );
      const reason = choosing
        ? blockedBonus(slot)
        : s.used.includes(slot)
          ? "Taken"
          : "";
      const content =
        "<b>" +
        (slot + 1) +
        "</b><span>" +
        esc(text) +
        (reason ? "<small>" + esc(reason) + "</small>" : "") +
        "</span>";
      return choice
        ? btn(content, () => takeEvent(choice), "rewardPick")
        : '<div class="rewardPick' +
            (reason ? " blocked" : "") +
            '">' +
            content +
            "</div>";
    }) +
    "</div>"
  );
}
function sharedPanel() {
  const any = view.choices.some((c) => c.target?.kind === "sharedBonus");
  return (
    '<div class="sharedPanel"><div class="row"><strong>New Concession</strong>' +
    btn("Enlarge", () => openEvent(3), "eventZoom") +
    "</div><p>" +
    (any
      ? "Tap a highlighted bonus or choose one on your sheet."
      : "No shared bonus available. Choose a bonus on your sheet.") +
    "</p>" +
    eventFace(3, s, true) +
    "<details><summary>Shared bonuses in detail</summary>" +
    sharedList(true) +
    "</details></div>"
  );
}
function eventStatus(z, hand = p) {
  if (z === 2)
    return s.players.map((_, j) => "P" + (j + 1) + " #" + s.luck[j]).join("  ");
  if (z === 3) return 8 - s.used.length + " of 8 left";
  if (z === 6) return "Space " + s.mud;
  if (z === 4 && s.phase === "act") return "Bank $" + s.v;
  if (z === 0 && s.phase === "act") return hand.circled.length + " circled";
  return "";
}
function openEvent(z) {
  const state = setup ? null : s;
  const choosing =
    state && z === 3 && state.phase === "act" && state.q[0]?.[0] === "bonus";
  let detail = "";
  if (state) {
    if (z === 2 || z === 0)
      detail =
        '<div class="eventHands">' +
        map(
          s.players,
          (y, j) =>
            "<p><b>" +
            esc(y.name) +
            "</b> " +
            (z === 2
              ? " · Lucky " + tag(s.luck[j])
              : " · " +
                y.circled.length +
                " circled · $" +
                7 * y.circled.length +
                " at scoring") +
            "</p>",
        ) +
        "</div>";
    if (z === 6) detail = "<p><b>Mud pit · space " + s.mud + "</b></p>";
    if (z === 3)
      detail =
        (choosing
          ? "<p><b>" +
            esc(p.name) +
            " · $" +
            p.cash +
            "</b> · Pick a shared bonus below.</p>"
          : "<p>Shared by all hands. Take a bonus when you complete a line.</p>") +
        sharedList(choosing);
    if (z === 4) {
      const choice = view.choices.find((c) => c.target?.kind === "bank");
      if (choice)
        detail = btn(
          "Take $" + s.v + " as " + esc(p.name) + "’s action",
          () => takeEvent(choice),
          "gold",
        );
    }
    if (
      [2, 7].includes(z) &&
      ((s.phase === "roll" && s.nextHorse) ||
        (s.phase === "act" && s.fixedHorse))
    )
      detail +=
        "<p>Numbers Game fixes the horse die. This event needs a roll.</p>";
  }
  const card = choosing
    ? '<div class="rewardZoom">' + eventFace(z, state, true) + "</div>"
    : eventFace(z, state);
  show(
    "<h2>" + events[z] + "</h2>" + card + "<p>" + rules[z] + "</p>" + detail,
  );
  modal.className = "eventDialog";
  modal.scrollTop = 0;
}
function eventSetup() {
  const status =
    active.length === 1
      ? "Choose one more event"
      : active.length === 2
        ? "Two events selected"
        : "Choose two events";
  return (
    '<section class="eventSetup"><div class="row"><h3>Track Events</h3>' +
    btn(
      "Off",
      () => {
        active = [];
        render();
      },
      active.length ? "" : "on",
    ) +
    btn("Draw two", () => {
      const z = pick(idx(events));
      active = [z, pick(idx(events).filter((j) => j !== z))];
      render();
    }) +
    "</div><details " +
    (active.length ? "open" : "") +
    "><summary>" +
    status +
    "</summary>" +
    (active.length === 2
      ? "<p>Tap another card to replace " +
        events[active[0]] +
        ", or tap a selected card to remove it.</p>"
      : "") +
    '<div class="eventGrid">' +
    map(idx(events), (z) => {
      const selected = active.includes(z);
      return btn(
        eventFace(z) + "<span>" + events[z] + "</span>",
        () => {
          active = selected
            ? active.filter((j) => j !== z)
            : active.slice(-1).concat(z);
          render();
        },
        "eventPick" + (selected ? " on" : ""),
      ).replace("<button", '<button aria-pressed="' + selected + '"');
    }) +
    "</div>" +
    map(
      active,
      (z) =>
        '<div class="eventDescription">' +
        btn(events[z], () => openEvent(z), "eventZoom") +
        " " +
        rules[z] +
        "</div>",
    ) +
    (active.includes(6)
      ? '<label>Mud space <select onchange="mud=+this.value">' +
        opts([3, 4, 5, 6, 7, 8, 9, 10, 11], mud) +
        "</select></label>"
      : "") +
    (active.includes(2)
      ? '<div class="row luckyInputs">' +
        map(
          idx(names.slice(0, count)),
          (j) =>
            "<label>" +
            (solo && j === 1 ? "Roland" : "P" + (j + 1)) +
            ' lucky number <select onchange="luck[' +
            j +
            ']=+this.value">' +
            opts(N, luck[j]) +
            "</select></label>",
        ) +
        "</div>"
      : "") +
    "</details></section>"
  );
}
function eventInfo(hand = p) {
  if (!s.events.length) return "";
  return (
    '<div class="raceEvents">' +
    map(s.events, (z) => {
      const status = eventStatus(z, hand);
      return btn(
        eventFace(z, s) +
          "<span>" +
          events[z] +
          (status ? "<small>" + status + "</small>" : "") +
          "</span>",
        () => openEvent(z),
        "eventTile",
      );
    }) +
    "</div>"
  );
}
