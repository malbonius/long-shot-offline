"use strict";
function eventSetup() {
  return (
    "<section><h3>Track Events</h3><div class=row>" +
    btn(
      "Off",
      () => {
        active = [];
        render();
      },
      !active.length ? "on" : "",
    ) +
    btn("Draw two", () => {
      let z = pick(idx(events));
      active = [z, pick(idx(events).filter((j) => j != z))];
      render();
    }) +
    "</div><details " +
    (active.length ? "open" : "") +
    "><summary>Choose two events</summary><div class=row>" +
    map(idx(events), (z) =>
      btn(
        events[z],
        () => {
          active = active.includes(z)
            ? active.filter((j) => j != z)
            : active.slice(-1).concat(z);
          render();
        },
        active.includes(z) ? "on" : "",
      ),
    ) +
    "</div>" +
    map(active, (z) => "<p><b>" + events[z] + "</b> · " + rules[z] + "</p>") +
    (active.includes(6)
      ? 'Mud space <select onchange="mud=+this.value">' +
        opts([3, 4, 5, 6, 7, 8, 9, 10, 11], mud) +
        "</select>"
      : "") +
    (active.includes(2)
      ? "<div class=row>" +
        map(
          idx(names.slice(0, count)),
          (z) =>
            "<label>P" +
            (z + 1) +
            ' lucky number <select onchange="luck[' +
            z +
            ']=+this.value">' +
            opts(N, luck[z]) +
            "</select></label>",
        ) +
        "</div>"
      : "") +
    "</details></section>"
  );
}
function eventInfo() {
  return s.events.length
    ? "<section>" +
        map(
          s.events,
          (z) =>
            "<details><summary>" +
            events[z] +
            (z == 6
              ? " · " + s.mud
              : z == 2
                ? " · " + s.luck.slice(0, s.players.length).join(" / ")
                : "") +
            "</summary>" +
            rules[z] +
            (z == 3
              ? "<p>" +
                map(shared, (t, j) =>
                  s.used.includes(j) ? "<s>" + t + "</s><br>" : t + "<br>",
                ) +
                "</p>"
              : "") +
            "</details>",
        ) +
        "</section>"
    : "";
}
