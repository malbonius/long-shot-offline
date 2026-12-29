"use strict";
function download() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([LongShot.storage.encode(s, hist)], {
      type: "application/json",
    }),
  );
  a.download = "LongShot-R" + s.round + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function loadGame() {
  let el = document.createElement("input");
  el.type = "file";
  el.accept = ".json";
  el.onchange = async () => {
    let prev = [s, hist, setup];

    try {
      const data = LongShot.storage.decode(await el.files[0].text());
      s = data.s;
      hist = data.h;
      setup = false;
      render();
      if (s.solo || solo) sync();
      if (s.phase === "score") scrollTo(0, 0);
      else Layout.follow("turn");
    } catch {
      [s, hist, setup] = prev;
      render();
      alert("Invalid or incompatible save. Your race has been preserved.");
    }
  };
  el.click();
}
