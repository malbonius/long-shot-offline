"use strict";
LongShot.abilities.A1 = function ({ cells }) {
  cells(() => true);
};
LongShot.abilities.A2 = function ({ money }) {
  money(2);
};
LongShot.abilities.A5 = function ({ live, each, push }) {
  each(live, (j) => push(j, -1));
};
LongShot.abilities.A6 = function ({ cells, hats, shirts }) {
  N.forEach(hats);
  N.forEach(shirts);
  cells(() => true);
};
LongShot.abilities.A8 = function ({ push, k }) {
  push(k, 1);
};
LongShot.scoring.A = function ({ y, award }) {
  award("A7", N.filter((j) => y.b[j]).length * 2);
};

LongShot.alternatives.A3 = function ({ n, cells }) {
  cells((j) => Math.abs(j - n) == 1);
};
