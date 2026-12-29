"use strict";
// The scan is a view of the engine state. Only engine commands can change a mark.
const Sheet = (() => {
  const modes = ["Auto", "Focus", "Full"];
  let mode = "Auto";
  try {
    const pref = localStorage.getItem("ls.sheet.mode");
    if (modes.includes(pref)) mode = pref;
  } catch {}
  function key(t) {
    switch (t?.kind) {
      case "buy":
      case "move":
        return "horse" + t.horse;
      case "freeBet":
      case "bet":
      case "cashOut":
        return "bet" + t.horse;
      case "helmet":
      case "jersey":
        return t.kind + t.horse;
      case "concession":
      case "clearCell":
        return "cell" + t.cell;
      case "bonus":
      case "restore":
        return "bonus" + t.slot;
      case "wild":
      case "recover":
        return t.kind;
      case "erase":
      case "mark":
        return "mark" + t.horse;
      default:
        return "";
    }
  }
  function targets(v) {
    const fields = new Map(),
      other = [];
    function append(id, c) {
      if (!id) return other.push(c);
      if (!fields.has(id)) fields.set(id, []);
      fields.get(id).push(c);
    }
    for (const c of v.choices) append(key(c.target), c);
    if (!fields.has("wild"))
      for (const j of v.wilds)
        append("wild", {
          label: "Wild #" + j,
          command: { type: "wild", horse: j },
        });
    return { fields, other };
  }
  function commit(command) {
    if (modal.open) modal.close();
    step(command);
  }
  const action = (c) =>
    btn(
      esc(c.label),
      () => commit(c.command),
      c.label === "Decline" ? "" : "on",
    );
  function pick(title, list, confirm) {
    if (list.length === 1 && !confirm) return commit(list[0].command);
    if (modal.open) modal.close();
    show(
      "<h2>" +
        esc(title) +
        "</h2><p>" +
        esc(p.name) +
        " · $" +
        p.cash +
        '</p><div class="row opts sheetChoices">' +
        map(list, action) +
        "</div>",
    );
    modal.scrollTop = 0;
  }

  // Positions in half-resolution scan coordinates. Scaling the same canvas
  // for both the crop and the overview keeps every target on the artwork.
  const box = (x, y, w, h) =>
    `left:${x / 12.465}%;top:${y / 7.45}%;width:${w / 12.465}%;height:${h / 7.45}%`;
  function paper(y, fields, layout, before = null) {
    const seat = s.players.indexOf(y);
    const old = before?.players[seat];
    const score = view.standings.find((r) => r.y === y);
    let html =
      '<div class="pocket"><small>Cash</small><strong>$' +
      y.cash +
      "</strong><small>Sets</small><strong>" +
      y.h.filter((j) => y.j.includes(j)).length +
      "</strong></div>";
    function ink(x, y, w, h, cls, label = "") {
      html +=
        '<span aria-hidden="true" class="ink ' +
        cls +
        '" style="' +
        box(x, y, w, h) +
        '">' +
        label +
        "</span>";
    }
    function field(id, title, x, y, w, h, confirm = false) {
      const list = fields.get(id);
      if (!list) return;
      const hint = esc(list.length === 1 ? list[0].label : title);
      html +=
        '<button type="button" class="sheetTarget" aria-label="' +
        hint +
        '" title="' +
        hint +
        '" data-key="' +
        id +
        '" style="' +
        box(x, y, w, h) +
        '" onclick="callbacks[' +
        (callbacks.push(() => pick(title, list, confirm)) - 1) +
        ']()"></button>';
    }
    function highlight(id, x, y, w, h) {
      html +=
        '<span aria-hidden="true" class="sheetChange" data-change="' +
        id +
        '" style="' +
        box(x, y, w, h) +
        '"></span>';
    }
    function changed(key, j) {
      return old && old[key].includes(j) !== y[key].includes(j);
    }
    if (ev(2))
      ink(1120, 62, 100, 100, "luckyInk", s.luck[s.players.indexOf(y)]);
    if (ev(0)) ink(1146, 543, 50, 37, "setRate", "$7");
    for (const j of N) {
      const row = 104 + (j - 1) * 47.8;
      if (old) {
        if ((before.own[j] === seat) !== (s.own[j] === seat))
          highlight("horse" + j, 292, row, 49, 46);
        if (changed("h", j)) highlight("helmet" + j, 345, row, 48, 46);
        if (changed("j", j)) highlight("jersey" + j, 397, row, 48, 46);
        if (changed("circled", j)) highlight("pair" + j, 371, row, 100, 46);
        if (old.b[j] !== y.b[j]) highlight("bet" + j, 496, row, 78, 46);
      }
      if (s.own[j] === seat) ink(273, row - 14, 12, 12, "owned");
      if (y.h.includes(j)) ink(345, row, 36, 36, "cross");
      if (y.j.includes(j)) ink(397, row, 36, 36, "cross");
      if (y.circled.includes(j)) ink(371, row, 100, 46, "circled");
      if (y.b[j]) ink(509, row, 44, 40, "figure", y.b[j]);
      field("horse" + j, "Horse #" + j, 292, row, 49, 46, true);
      field("helmet" + j, "Helmet #" + j, 345, row, 48, 46);
      field("jersey" + j, "Jersey #" + j, 397, row, 48, 46);
      field("bet" + j, "Bet on #" + j, 496, row, 78, 46, true);
      if (score) {
        const ticket = score.tickets.find((t) => t.horse === j);
        if (ticket) {
          if (ticket.multiplier)
            ink(
              577 + 47 * (ticket.place ? ticket.place - 1 : 3),
              row,
              44,
              44,
              "circled",
            );
          ink(789, row, 47, 44, "figure", ticket.returnValue);
        }
      }
    }
    for (let z = 0; z < 16; z++) {
      const x = 73 + (z % 4) * 48,
        cy = 190 + Math.floor(z / 4) * 47;
      if (changed("c", z)) highlight("cell" + z, x, cy, 45, 45);
      if (y.c.includes(z)) ink(x, cy, 35, 35, "cross");
      field(
        "cell" + z,
        "Concession " + "ABCD"[z >> 2] + ((z % 4) + 1),
        x,
        cy,
        45,
        45,
        y.c.includes(z),
      );
    }
    for (let z = 0; z < 12; z++) {
      const x = 92 + (z % 3) * 54.5,
        cy = 422 + Math.floor(z / 3) * 53.4;
      if (changed("r", z)) highlight("bonus" + z, x, cy, 51, 50);
      if (y.r.includes(z) || (ev(1) && [3, 6].includes(z)))
        ink(x, cy, 40, 40, "cross");
      field("bonus" + z, bon[z], x, cy, 51, 50, y.r.includes(z));
    }
    for (let z = 0; z < 3; z++) {
      const x = 288 + 46 * z,
        used = z >= y.w;
      if (old && z >= old.w !== used) highlight("wild" + z, x, 583, 44, 46);
      if (used) ink(x, 583, 35, 35, "cross");
      field(
        used ? "recover" : "wild",
        used ? "Recover a wild" : "Choose a wild number",
        x,
        583,
        44,
        46,
        true,
      );
    }
    if (old && old.cash !== y.cash) highlight("cash", 946, 485, 101, 80);
    ink(946, 485, 101, 80, "cash", y.cash);
    if (score) {
      ink(792, 490, 48, 46, "figure", score.parts[1]);
      // The printed sheet puts sets before bets. Card adjustments have no printed box.
      [0, 2, 1, 3].forEach((part, z) =>
        ink(1196, 489 + z * 52, 49, 45, "figure subtotal", score.parts[part]),
      );
      ink(1173, 698, 96, 46, "figure total", score.total);
    }
    return (
      '<div class="sheetFrame ' +
      layout +
      '"><div class="sheetCrop"><div class="paper"><img src="assets/player-sheet.jpg" alt="Player sheet for ' +
      esc(y.name) +
      '" draggable="false">' +
      html +
      "</div></div></div>"
    );
  }
  function detail(y) {
    const row = view.standings.find((r) => r.y === y);
    return (
      '<div class="dealLine">' +
      btn(
        dealImage(y.d),
        () => {
          if (modal.open) modal.close();
          show(
            "<h2>Starting card " +
              y.d +
              '</h2><div class="startZoom">' +
              dealImage(y.d) +
              "</div>",
          );
        },
        "startDeal",
      ) +
      "<small>Starting card " +
      y.d +
      " · " +
      y.w +
      " wild" +
      (y.w === 1 ? "" : "s") +
      " left" +
      (ev(2) ? " · Lucky #" + s.luck[s.players.indexOf(y)] : "") +
      (ev(0)
        ? " · Circled " +
          y.circled.length +
          " ($" +
          7 * y.circled.length +
          " at scoring)"
        : "") +
      "<br>Owns " +
      (N.filter((j) => owner(j) === y)
        .map((j) => "#" + j)
        .join(", ") || "no horses") +
      (row
        ? "<br>Card adjustment " +
          (row.parts[4] < 0 ? "−" : "+") +
          "$" +
          Math.abs(row.parts[4]) +
          " · Total $" +
          row.total
        : "") +
      "</small></div>"
    );
  }
  function showActions() {
    const { fields } = targets(view);
    const options = [...view.choices];
    if (view.title !== "Use a wild to act" && fields.has("wild"))
      options.push(...fields.get("wild"));
    if (view.canCancel)
      options.push({ label: "Cancel action", command: { type: "cancel" } });
    pick(view.title, options, true);
    modal.className = "choiceDialog";
    modal.scrollTop = 0;
  }
  function openSheet(y) {
    if (s.solo && y === s.players[1]) return SoloUI.open();
    const active = y === p && s.phase === "act";
    show(
      "<h2>" +
        esc(y.name) +
        " · $" +
        y.cash +
        "</h2><p>" +
        (active &&
        targets(view).fields.size &&
        !["mark", "B4", "erase"].includes(s.q[0]?.[0])
          ? "Tap a highlighted space."
          : "View only.") +
        '</p><div class="zoomBar">' +
        btn("Fit sheet", () => {
          const fit = modal.classList.toggle("fitSheet");
          modal.querySelector(".zoomBar button").textContent = fit
            ? "Zoom in"
            : "Fit sheet";
          const paper = modal.querySelector(".largePaper");
          paper.scrollLeft = 0;
          paper.scrollTop = 0;
        }) +
        '<small>Swipe to move around the enlarged sheet.</small></div><div class="largePaper">' +
        paper(y, active ? targets(view).fields : new Map(), "Full") +
        "</div>" +
        detail(y) +
        Market.owned(y, !active),
    );
    modal.className = "sheetDialog";
    modal.scrollTop = 0;
  }
  function secondary(fields) {
    const [a, k] = s.q[0] || [];
    if (!["B4", "mark", "erase"].includes(a)) return "";
    const cells = map(N, (j) => {
      const choice = fields.get("mark" + j)?.[0],
        marked = s.marks[k].includes(j);
      const html = tag(j) + (marked ? '<b aria-hidden="true">×</b>' : "");
      return choice
        ? btn(html, () => commit(choice.command), "markCell").replace(
            "<button",
            '<button aria-label="' +
              esc(choice.label) +
              '" title="' +
              esc(choice.label) +
              '"',
          )
        : '<span class="markCell locked">' + html + "</span>";
    });
    return (
      '<div class="secondary">' +
      '<div class="markArtwork">' +
      Market.face(k, true) +
      "</div>" +
      "<p><b>Horse #" +
      k +
      "</b> · " +
      (a === "erase" ? "Choose a mark to erase" : "Choose a number to mark") +
      '</p><div class="markRow">' +
      cells +
      "</div></div>"
    );
  }
  function panel(changedFrom = null) {
    const scoring = s.phase === "score",
      current = scoring && !s.solo ? view.standings[0].y : p;
    const { fields, other } = targets(view);
    const sharedTurn = s.phase === "act" && ev(3) && s.q[0]?.[0] === "bonus";
    const layout = scoring && mode === "Auto" ? "Full" : mode;
    let html =
      '<section class="playerPanel"><div class="seatRow">' +
      map(s.players, (y) =>
        btn(
          Market.seat(y) + " " + esc(y.name) + " · $" + y.cash,
          () => openSheet(y),
          y === current ? "on" : "",
        ),
      ) +
      "</div>";
    if (s.phase === "act") {
      html += secondary(fields);
      if (sharedTurn) html += sharedPanel();
      const extras = other.filter((c) => c.target?.kind !== "sharedBonus");
      if (extras.length || view.canCancel)
        html +=
          '<div class="row opts moreChoices">' +
          map(extras, action) +
          (view.canCancel
            ? btn("Cancel action", () => step({ type: "cancel" }))
            : "") +
          "</div>";
      if ([...fields.keys()].some((k) => !k.startsWith("mark")))
        html +=
          '<p class="sheetTip">Tap a highlighted space.' +
          (fields.has("horse" + n) && !s.q.length
            ? " Tap #" + n + " to buy."
            : "") +
          (fields.has("wild") ? " A horseshoe changes your number." : "") +
          "</p>";
    }
    html +=
      '<div class="sheetTools"><div>' +
      map(modes, (m) =>
        btn(
          m,
          () => {
            mode = m;
            try {
              localStorage.setItem("ls.sheet.mode", m);
            } catch {}
            render();
          },
          mode === m ? "on" : "",
        ),
      ) +
      "</div>" +
      btn("Enlarge sheet", () => openSheet(current)) +
      "</div>";
    html += paper(current, fields, layout, changedFrom);
    if (s.phase === "act" && fields.size)
      html +=
        '<details class="allActions"><summary>All action buttons</summary><div class="row opts">' +
        map(view.choices, action) +
        (view.title !== "Use a wild to act" && fields.has("wild")
          ? btn("Use a wild", () =>
              pick("Choose a wild number", fields.get("wild"), true),
            )
          : "") +
        "</div></details>";
    return html + detail(current) + "</section>";
  }
  function completed(y, before) {
    return paper(y, new Map(), mode, before);
  }
  return { panel, targets, showActions, completed };
})();
