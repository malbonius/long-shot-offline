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
    }
  }
  let state = start();
  state.players[0].c = [1, 2, 3, 4, 8, 12];
  state = roll(state, 8);
  state = scope.tap(scope.draw(state), "cell0");
  assert.equal(state.q.length, 2);
  state = scope.tap(scope.draw(state), "bonus0");
  assert(!scope.draw(state).includes('data-key="bonus0"'));
  state = scope.tap(scope.draw(state), "bonus1");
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
    "Player sheets, seat inspection, double bonuses, marks and cancellation passed",
  );
};
