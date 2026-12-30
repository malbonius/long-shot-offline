"use strict";
// Coordinates use the scan scaled to 800 units across. Each spoke runs
// from the infield to the outer rail through the middle of one sector.
const Track = (() => {
  const height = (800 * 3000) / 4976;
  const spokes = [
    [351, 253, 354, 441],
    [419, 253, 420, 441],
    [476, 253, 505, 441],
    [506, 249, 633, 389],
    [519, 239, 707, 265],
    [515, 223, 686, 139],
    [501, 211, 587, 53],
    [466, 208, 478, 35],
    [403, 208, 401, 35],
    [338, 208, 342, 35],
    [294, 210, 239, 43],
    [277, 218, 122, 122],
    [273, 234, 98, 264],
    [281, 245, 149, 378],
    [303, 251, 253, 430],
    [351, 253, 354, 441],
  ];
  const podium = [
    [740, 161],
    [747, 249],
    [731, 344],
  ];
  const places = ["1st", "2nd", "3rd"];
  const speeds = { slow: 1.35, normal: 1, fast: 0.46, instant: 0 };
  let speed = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "normal";
  try {
    const stored = localStorage.getItem("ls.track.speed");
    if (Object.hasOwn(speeds, stored)) speed = stored;
  } catch {}
  let frame = 0,
    flight = null;
  function speedChange(value) {
    if (!Object.hasOwn(speeds, value)) return;
    speed = value;
    try {
      localStorage.setItem("ls.track.speed", value);
    } catch {}
  }
  function position(state, j, short = false) {
    const v = state.pos[j];
    if (v === 16) return places[state.finish.indexOf(j)];
    return short
      ? String(v)
      : v === 0
        ? "Start"
        : "Space " + v + (v >= 12 ? " · Past No Bet line" : "");
  }
  function point(space, t) {
    const [x, y, X, Y] = spokes[space];
    return {
      x: x + (X - x) * t,
      y: y + (Y - y) * t,
      angle: (Math.atan2(Y - y, X - x) * 180) / Math.PI - 90,
    };
  }
  function layout(state) {
    const slots = [],
      groups = new Map();
    for (const j of N) {
      const v = state.pos[j];
      if (v === 16) {
        const [x, y] = podium[state.finish.indexOf(j)];
        slots[j] = { x, y, angle: 0, w: 56 };
        continue;
      }
      // 0 and 15 share the same printed space on opposite ends of a lap.
      const key = v || 15;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(j);
    }
    for (const [space, group] of groups) {
      const count = group.length;
      const w = Math.min(space === 8 || space === 9 ? 58 : 65, 221 / count);
      const gap = Math.min(0.29, 0.98 / count);
      group.forEach((j, index) => {
        const lane = 0.51 + (index - (count - 1) / 2) * gap;
        const location = point(space, lane);
        // The turns narrow sharply near the infield.
        const bend = [3, 4, 5, 6, 10, 11, 12, 13, 14].includes(space);
        slots[j] = { ...location, w: Math.min(w, bend ? 28 + lane * 93 : 66) };
      });
    }
    return slots;
  }
  function runner(j) {
    return (
      '<button type="button" class="runner" data-horse="' +
      j +
      '" aria-label="Inspect horse ' +
      j +
      '" onclick="inspect(' +
      j +
      ')"><img alt="" draggable="false" src="' +
      raceArt["horse" + j] +
      '"></button>'
    );
  }
  function surface(state) {
    const mud = state.events.includes(6) ? point(state.mud, 0.82) : null;
    return (
      '<div class="surface"><img class="trackScan" alt="Golden Fields racecourse" draggable="false" src="' +
      raceArt.track +
      '">' +
      (mud
        ? '<span class="mud" style="left:' +
          mud.x / 8 +
          "%;top:" +
          (mud.y * 100) / height +
          '%">Mud</span>'
        : "") +
      map(N, runner) +
      "</div>"
    );
  }
  function strip(state) {
    return (
      '<div class="raceStrip">' +
      map(N, (j) =>
        btn(
          tag(j) + "<span>" + position(state, j, true) + "</span>",
          () => inspect(j),
          "laneKey" +
            (state.own[j] >= 0 ? " held seat" + (state.own[j] + 1) : "") +
            (state.pos[j] >= 12 && state.pos[j] < 16 ? " past" : "") +
            (state.pos[j] === 16 ? " placed" : ""),
        ),
      ) +
      "</div>"
    );
  }
  function expand() {
    show(
      '<div class="zoomBar"><h2>Golden Fields</h2>' +
        btn("Zoom in", () => {
          const fit = modal.classList.toggle("fitBoard");
          modal.querySelector(".zoomBar button").textContent = fit
            ? "Zoom in"
            : "Fit board";
          const viewport = modal.querySelector(".panTrack");
          viewport.scrollLeft =
            (viewport.scrollWidth - viewport.clientWidth) / 2;
          viewport.scrollTop = 0;
        }) +
        '</div><div class="panTrack">' +
        surface(s) +
        "</div>" +
        strip(s),
    );
    modal.className = "trackDialog fitBoard";
    modal.scrollTop = 0;
    const viewport = modal.querySelector(".panTrack");
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    paint(modal, s);
  }
  function dice(state) {
    if (state.phase === "roll" && state.nextHorse)
      return (
        '<div class="dicePair"><img class="horseDie" src="' +
        raceArt["d8-1"] +
        '" alt="Horse die fixed at 1"><img hidden style="display:none" alt=""></div>'
      );
    if (!state.die) return "";
    return (
      '<div class="dicePair"><img class="horseDie" src="' +
      raceArt["d8-" + state.die] +
      '" alt="Horse ' +
      state.die +
      '"><img class="moveDie" src="' +
      raceArt["d6-" + state.v] +
      '" alt="Movement ' +
      state.v +
      '"></div>'
    );
  }
  function panel(state) {
    return (
      '<section class="trackPanel"><div class="trackBar"><strong>Golden Fields</strong><select aria-label="Animation speed" onchange="Track.speedChange(this.value)">' +
      opts(
        Object.keys(speeds),
        speed,
        (v) =>
          ({
            slow: "Slow",
            normal: "Normal",
            fast: "Fast",
            instant: "Instant",
          })[v],
      ) +
      "</select>" +
      btn("Enlarge", expand, "enlarge") +
      '<button class="skipMotion" onclick="Track.stop()">Skip</button></div>' +
      surface(state) +
      strip(state) +
      '<div class="raceInfo">' +
      dice(state) +
      '<div><div class="label">' +
      (state.finish.length === 3
        ? state.phase === "score"
          ? "Race complete"
          : '<span class="finalRound">Final round · no more race rolls</span>'
        : state.phase === "roll" && state.nextHorse
          ? "Numbers Game · horse fixed"
          : state.die
            ? state.phase === "roll"
              ? "Last roll"
              : "Dice roll"
            : "Ready to race") +
      '</div><div class="moveCaption" aria-live="polite">' +
      esc(
        state.phase === "roll" && state.nextHorse
          ? "Only the movement die will roll."
          : state.summary || "Tap a horse to see its card.",
      ) +
      "</div></div></div>" +
      (state.phase === "score" ? "" : Layout.delayControl()) +
      "</section>"
    );
  }
  function put(el, pt, lift = 0) {
    const { x, y, angle, w } = pt;
    el.style.left = x / 8 + "%";
    el.style.top = ((y - lift) * 100) / height + "%";
    el.style.width = w / 8 + "%";
    // Keep riders upright on the far straight, facing the direction of travel.
    el.firstElementChild.style.transform =
      "rotate(" +
      angle +
      "deg) scaleY(" +
      (Math.cos((angle * Math.PI) / 180) < 0 ? -1 : 1) +
      ")";
  }
  function paint(container, state) {
    const coords = layout(state);
    container.querySelectorAll(".runner").forEach((el) => {
      const j = Number(el.dataset.horse);
      put(el, coords[j]);
      el.title =
        "Horse " +
        j +
        " · " +
        position(state, j) +
        (owner(j) ? " · " + owner(j).name : "");
      el.setAttribute("aria-label", el.title);
    });
    container.querySelectorAll(".laneKey").forEach((el, k) => {
      const j = k + 1;
      el.title =
        "Horse " +
        j +
        " · " +
        position(state, j) +
        (owner(j) ? " · " + owner(j).name : "");
      el.setAttribute("aria-label", el.title);
      el.lastElementChild.textContent = position(state, j, true);
      el.classList.toggle("past", state.pos[j] >= 12 && state.pos[j] < 16);
      el.classList.toggle("placed", state.pos[j] === 16);
    });
  }
  function lockActions(locked) {
    for (const area of root.querySelectorAll(
      ".decisions,.activeStable,.horseMarket,.surface,.raceStrip,.raceEvents",
    ))
      area.inert = locked;
  }
  function stop(complete = true) {
    if (!flight) return;
    cancelAnimationFrame(frame);
    const { panel, layoutEl, caption, pair, after, finished } = flight;
    flight = null;
    layoutEl.classList.remove("moving");
    lockActions(false);
    panel.querySelector(".trackBar select").disabled = false;
    panel
      .querySelectorAll(".highlight")
      .forEach((el) => el.classList.remove("highlight"));
    panel.querySelector(".moveCaption").textContent = caption;
    if (pair) {
      pair.style.transform = "";
      pair.children[0].src =
        raceArt[
          "d8-" + ((after.phase === "roll" && after.nextHorse) || after.die)
        ];
      pair.children[1].src = raceArt["d6-" + after.v];
    }
    paint(panel, after);
    if (complete) finished?.();
  }
  // Traverse sector centres in order. Interpolate through a smooth curve
  // around each corner, taking the short rotation through the angle wrap.
  function between(a, b, t) {
    let delta = ((b.angle - a.angle + 540) % 360) - 180;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      w: a.w + (b.w - a.w) * t,
      angle: a.angle + delta * t,
    };
  }
  function along(path, t) {
    const n = path.length - 1,
      progress = Math.min(t * n, n),
      i = Math.min(n - 1, Math.floor(progress)),
      f = progress - i;
    const a = path[i],
      b = path[i + 1],
      start = path[Math.max(0, i - 1)],
      end = path[Math.min(n, i + 2)];
    const pt = between(a, b, f);
    for (const key of ["x", "y"]) {
      const u = a[key],
        v = b[key],
        p = start[key],
        q = end[key];
      pt[key] =
        u +
        0.5 *
          f *
          (v - p + f * (2 * p - 5 * u + 4 * v - q + f * (3 * (u - v) + q - p)));
    }
    return pt;
  }
  function timeline(previous, moves) {
    const current = { pos: [...previous.pos], finish: [...previous.finish] };
    return moves.map((m) => {
      const before = layout(current);
      current.pos[m.horse] = m.to;
      if (m.to === 16 && m.from !== 16) current.finish.push(m.horse);
      const after = layout(current),
        path = [before[m.horse]];
      const direction = Math.sign(m.to - m.from);
      for (let k = m.from + direction; k !== m.to; k += direction)
        path.push({ ...point(k, 0.51), w: 61 });
      if (m.to === 16 && m.from !== 16) {
        path.push({ ...point(1, 0.51), w: 57 });
      }
      path.push(after[m.horse]);
      return {
        ...m,
        before,
        after,
        path,
        state: { pos: [...current.pos], finish: [...current.finish] },
      };
    });
  }
  function play(previous, moves, rolled, finished) {
    const factor = speeds[speed];
    if (!factor || document.hidden) return finished?.();
    const layoutEl = root.querySelector(".raceLayout"),
      panel = layoutEl.querySelector(".trackPanel");
    const label = panel.querySelector(".moveCaption"),
      pair = panel.querySelector(".dicePair");
    const runners = [...panel.querySelectorAll(".runner")],
      keys = [...panel.querySelectorAll(".laneKey")];
    const sequence = timeline(previous, moves);
    const after = s;
    flight = {
      layoutEl,
      panel,
      caption: label.textContent,
      pair,
      after,
      finished,
    };
    layoutEl.classList.add("moving");
    lockActions(true);
    panel.querySelector(".trackBar select").disabled = true;
    paint(panel, previous);
    let start = performance.now(),
      index = rolled ? -1 : 0,
      face = -1;
    const tick = (now) => {
      // Slow extends only the horse movement, leaving the dice at normal speed.
      const pace = index === -1 ? Math.min(factor, 1) : factor;
      let time = Math.max(0, (now - start) / pace);
      if (index === -1) {
        if (time < 410) {
          label.textContent = after.fixedHorse
            ? "Horse #1 fixed · rolling movement…"
            : "Rolling…";
          const v = Math.floor(time / 65);
          if (v !== face) {
            face = v;
            if (!after.fixedHorse)
              pair.children[0].src =
                raceArt["d8-" + (((v * 3 + after.die) % 8) + 1)];
            pair.children[1].src = raceArt["d6-" + (((v + after.v) % 3) + 1)];
          }
          if (!after.fixedHorse)
            pair.style.transform =
              "translateY(" +
              -6 * Math.sin((Math.PI * time) / 410) +
              "px) rotate(" +
              12 * Math.sin(time / 28) +
              "deg)";
          frame = requestAnimationFrame(tick);
          return;
        }
        pair.style.transform = "";
        pair.children[0].src =
          raceArt[
            "d8-" + ((after.phase === "roll" && after.nextHorse) || after.die)
          ];
        pair.children[1].src = raceArt["d6-" + after.v];
        start = now;
        time = 0;
        index = 0;
      }
      const m = sequence[index];
      if (!m) {
        stop();
        return;
      }
      const duration = 220 * (m.path.length - 1) + 100;
      const t = Math.min(1, time / duration);
      if (!m.started) {
        m.started = true;
        const change = m.to - m.from;
        label.textContent =
          (m.event ||
            (m.secondary
              ? "Secondary"
              : rolled
                ? after.fixedHorse
                  ? "Fixed"
                  : "Rolled"
                : "Effect")) +
          " · #" +
          m.horse +
          " " +
          (change === 0
            ? "stays put"
            : m.to === 16
              ? "finishes " + position(m.state, m.horse)
              : "moves " + (change > 0 ? "+" : "") + change);
        runners[m.horse - 1].classList.add("highlight");
        keys[m.horse - 1].classList.add("highlight");
      }
      for (const j of N) {
        if (j === m.horse)
          put(
            runners[j - 1],
            along(m.path, t),
            5 * Math.abs(Math.sin(t * Math.PI * (m.path.length - 1))),
          );
        else put(runners[j - 1], between(m.before[j], m.after[j], t));
      }
      if (t === 1) {
        paint(panel, m.state);
        runners[m.horse - 1].classList.remove("highlight");
        keys[m.horse - 1].classList.remove("highlight");
        index++;
        start = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  return {
    dice,
    paint,
    position,
    play,
    stop,
    panel,
    animated: () => !!speeds[speed] && !document.hidden,
    speedChange,
    layout,
    timeline,
  };
})();
