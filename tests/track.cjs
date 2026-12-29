module.exports = function ({ assert, LS, start, read, cache, vm, fs, base }) {
  const assets = [
    "track",
    ...["horse", "d8-", "d6-"].flatMap((prefix) =>
      Array.from(
        { length: prefix === "d6-" ? 3 : 8 },
        (_, j) => prefix + (j + 1),
      ),
    ),
  ];
  for (const key of assets)
    assert(fs.statSync(base + "/assets/" + key + ".webp").size > 500);
  let manifest;
  vm.runInNewContext(cache + ";collect(files)", {
    self: {
      registration: { scope: "https://localhost/LongShot/" },
      addEventListener() {},
    },
    collect: (a) => (manifest = a),
  });
  for (const key of assets)
    assert(manifest.includes("assets/" + key + ".webp"));
  for (const aid of ["assets/playerAid1.png", "assets/playerAid2.png"]) {
    assert(manifest.includes(aid));
    const png = fs.readFileSync(base + "/" + aid);
    assert.equal(png.readUInt32BE(16), 850);
    assert.equal(png.readUInt32BE(20), 1550);
  }
  const track = vm.runInNewContext(read("ui/track.js") + ";Track", {
    N: [1, 2, 3, 4, 5, 6, 7, 8],
    matchMedia: () => ({ matches: false }),
    document: { addEventListener() {} },
  });
  for (let space = 0; space <= 15; space++) {
    const s = start();
    s.pos.fill(space, 1);
    const layout = track.layout(s).slice(1);
    for (const h of layout) {
      assert(h.x > 0 && h.x < 800 && h.y > 0 && h.y < 482 && h.w > 0);
      for (const other of layout)
        if (h !== other)
          assert(Math.hypot(h.x - other.x, h.y - other.y) > h.w * 0.67);
    }
  }
  const s = start();
  s.pos[6] = 14;
  s.pos[2] = 15;
  s.pos[3] = 15;
  s.pos[4] = 15;
  s.marks[6] = [2, 3, 4, 6];
  const moves = [];
  const cmd = { type: "roll", horse: 6, distance: 3 };
  const after = LS.transition(s, cmd, (e) => moves.push(e));
  assert.equal(JSON.stringify(after), JSON.stringify(LS.transition(s, cmd)));
  assert.equal(moves.map((m) => m.horse).join(), "6,2,3,4,6");
  assert.equal(
    moves.map((m) => m.secondary).join(),
    "false,true,true,true,true",
  );
  const timeline = track.timeline(s, moves);
  assert.equal(timeline.at(-1).state.finish.join(), "6,2,3");
  assert.equal(timeline.at(-1).state.pos.join(), after.pos.join());
  assert.equal(timeline[0].path.length, 4);
  const final = track.layout(after);
  assert(final[6].y < final[2].y && final[2].y < final[3].y);
  const reverse = track.timeline(after, [{ horse: 4, from: 15, to: 12 }]);
  assert.equal(reverse[0].path.length, 4);
  console.log(
    "Board assets, shared spaces, secondary order, podium and reverse paths passed",
  );
};
