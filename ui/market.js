"use strict";

// Every action is a choice from this turn's view. Display filters do not
// enter the saved race or change which hand the engine is resolving.
const Market = (() => {
  const namesBySet = {
    A: [
      "Chain Reaction",
      "Too Lucky",
      "Scatter Shot",
      "Early Bird Special",
      "Charley Horse",
      "Miracle Worker",
      "Better Safe Than Sorry",
      "Nitro Nellie",
    ],
    F: [
      "Row Your Boat",
      "Make It Rain",
      "Cook the Books",
      "Mint Condition",
      "Bottom Dollar",
      "Dirty Laundry",
      "Cheer Up Buttercup",
      "Donut Dollie",
    ],
    T: [
      "Golden Corral",
      "Pie in the Sky",
      "Show Me the Money",
      "Dance Card",
      "Marks the Spot",
      "Lone Ranger",
      "Bread Line",
      "Great Appreciation",
    ],
    H: [
      "Rocket Boots",
      "Favorite Snack",
      "Spur of the Moment",
      "Into Thin Air",
      "Laundry Day",
      "Photo Finish",
      "Sticky Fingers",
      "Product Placement",
    ],
    B: [
      "Bettor Butter",
      "Lemonade Stan",
      "Triple Scoop",
      "Double Crosser",
      "Fancy Hat",
      "Partner in Crime",
      "Fair Play",
      "Magic Hate Ball",
    ],
    D: [
      "Out of Alignment",
      "Silver Spoon",
      "Receding Mare Line",
      "Three Four Five",
      "Five Leaf Clover",
      "Equestrian Inception",
      "Jack Pot",
      "You Bettor, You Bet",
    ],
    L: [
      "Strung Along",
      "Dollar Menu",
      "Pay It Forward",
      "Flex Your Quads",
      "The Sting",
      "Night Mare",
      "Line Your Pockets",
      "Purple Rein",
    ],
    R: [
      "Numbers Game",
      "Half Off Sale",
      "Loosey Goosey",
      "Clip ’N Save",
      "Tollbooth Tina",
      "Kick the Tires",
      "Inventory Check",
      "Capital Gains",
    ],
  };
  const setFor = (j) => (setup ? market[j - 1] : s.m[j]);
  const name = (j) => namesBySet[setFor(j)][j - 1];
  const ownedBy = (y) => N.filter((j) => owner(j) === y);
  function seat(y) {
    const number = s.players.indexOf(y) + 1;
    return (
      '<span class="seatNumber seat' +
      number +
      '" aria-label="Seat ' +
      number +
      '">' +
      number +
      "</span>"
    );
  }
  function status(j) {
    const y = owner(j);
    if (y) return seat(y) + "<strong>" + esc(y.name) + "</strong>";
    return !live(j)
      ? "<strong>Finished</strong>"
      : s.phase === "score"
        ? "<strong>Unowned</strong>"
        : "<strong>Available · $" + price(j) + "</strong>";
  }
  function entries(v, j) {
    return v.choices.filter(
      ({ target: t }) =>
        t && t.horse === j && !["mark", "erase"].includes(t.kind),
    );
  }
  function markChoices(v, j) {
    return v.choices.filter(
      ({ target: t }) =>
        t && t.card === j && ["mark", "erase"].includes(t.kind),
    );
  }
  function commit(choice) {
    if (modal.open) modal.close();
    step(choice.command);
  }
  // The number roofs are printed above the eight spaces. For erased starting
  // marks, expose the matching blank square from a different supplied scan.
  function face(j, interactive = false) {
    if (setup) return picture(j);
    const marks = s.marks[j];
    const options = interactive ? markChoices(view, j) : [];
    const overlays = map(N, (h) => {
      const printed = startingMarks[j].includes(h),
        marked = marks.includes(h);
      const left = (53.5 + 79.15 * (h - 1)) / 6.6;
      const pos = 'style="left:' + left + '%"';
      const choice = options.find((c) => c.target.horse === h);
      let result = "";
      if (printed && !marked) {
        result =
          '<span class="cleanSlot" ' +
          pos +
          '><img alt="" src="' +
          art.A2 +
          '" style="left:' +
          (50 - left * 10) +
          '%"></span>';
      }
      if (!printed && marked)
        result += '<span class="addedMark" ' + pos + "></span>";
      if (choice)
        result += btn("", () => commit(choice), "barTarget").replace(
          "<button",
          "<button " +
            pos +
            ' aria-label="' +
            esc(choice.label) +
            '" title="' +
            esc(choice.label) +
            '"',
        );
      return result;
    });
    return '<span class="cardFace">' + picture(j) + overlays + "</span>";
  }
  function preview(j, readOnly = false) {
    const alt = "Inspect #" + j + " " + name(j) + " · " + sets[setFor(j)];
    return btn(face(j), () => inspect(j, readOnly), "cardPreview").replace(
      "<button",
      '<button aria-label="' + esc(alt) + '" title="' + esc(alt) + '"',
    );
  }
  function owned(y, readOnly = false) {
    const numbers = ownedBy(y);
    if (!numbers.length) return "";
    return (
      '<div class="stableHead">' +
      seat(y) +
      "<h3>" +
      esc(y.name) +
      " · Owned horses (" +
      numbers.length +
      ')</h3></div><div class="stableCards">' +
      map(
        numbers,
        (j) =>
          "<div>" +
          preview(j, readOnly) +
          "<small>" +
          esc(sets[s.m[j]]) +
          " · " +
          position(j) +
          "</small></div>",
      ) +
      "</div>"
    );
  }
  function stable() {
    if (s.phase === "score" || !ownedBy(p).length) return "";
    return '<section class="activeStable">' + owned(p) + "</section>";
  }
  function position(j) {
    const x = s.pos[j];
    return x === 16
      ? '<b class="placedText">' + Track.position(s, j) + "</b>"
      : x === 0
        ? "Start"
        : "Space " + x + (x >= 12 ? " · Past line" : "");
  }
  function focus(j) {
    if (s.phase !== "act") return "";
    if (s.wild && j === n) return "Wild";
    if (j === s.die) return "Rolled";
    return "";
  }
  // Available means unowned and still running. Affordability depends on
  // the current offer and may include a fee on top of the printed price.
  function shortfall(j) {
    if (s.phase !== "act" || !live(j) || owner(j)) return 0;
    const a = s.q[0]?.[0];
    const kind =
      a === "R2"
        ? "half"
        : a === "buy"
          ? "free"
          : !a && j === n
            ? "normal"
            : null;
    if (!kind) return 0;
    return Math.max(0, purchaseCost(j, kind) - p.cash);
  }
  function tile(j) {
    const pick = entries(view, j).find((c) =>
      ["buy", "sell"].includes(c.target.kind),
    );
    const label = focus(j),
      missing = shortfall(j);
    let offer = "";
    if (pick) {
      const t = pick.target;
      const text =
        t.kind === "sell"
          ? "Sell · +$" + price(j)
          : s.q[0]?.[0] === "buy"
            ? t.fee
              ? "Take · $" + t.fee + " toll"
              : "Take free"
            : s.q[0]?.[0] === "R2"
              ? "Half price · $" + t.cost
              : "Buy · $" + t.cost;
      offer = btn(text, () => inspect(j), "offerBtn gold");
    }
    if (missing)
      offer = '<small class="underfunded">Need $' + missing + " more</small>";
    return (
      '<article data-card="' +
      j +
      '" class="marketTile' +
      (pick ? " canTrade" : "") +
      (label ? " isFocus" : "") +
      '">' +
      '<div class="tileTop"><span>' +
      sets[s.m[j]] +
      "</span>" +
      (label ? "<b>" + label + "</b>" : "") +
      "</div>" +
      preview(j) +
      '<div class="ownerLine">' +
      status(j) +
      '</div><div class="tileMeta">' +
      position(j) +
      "</div>" +
      offer +
      "</article>"
    );
  }
  function filter(group) {
    const area = root.querySelector(".horseMarket");
    let shown = 0;
    for (const card of area.querySelectorAll(".marketTile")) {
      const j = +card.dataset.card;
      const include =
        group === "all" ||
        (group === "open" ? live(j) && !owner(j) : s.own[j] === group);
      card.hidden = !include;
      if (include) shown++;
    }
    area.querySelectorAll(".marketFilters button").forEach((button) => {
      const selected = button.dataset.group === String(group);
      button.classList.toggle("on", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    area.querySelector(".emptyMarket").hidden = shown !== 0;
  }
  function jump() {
    filter("all");
    const panel = root.querySelector(".horseMarket");
    panel.scrollIntoView({ block: "start" });
    panel.focus({ preventScroll: true });
  }
  function back() {
    const area = root.querySelector(".decisions");
    area.scrollIntoView({ block: "start" });
    area.querySelector("button")?.focus({ preventScroll: true });
  }
  function shortcut() {
    const [a, k] = s.q[0] || [];
    const j = ["mark", "erase", "B4"].includes(a) ? k : n;
    return (
      '<div class="marketShortcuts">' +
      btn("Horse market", jump) +
      (s.phase === "act" && j
        ? btn(tag(j) + " " + esc(name(j)), () => inspect(j), "quickHorse")
        : "") +
      "</div>"
    );
  }
  function panel() {
    const open = N.filter((j) => live(j) && !owner(j)).length;
    const groups = [["all", "All", 8]];
    if (s.phase !== "score") groups.push(["open", "Available", open]);
    s.players.forEach((y, index) =>
      groups.push([index, seat(y) + esc(y.name), ownedBy(y).length]),
    );
    const filters = map(groups, ([id, title, total]) =>
      btn(
        title + ' <span class="groupCount">' + total + "</span>",
        () => filter(id),
        id === "all" ? "on" : "",
      ).replace(
        "<button",
        '<button data-group="' + id + '" aria-pressed="' + (id === "all") + '"',
      ),
    );
    const heading = s.phase === "score" ? "Final ownership" : "Horse market";
    return (
      '<section class="horseMarket" tabindex="-1"><div class="marketHead"><div><div class="label">' +
      (s.phase === "score" ? "Race complete" : esc(p.name) + " · $" + p.cash) +
      "</div><h2>" +
      heading +
      "</h2></div>" +
      (s.phase === "score"
        ? btn("Standings", () => scrollTo(0, 0))
        : btn("Back to turn", back)) +
      "</div>" +
      '<div class="marketFilters" role="group" aria-label="Show horses">' +
      filters +
      "</div>" +
      '<div class="marketGrid">' +
      map(N, tile) +
      '</div><p class="emptyMarket" hidden>No horses in this group.</p></section>'
    );
  }
  function holdings(j) {
    return (
      '<table class="horseLedger"><thead><tr><th>Player</th><th>Bet</th><th>Helmet</th><th>Jersey</th></tr></thead><tbody>' +
      map(
        s.players,
        (y) =>
          "<tr" +
          (s.phase !== "score" && p === y ? ' class="currentHand"' : "") +
          "><td>" +
          seat(y) +
          " " +
          esc(y.name) +
          "</td><td>$" +
          y.b[j] +
          "</td><td>" +
          (y.h.includes(j) ? "Yes" : "–") +
          "</td><td>" +
          (y.j.includes(j) ? "Yes" : "–") +
          "</td></tr>",
      ) +
      "</tbody></table>"
    );
  }
  function actions(j) {
    const marks = markChoices(view, j);
    const choices = entries(view, j);
    const trade = choices.find((c) => ["buy", "sell"].includes(c.target.kind));
    if (
      !choices.some((c) => c.target.kind === "wild") &&
      view.wilds.includes(j)
    )
      choices.push({
        label: "Use wild #" + j,
        target: { kind: "wild" },
        command: { type: "wild", horse: j },
      });
    let html = "";
    if (trade) {
      const value =
        trade.target.kind === "sell" ? price(j) : -trade.target.cost;
      html +=
        '<div class="tradeLine">' +
        btn(esc(trade.label), () => commit(trade), "confirmTrade gold") +
        "<strong>Cash after · $" +
        (p.cash + value) +
        "</strong></div>";
    }
    if (marks.length) {
      html +=
        '<p class="sheetTip">Tap a highlighted space on the card to ' +
        (marks[0].target.kind === "erase" ? "erase a mark." : "add a mark.") +
        "</p>";
    }
    const missing = shortfall(j);
    if (missing)
      html +=
        '<p class="underfunded">Need $' +
        missing +
        " more to buy" +
        (toll() ? " including the $2 toll" : "") +
        ".</p>";
    const others = choices.filter((c) => c !== trade);
    if (others.length)
      html +=
        '<div class="horseChoices row">' +
        map(others, (c) => btn(esc(c.label), () => commit(c), "on")) +
        "</div>";
    if (!html) return "";
    return (
      '<div class="horseActions"><div class="label">' +
      esc(p.name) +
      " · $" +
      p.cash +
      "</div>" +
      html +
      "</div>"
    );
  }
  function inspect(j, readOnly = false) {
    if (!setup && root.querySelector(".raceLayout.moving")) return;
    if (modal.open) modal.close();
    const canPlay = !setup && !readOnly && s.phase === "act";
    const links =
      btn(
        "‹",
        () => inspect(j === 1 ? 8 : j - 1, readOnly),
        "horsePrev",
      ).replace("<button", '<button aria-label="Previous horse"') +
      '<div><div class="label">' +
      sets[setFor(j)] +
      " · Horse " +
      j +
      "</div><h2>" +
      esc(name(j)) +
      "</h2></div>" +
      btn(
        "›",
        () => inspect(j === 8 ? 1 : j + 1, readOnly),
        "horseNext",
      ).replace("<button", '<button aria-label="Next horse"');
    let body = '<div class="horseNav">' + links + "</div>" + face(j, canPlay);
    if (!setup) {
      body +=
        '<div class="horseDetail"><div class="ownerLine">' +
        status(j) +
        "</div><strong>" +
        Track.position(s, j) +
        "</strong></div>" +
        '<div class="liveMoves">Secondary movement · ' +
        (s.marks[j].map((h) => "#" + h).join(", ") || "None") +
        "</div>" +
        (canPlay ? actions(j) : "") +
        holdings(j);
    }
    show(body);
    modal.className = "horseDialog";
    modal.scrollTop = 0;
  }
  return {
    panel,
    seat,
    stable,
    owned,
    face,
    inspect,
    shortcut,
    entries,
    markChoices,
    name,
  };
})();
