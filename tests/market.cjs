module.exports = ({ assert, LS, start, roll, choose, vm, read, cache }) => {
  assert(cache.includes('"ui/market.css"'));
  const scope = vm.createContext({ LS });
  vm.runInContext(
    [
      "data/game.js",
      "ui/helpers.js",
      "ui/barn.js",
      "ui/market.js",
      "ui/board.js",
    ]
      .map(read)
      .join("\n;") +
      `;let callbacks=[],s,p,i,n,view,ev,owner,price,live,purchaseCost,toll,setup=false;
    const art={};
    for (const set of keys)for(const number of N)art[set+number]="cards/"+set+number+".webp";
    const Track={position:(r,j)=>r.pos[j]===16?"1st":"Space "+r.pos[j]};
    const root={querySelector:()=>null};
    const modal={open:false,close(){this.open=false},showModal(){this.open=true}};
    function step(c){s=LS.transition(s,c)}
    function draw(state){
      s=state;callbacks=[];view=LS.view(s);
      ({p,i,n,ev,owner,price,live,purchaseCost,toll}=LS.context(s));
      return Market.panel();
    }
    function openHorse(j,ro=false){inspect(j,ro);return modal.innerHTML}
    function click(html,cls){
      const button=html.match(/<button[^>]*>/g).find(h=>h.includes('class="'+cls));
      callbacks[Number(button.match(/callbacks\\[(\\d+)\\]/)[1])]();
      return s;
    }
  `,
    scope,
  );
  assert.equal(
    vm.runInContext(
      'setGroups.map(([title,codes])=>title+" "+codes.map(key=>sets[key]).join(", ")).join(" / ")',
      scope,
    ),
    "Base Apple, Fence, Ticket / Expansions Boot, Hot Dog, Jockey, Trophy, Barn",
  );
  function card(state, j, readOnly = false) {
    scope.draw(state);
    return scope.openHorse(j, readOnly);
  }
  const sets = "AFTHBDLR";
  for (const set of sets) {
    const state = start({ market: Array(8).fill(set), count: 4 });
    for (let j = 1; j <= 8; j++) {
      const html = card(state, j);
      assert(!html.includes("undefined"));
      assert(html.includes("cards/" + (set === "R" ? "L" : set) + j + ".webp"));
      const badge = set === "R" || set === "L";
      assert.equal(
        (html.match(/class="setBadge"/g) || []).length,
        badge ? 1 : 0,
      );
      if (badge) assert(html.includes('data-set="' + set + '"'));
      if (set === "H") assert(html.includes("Jockey · Horse " + j));
      if (set === "L") assert(html.includes("Ticket · Horse " + j));
      assert(!html.includes("horseActions"));
    }
  }
  const a = roll(start({ names: ["<First>", "Second"] }), 6);
  assert(scope.draw(a).includes("&lt;First>"));
  assert(!card(a, 6, true).includes("horseActions"));
  const bought = scope.click(card(a, 6), "confirmTrade");
  assert.equal(
    JSON.stringify(bought),
    JSON.stringify(choose(a, "Buy #6 · $6")),
  );
  assert(!card(bought, 6).includes("confirmTrade"));
  assert.equal(LS.transition(bought, { type: "cancel" }).own[6], -1);
  let u = start();
  u.m[2] = "T";
  u.players[0].cash = 3;
  assert(card(roll(u, 2), 2).includes("Need $1 more"));
  u.players[0].cash = 4;
  assert(card(roll(u, 2), 2).includes("Buy #2 · $4"));
  u.pos[2] = 16;
  u.finish = [2];
  assert(!card(roll(u, 2), 2).includes("confirmTrade"));
  const pending = choose(roll(start(), 2), "Jersey #2");
  assert(!card(pending, 1).includes("barTarget"));
  const bar = card(pending, 2);
  assert.equal((bar.match(/class="barTarget"/g) || []).length, 7);
  const marked = scope.click(bar, "barTarget");
  assert(marked.marks[2].includes(1));
  assert(card(marked, 2).includes("addedMark"));
  let e = start();
  e.m[4] = "H";
  e.own[4] = 0;
  e = choose(roll(e, 1), "Into Thin Air · erase on #1");
  const erased = scope.click(card(e, 1), "barTarget");
  assert.equal(erased.marks[1].length, 0);
  assert(card(erased, 1).includes("cleanSlot"));
  let b = start({ market: Array(8).fill("R") });
  b.own[5] = 1;
  b.players[0].cash = 16;
  let half = choose(roll(b, 2), "Buy #2 · $10");
  assert(card(half, 4).includes("$4 + $2"));
  assert(card(half, 4).includes("Cash after · $0"));
  let free = { ...roll(start(), 2), done: true, q: [["buy"]] };
  assert(card(free, 4).includes("Take #4"));
  let sale = start({ market: Array(8).fill("R") });
  sale.own[6] = 0;
  sale = scope.click(card(roll(sale, 1), 6), "confirmTrade");
  assert.equal(sale.own[6], -1);
  assert.equal(sale.players[0].cash, 18);
  console.log(
    "Market checks passed for 64 cards, trades, funding, marks and view-only access",
  );
};
