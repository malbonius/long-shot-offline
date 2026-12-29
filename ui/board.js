"use strict";

// Traced from the supplied booklet. The two sets share the L scans, so
// select the badge from the set in play, never from the image filename.
const setSymbols = {
  // Buy action, printed page 10. The negative spaces are transparent.
  R: `<g transform="translate(619 83) scale(.093)" fill-rule="evenodd">
    <path d="M0 151L10 138L29 155L111 0L250 14L320 163L338 139L351 162L318 187L225 26L129 36L31 181Z"/>
    <path d="M47 184L130 49L218 39L307 187L284 293L265 294L276 171H87L112 302L82 303Z M130 93L231 90L227 150L138 146Z"/>
    <path d="M143 105L220 102L217 139L146 136Z M112 188L248 183L186 244Z M105 196L177 251L126 296Z M196 250L259 188L247 288Z M139 300L186 258L239 295Z"/>
    </g>`,
  // Third set symbol in Components, printed page 2.
  L: `<g transform="translate(621 81) scale(.210)">
    <path d="M22 30L41 0Q52 10 62 56Q45 41 22 30Z M56 6Q73 0 89 12Q75 29 71 55Z M77 56Q80 37 93 23L104 39Z"/>
    <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M97 14L104 6M105 20L114 15M110 27L119 26"/>
    <path fill-rule="evenodd" d="M0 95L23 92L34 145L12 152Z M17 136a5 5 0 1 0 10 0a5 5 0 1 0-10 0"/>
    <g fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M23 100L36 95L30 59Q28 48 43 51Q60 54 68 64Q90 57 107 65Q128 75 124 105Q121 131 93 137Q65 144 43 130L31 133"/>
      <path d="M68 64L69 89L122 77M69 108L124 96M70 126L117 115M49 81Q59 107 42 110"/>
    </g>
    <path d="M45 109Q57 112 57 93L70 85L76 138L66 138L65 118L58 128L51 122L62 99L50 116Z"/>
    </g>`,
};
function picture(j) {
  const set = setup ? market[j - 1] : s.m[j];
  const base =
    set === "R"
      ? BarnCard.render(j)
      : '<img alt="' +
        sets[set] +
        " · Horse " +
        j +
        '" src="' +
        art[set + j] +
        '">';
  if (!setSymbols[set]) return base;
  const ink = [1, 3, 5, 8].includes(j) ? "#fff" : "#171713";
  return `<span class="badgedCard">${base}<svg class="setBadge" data-set="${set}" aria-hidden="true" focusable="false" viewBox="0 0 660 466" color="${ink}" fill="currentColor">${setSymbols[set]}</svg></span>`;
}
function inspect(j, readOnly = false) {
  Market.inspect(j, readOnly);
}
// Set selection only. The live race market is rendered by Market.panel().
const setGroups = [
  ["Base", ["A", "F", "L"]],
  ["Expansions", ["B", "D", "H", "T", "R"]],
];
function cards() {
  return (
    '<div class="cards">' +
    map(
      N,
      (j) =>
        "<div>" +
        btn(picture(j), () => inspect(j)) +
        '<select aria-label="Set ' +
        j +
        '" onchange="market[' +
        (j - 1) +
        ']=this.value;render()">' +
        map(
          setGroups,
          ([title, codes]) =>
            '<optgroup label="' +
            title +
            '">' +
            opts(codes, market[j - 1], (z) => sets[z]) +
            "</optgroup>",
        ) +
        "</select></div>",
    ) +
    "</div>"
  );
}
function race() {
  return Track.panel(s);
}
