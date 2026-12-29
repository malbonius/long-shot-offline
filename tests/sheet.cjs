// Exercise the same projection and command bindings as the browser.
module.exports = ({ assert, read, vm, cache, start, roll, LS, base, fs }) => {
  for (const file of ["ui/sheet.css", "assets/player-sheet.jpg"]) {
    assert(cache.includes('"' + file + '"'));
    assert(fs.statSync(base + "/" + file).size > 1000);
  }
  const scope = vm.createContext({ LS });
  vm.runInContext(
    ["data/game.js", "ui/helpers.js", "ui/market.js", "ui/sheet.js"]
      .map(read)
      .join("\n;") +
      `;let callbacks=[],s,p,n,view,ev,owner,setup=false;
  const art={A2:'cards/A2.webp'};
  const dealImage=()=>"", picture=()=>"";
  const modal={open:false,close(){this.open=false},showModal(){this.open=true}};
  function draw(state){
    s=state;
    callbacks=[];
    ({p,n,ev,owner}=LS.context(s));
    view=LS.view(s);
    return Sheet.panel();
  }
  function step(command){s=LS.transition(s,command);}
  function completed(state,from){
    draw(state);
    return Sheet.completed(state.players[LS.context(from).i],from.pending?.before||from);
  }
  function quickAction(label){
    Sheet.showActions();
    const text=modal.innerHTML.split(">"+label+"</button>")[0];
    if(text===modal.innerHTML) throw Error("Missing action "+label);
    const index=Number(text.match(/callbacks\\[(\\d+)\\]\\(\\)"$/)[1]);
    callbacks[index]();
    if(modal.open) throw Error("Action menu still open");
    return s;
  }
  function openOther(){callbacks[1]();return modal.innerHTML}
  function tap(html,id){
    const button=html.split('data-key="'+id+'"')[1];
    if(!button) throw Error("Missing target "+id);
    callbacks[Number(button.match(/callbacks\\[(\\d+)\\]/)[1])]();
    return s;
  }`,
    scope,
  );
  for (const count of [2, 3, 4]) {
    for (let horse = 1; horse <= 8; horse++) {
      const state = roll(start({ count }), horse);
      const html = scope.draw(state);
      for (const field of ["helmet", "jersey", "horse", "bet"])
        assert(html.includes('data-key="' + field + horse + '"'));
      assert(!scope.openOther().includes("data-key="));
      const next = scope.tap(html, "helmet" + horse);
      assert.equal(next.players[0].h[0], horse);
      assert.equal(LS.view(next).player, 1);
      assert.equal(state.players[0].h.length, 0);
      const review = scope.completed(next, state);
      assert(review.includes('data-change="helmet' + horse + '"'));
      assert(review.includes("Player sheet for Player 1"));
      assert(!review.includes("sheetTarget"));
    }
  }
  // The compact menu must commit the same commands as the scanned sheet.
  const rolled = roll(start(), 2);
  scope.draw(rolled);
  const wild = scope.quickAction("Wild #3");
  assert.equal(LS.context(wild).n, 3);
  assert.equal(wild.players[0].w, rolled.players[0].w - 1);
  scope.draw(wild);
  const helmet = scope.quickAction("Helmet #3");
  assert.equal(helmet.players[0].h[0], 3);
  scope.draw(rolled);
  const pending = scope.quickAction("Jersey #2");
  scope.draw(pending);
  assert.deepEqual(
    scope.quickAction("Cancel action"),
    LS.transition(pending, { type: "cancel" }),
  );
  let state = start();
  state.players[0].c = [1, 2, 3, 4, 8, 12];
  state = roll(state, 8);
  state = scope.tap(scope.draw(state), "cell0");
  assert.equal(state.q.length, 2);
  state = scope.tap(scope.draw(state), "bonus0");
  assert(!scope.draw(state).includes('data-key="bonus0"'));
  const firstBonus = state;
  state = scope.tap(scope.draw(state), "bonus1");
  const combined = scope.completed(state, firstBonus);
  for (const key of ["cell0", "bonus0", "bonus1", "cash"])
    assert(combined.includes('data-change="' + key + '"'));
  assert.equal(state.players[0].cash, 26);
  assert.equal(LS.view(state).player, 1);
  state = roll(start(), 2);
  state = scope.tap(scope.draw(state), "jersey2");
  assert.equal(
    (scope.draw(state).match(/aria-label="Mark #/g) || []).length,
    14,
  );
  assert(!scope.draw(state).includes('aria-label="Mark #5"'));
  state = LS.transition(state, { type: "cancel" });
  assert(scope.draw(state).includes('data-key="jersey2"'));
  console.log(
    "Player sheets, end-of-turn highlights, Actions menu, seat inspection, double bonuses, marks and cancellation passed",
  );
};
