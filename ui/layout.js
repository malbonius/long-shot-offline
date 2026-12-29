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
    ["Aids", "aids", "M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14"],
    ["Undo", "", "M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2"],
  ];
  const narrow = matchMedia("(max-width:729px)");
  function go(target) {
    cancelReview();
    if (target === "aids") return openAids();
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
    cancelReview();
    if (setup)
      nav.insertAdjacentHTML(
        "beforeend",
        btn("Player aids", openAids, "setupAids"),
      );
    nav.insertAdjacentHTML(
      "beforeend",
      '<button class="themeSwitch" type="button" aria-label="Dark mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/><path class="sun" d="M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/></svg></button>',
    );
    const toggle = nav.querySelector(".themeSwitch");
    function theme(dark) {
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
    theme(document.documentElement.dataset.theme === "dark");
    toggle.onclick = () => {
      const dark = toggle.getAttribute("aria-pressed") !== "true";
      theme(dark);
      try {
        localStorage.setItem("ls.dark", dark ? "1" : "0");
      } catch {}
    };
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
              (target === "aids"
                ? '<span class="aidLong">Player aids</span><span class="aidShort">Aids</span>'
                : label),
            () => go(target),
            !target ? "jumpUndo" : target === "aids" ? "aidButton" : "",
            !target && !hist.length,
          );
        });
  }
  function follow(which) {
    if (setup) return;
    if (s.phase === "score" && which !== "track") {
      scrollTo(0, 0);
      return;
    }
    const track = root.querySelector(".trackPanel");
    const decisions = root.querySelector(".decisions");
    const top = which === "track" ? track : decisions;
    if (narrow.matches) {
      // A new roller needs the course and the roll control. A decision needs
      // the active sheet. Leave space above the fixed phone shortcuts.
      if (which === "track" || (s.phase === "roll" && !s.solo)) {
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
  // A review is tied to one render only. It never locks the sheet or delays
  // a command. Tapping the track, scrolling or changing screens cancels it.
  const delays = {
    0: "Immediately",
    3: "After 3 seconds",
    5: "After 5 seconds",
    manual: "Stay on track",
  };
  let delay = "3",
    review;
  try {
    const saved = localStorage.getItem("ls.turnDelay");
    if (Object.hasOwn(delays, saved)) delay = saved;
  } catch {}
  function delayControl() {
    return (
      '<label class="turnDelay">Show turn<select onchange="Layout.setDelay(this.value)">' +
      opts(Object.keys(delays), delay, (k) => delays[k]) +
      "</select></label>"
    );
  }
  function setDelay(value) {
    if (!Object.hasOwn(delays, value)) return;
    cancelReview();
    delay = value;
    try {
      localStorage.setItem("ls.turnDelay", delay);
    } catch {}
  }
  function cancelReview() {
    if (!review) return;
    clearTimeout(review.timer);
    review.abort.abort();
    review.panel.classList.remove("reviewing");
    review = undefined;
  }
  function afterMovement() {
    const entry = {
      abort: new AbortController(),
      panel: root.querySelector(".trackPanel"),
      start: scrollY,
    };
    review = entry;
    const options = { signal: entry.abort.signal, passive: true };
    const moved = () => Math.abs(scrollY - entry.start) >= 8;
    window.addEventListener(
      "scroll",
      () => {
        if (moved()) cancelReview();
      },
      options,
    );
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.target.closest(".skipMotion")) cancelReview();
      },
      options,
    );
    window.addEventListener("keydown", cancelReview, options);
    document.addEventListener("visibilitychange", cancelReview, options);
    narrow.addEventListener("change", cancelReview, options);
    function finish() {
      if (review !== entry) return;
      cancelReview();
      if (!moved() && !document.hidden && !modal.open) follow("turn");
    }
    return () => {
      if (review !== entry) return;
      if (document.hidden || modal.open || moved()) return cancelReview();
      if (!narrow.matches || delay === "0") return finish();
      if (delay === "manual") return cancelReview();
      entry.panel.style.setProperty("--review-time", delay + "s");
      entry.panel.classList.add("reviewing");
      entry.timer = setTimeout(finish, Number(delay) * 1000);
    };
  }
  let aidPage = 0;
  function openAids() {
    cancelReview();
    Track.stop(false);
    const faces = [
      "Order of play, actions and tips",
      "Concession bonuses, horse abilities and scoring",
    ];
    show(
      '<div class="aidHead"><h2>Player aids</h2><button class="zoomAid">Zoom in</button></div>' +
        '<div class="aidSelector" role="group" aria-label="Player aid">' +
        "<button>Turn &amp; actions</button><button>Bonuses &amp; scoring</button></div>" +
        '<div class="aidView" tabindex="0">' +
        map(
          faces,
          (alt, index) =>
            '<img src="assets/playerAid' +
            (index + 1) +
            '.png" alt="' +
            alt +
            '" width="850" height="1550">',
        ) +
        "</div>",
    );
    modal.className = "aidDialog";
    modal.setAttribute("aria-label", "Player aids");
    modal.addEventListener("close", () => modal.removeAttribute("aria-label"), {
      once: true,
    });
    const area = modal.querySelector(".aidView"),
      zoom = modal.querySelector(".zoomAid"),
      pages = [...modal.querySelectorAll(".aidSelector button")];
    function display(page) {
      aidPage = page;
      pages.forEach((b, index) => {
        b.classList.toggle("on", index === page);
        b.setAttribute("aria-pressed", String(index === page));
        area.children[index].hidden = index !== page;
      });
      area.scrollTo(0, 0);
    }
    pages.forEach((b, index) => (b.onclick = () => display(index)));
    zoom.onclick = () => {
      const large = area.classList.toggle("zoomed");
      zoom.textContent = large ? "Fit width" : "Zoom in";
      area.scrollTo(0, 0);
    };
    display(aidPage);
    modal.scrollTop = 0;
  }
  return {
    header,
    follow,
    afterMovement,
    delayControl,
    setDelay,
    cancelReview,
  };
})();
