"use strict";
// Render the Barn type on the unmodified Blank card. All positions are in the
// 660 × 466 coordinate system of the existing offline scans.
const BarnCard = (() => {
  // Each header has its own safe area between the printed number and horse.
  const cards = [
    null,
    {
      name: ["Numbers", "Game"],
      bg: "#db2d33",
      header: [97, 335],
      widths: [214, 167],
      mask: [44, 154, 259, 155],
      cx: 169,
      lines: [
        "When bought:",
        "At the end of this",
        "round, set the {die}",
        "to {one}. Do not roll",
        "the {die} next round.",
      ],
    },
    {
      name: ["Half Off", "Sale"],
      bg: "#eedf4c",
      header: [118, 337],
      widths: [203, 169],
      mask: [10, 151, 265, 185],
      cx: 145,
      lines: [
        "When bought:",
        "You may buy an",
        "additional horse",
        "for half price.",
      ],
    },
    {
      name: ["Loosey", "Goosey"],
      bg: "#025596",
      header: [111, 342],
      widths: [198, 213],
      mask: [17, 139, 297, 200],
      cx: 162,
      lines: ["When bought:", "Erase up to two", "marks on your {wild}."],
    },
    {
      name: ["Clip ’N", "Save"],
      bg: "#e06090",
      header: [121, 383],
      widths: [170, 177],
      mask: [16, 152, 308, 175],
      cx: 168,
      lines: [
        "When bought:",
        "Receive a refund of",
        "$2 for each horse",
        "you own, including",
        "this one.",
      ],
    },
    {
      name: ["Tollbooth", "Tina"],
      bg: "#07844e",
      header: [111, 325],
      widths: [204, 161],
      mask: [13, 151, 317, 178],
      cx: 177,
      lines: [
        "When an opponent",
        "buys a second horse,",
        "they must first pay",
        "you $2.",
      ],
    },
    {
      name: ["Kick", "The Tires"],
      bg: "#10afe7",
      header: [116, 334],
      widths: [166, 208],
      mask: [25, 141, 291, 193],
      cx: 175,
      lines: [
        "Alternate action:",
        "You may sell this",
        "horse back to the",
        "bank for its cost",
        "if no horse has",
        "finished the race.",
      ],
    },
    {
      name: ["Inventory", "Check"],
      bg: "#e68635",
      header: [112, 377],
      widths: [243, 193],
      mask: [35, 150, 275, 177],
      cx: 173,
      lines: [
        "When bought:",
        "Mark any 2 {jersey}",
        "(do not perform",
        "{jersey} actions).",
      ],
    },
    {
      name: ["Capital", "Gains"],
      bg: "#5f367d",
      header: [111, 328],
      widths: [202, 188],
      mask: [18, 161, 304, 168],
      cx: 173,
      lines: ["{die} {eight}: Gain $1", "for each horse", "you own."],
    },
  ];
  const words = {
    die: "horse die",
    one: "1",
    eight: "8",
    wild: "wild numbers",
    jersey: "jersey",
  };
  const symbols = {
    die: '<path fill="#ba3342" d="M0 -14L-15 2L2 4Z"/><path fill="#394679" d="M0 -14L15 2L2 4Z"/><path fill="#338658" d="M-15 2L2 4L0 14Z"/><path fill="#e1a533" d="M15 2L2 4L0 14Z"/>',
    wild:
      '<path fill="#372413" d="M-8 14L-15 -4Q-16 -15 0 -15T15 -4L8 14H3L8 -5Q8 -10 0 -10T-8 -5L-3 14Z"/>' +
      [-1, 1]
        .map((side) =>
          [
            [-11, -5],
            [-10, 1],
            [-8, 7],
            [-5, -12],
          ]
            .map(
              ([x, y]) =>
                `<circle cx="${side * x}" cy="${y}" r="1.25" fill="white"/>`,
            )
            .join(""),
        )
        .join(""),
    jersey:
      '<path d="M-16 -4L-6 -14L0 -10L6 -14L16 -4L11 2L9 0V14H-9V0L-11 2Z"/>' +
      [-5, 4]
        .map((y) =>
          [-5, 5]
            .map(
              (x) => `<path fill="white" d="M${x} ${y - 5}l4 5 -4 5 -4 -5Z"/>`,
            )
            .join(""),
        )
        .join("") +
      '<path fill="white" d="M0 -5l4 5 -4 5 -4 -5Z"/>',
  };
  for (const [k, v, colour] of [
    ["one", 1, "#d32632"],
    ["eight", 8, "#603877"],
  ])
    symbols[k] =
      `<path fill="${colour}" d="M0 -14L18 12H-18Z"/><text fill="white" y="9" font-size="18">${v}</text>`;

  const label = (x, y, text, size, width, fill) =>
    `<text x="${x}" y="${y}" fill="${fill}" stroke="${fill}" stroke-width="${size * 0.029}" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${text.toUpperCase()}</text>`;
  function line(text, cx, y, limit, size) {
    // Give icon runs a fixed width. SVG textLength keeps browser font fallback
    // from pushing words into the horse illustration.
    const pieces = text
      .split(/(\{\w+\})/)
      .filter(Boolean)
      .map((part) => {
        const token = part.startsWith("{");
        const width = token
          ? 34
          : [...part.toUpperCase()].reduce(
              (v, c) =>
                v +
                size *
                  (" I.:'".includes(c) ? 0.39 : "MW".includes(c) ? 1.06 : 0.83),
              0,
            );
        return { part, token, width };
      });
    const natural = pieces.reduce((v, p) => v + p.width, 0),
      ratio = Math.min(1, limit / natural);
    let at = cx - (natural * ratio) / 2;
    return pieces
      .map(({ part, token, width }) => {
        const w = width * ratio,
          x = at + w / 2;
        at += w;
        if (token)
          return `<g transform="translate(${x} ${y - 8}) scale(${ratio})">${symbols[part.slice(1, -1)]}</g>`;
        const trimmed = part.trim();
        if (!trimmed) return "";
        const pad = size * 0.39 * ratio;
        const left = part.startsWith(" ") ? pad : 0,
          right = part.endsWith(" ") ? pad : 0;
        return label(
          x + (left - right) / 2,
          y,
          trimmed,
          size,
          w - left - right,
          "#101010",
        );
      })
      .join("");
  }
  function render(j) {
    const c = cards[j],
      [l, r] = c.header,
      [x, y, w, h] = c.mask;
    const colour = [1, 3, 5, 8].includes(j) ? "#fff" : "#101010";
    const alt =
      "Barn " +
      j +
      " · " +
      c.name.join(" ") +
      ". " +
      c.lines.join(" ").replace(/\{(\w+)\}/g, (_, key) => words[key]);
    const gap = c.lines.length === 6 ? 30 : 34;
    const start = 247 - ((c.lines.length - 1) * gap) / 2;
    return `<span class="barnCard" role="img" aria-label="${esc(alt)}"><img alt="" src="${art["L" + j]}"><svg viewBox="0 0 660 466" aria-hidden="true" focusable="false" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="900">
      <path fill="${c.bg}" d="M${l} 9H${r}V${j === 4 ? "103H300V114" : 111}H${l}Z"/>
      ${label((l + r) / 2, 48, c.name[0], 39, c.widths[0], colour)}
      ${label((l + r) / 2, 101, c.name[1], j === 6 ? 39 : 48, c.widths[1], colour)}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>
      ${c.lines.map((s, i) => line(s, c.cx, start + gap * i, [0, 266, 267, 284, 303, 316, 302, 291, 297][j], j === 6 ? 19 : 21)).join("")}
    </svg></span>`;
  }
  return { render };
})();
