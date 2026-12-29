"use strict";
LongShot.eventChoice = function ({
  p,
  q,
  move,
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
  switch (a) {
    case "circle":
      title = "Jockey set #" + k;
      money(5);
      add("Circle for $7", () => p.circled.push(k));
      break;
    case "mixed":
      title = "Choose two horses";
      each(
        (j) => live(j) && j != k,
        (j) =>
          add("#" + j + (k ? " +2" : " −2"), () => {
            move(j, k ? 2 : -2);
            if (!k) q("mixed", j);
          }),
      );
      break;
    case "small":
      title = "Free $" + k + " bet";
      each(
        (j) => can(j) && j != x,
        (j) =>
          add("#" + j, () => {
            gain(j, k);
            if (k == 2) q("small", 1, j);
          }),
      );
      break;
    case "three":
      title = "Advance three horses";
      each(
        (j) => live(j) && j != k && j != x,
        (j) =>
          add("#" + j + " +1", () => {
            move(j, 1);
            if (!x) q("three", j, k);
          }),
      );
      break;
  }
  return title;
};
