"use strict";
// Navigation is local to the display. Jumping around the table never changes
// the active hand, commits a choice or adds an undo step.
const Layout = (() => {
  const links = [
    [
      "Track",
      ".trackPanel",
      "M8 5h8a7 7 0 0 1 0 14H8A7 7 0 0 1 8 5Zm0 4h8a3 3 0 1 1 0 6H8a3 3 0 1 1 0-6Zm3 6v4",
    ],
    ["Turn", ".decisions", "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"],
    [
      "Market",
      ".horseMarket",
      "M4 10v11h16V10M2 10l3-7h14l3 7ZM9 21v-7h6v7M8 10l1-7m7 7-1-7",
    ],
    ["Log", ".raceLog", "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"],
    ["Undo", "", "M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2"],
  ];
  const narrow = matchMedia("(max-width:729px)");
  function go(target) {
    if (!target) return undo();
    Track.stop(false);
    const el = root.querySelector(target);
    if (!el) return;
    if (el.matches("details")) el.open = true;
    el.scrollIntoView({ block: "start" });
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
  function header() {
    document.body.dataset.phase = setup ? "setup" : s.phase;
    const jump = document.getElementById("jump");
    jump.innerHTML = setup
      ? ""
      : map(links, ([label, target, path]) => {
          if (label === "Turn" && s.phase === "score") {
            label = "Scores";
            target = ".standings";
          }
          return btn(
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
              path +
              '"/></svg>' +
              label,
            () => go(target),
            !target ? "jumpUndo" : "",
            !target && !hist.length,
          );
        });
  }
  function follow(which) {
    if (setup) return;
    if (s.phase === "score") {
      scrollTo(0, 0);
      return;
    }
    const track = root.querySelector(".trackPanel");
    const decisions = root.querySelector(".decisions");
    const top = which === "track" ? track : decisions;
    if (narrow.matches) {
      // A new roller needs the course and the roll control. A decision needs
      // the active sheet. Leave space above the fixed phone shortcuts.
      if (which === "track" || s.phase === "roll") {
        const roll = decisions.querySelector(".rollNow");
        if (
          which !== "track" &&
          roll &&
          roll.getBoundingClientRect().bottom + scrollY > innerHeight - 68
        ) {
          decisions.scrollIntoView({ block: "start" });
        } else track.scrollIntoView({ block: "start" });
      } else decisions.scrollIntoView({ block: "start" });
    } else {
      const y = top.getBoundingClientRect().top;
      const inset =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0;
      if (y < inset || y > innerHeight * 0.4)
        top.scrollIntoView({ block: "start" });
    }
  }
  return { header, follow };
})();
