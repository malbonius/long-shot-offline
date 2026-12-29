"use strict";
LongShot.eventChoice = function ({
  p,
  q,
  move,
  moveGroup,
  s,
  live,
  can,
  gain,
  money,
  add,
  each,
  a,
  k,
  x,
}) {
  let title;
  const legacy = a === "three" && k && s.q[0].length === 3;
  switch (a) {
    case "circle":
      title = "Jockey set #" + k;
      money(5);
      add("Circle for $7", () => p.circled.push(k));
      break;
    case "mixed":
      title = k
        ? "Choose +2 · #" + k + " selected for −2"
        : "Choose −2, then +2";
      each(
        (j) => live(j) && j != k,
        (j) =>
          add(
            "#" + j + (k ? " +2" : " −2"),
            () => {
              if (!k) q("mixed", j, 1);
              else if (x)
                moveGroup([
                  [k, -2],
                  [j, 2],
                ]);
              else move(j, 2);
            },
            { kind: "move", horse: j },
          ),
      );
      break;
    case "small":
      title = "Free $" + k + " bet";
      each(
        (j) => can(j) && j != x,
        (j) =>
          add(
            "#" + j,
            () => {
              gain(j, k);
              if (k == 2) q("small", 1, j);
            },
            { kind: "freeBet", horse: j },
          ),
      );
      break;
    case "three":
      title =
        "Advance three horses" +
        (k ? " · selected #" + k + (x ? ", #" + x : "") : "");
      each(
        (j) => live(j) && j != k && j != x,
        (j) =>
          add(
            "#" + j + " +1",
            () => {
              if (legacy) {
                move(j, 1);
                if (!x) q("three", j, k);
              } else if (!x) q("three", j, k, 1);
              else
                moveGroup([
                  [j, 1],
                  [k, 1],
                  [x, 1],
                ]);
            },
            { kind: "move", horse: j },
          ),
      );
      break;
  }
  return title;
};
