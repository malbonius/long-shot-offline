const fs = require("node:fs"),
  vm = require("node:vm");
const assert = require("node:assert/strict");
const art = {};
for (let set of "AFTHBDL")
  for (let j = 1; j <= 8; j++) {
    const id = set + j;
    assert.ok(fs.statSync(__dirname + "/cards/" + id + ".webp").size > 1000);
    art[id] = id;
  }
let state = 12345;
const maths = Object.create(Math);
maths.random = () =>
  (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
const env = vm.createContext({
  Math: maths,
  art,
  assert,
  console,
  root: {},
  nav: {},
  scrollTo() {},
  localStorage: {},
});
vm.runInContext(fs.readFileSync(__dirname + "/game.js", "utf8"), env);
vm.runInContext(
  `
begin()
s.pos[1]=14;move(1,3);assert.equal(s.pos[1],15)
s.pos[2]=s.pos[3]=s.pos[4]=15;s.marks[1]=[2,3,4];roll(1,2)
assert.equal(s.finish.join(','),'1,2,3')
assert.equal(s.pos[4],15)
assert.equal(s.phase,'act')
end();assert.equal(s.phase,'act');end();assert.equal(s.phase,'score')
begin();s.pos[1]=12;assert(!can(1));p.h.push(1);assert(can(1))
s.pos[1]=16;assert(!can(1));s.finish=[1];roll(1,3);assert.equal(s.pos[6],1)
begin();p.c=[1,2,3,4,8,12];cell(0);assert.equal(s.q.length,2)
begin();s.own[2]=0;roll(2,1);choices()[1][0][1]();assert.equal(p.cash,14)
begin();s.pos[1]=s.pos[2]=s.pos[3]=16;s.finish=[1,2,3];s.own[1]=0;p.b=[0,3,0,2,0,0,0,0,0];p.h=[1];p.j=[1];assert.equal(score(p).total,35+15+8+5+12)
active=[6,7];begin();s.pos[1]=2;move(1,5);assert.equal(s.pos[1],5)
active=[2,4];begin();roll(1,1);assert.equal(p.cash,13)
console.log('Simulated races completed')
console.log((()=>{let trials=0;for(let key of [...keys,'mixed'])for(let c=2;c<=4;c++)for(let r=0;r<15;r++){count=c;active=r%2?[r%8,(r+3)%8]:[];market=N.map(()=>key=='mixed'?pick(keys):key);seed=1+Math.floor(Math.random()*1e7);begin();let z=0;while(s.phase!='score'&&z++<1000){context();if(s.phase=='roll')roll();else{let [t,o]=choices();if(!o.length)throw Error(t);pick(o)[1]();if(s.done&&!s.q.length)end()}if(s.players.some(y=>y.cash<0||!isFinite(y.cash)))throw Error('cash')}if(z>=1000||!s.players.map(score).every(z=>isFinite(z.total)))throw Error('loop');trials++}return trials})())`,
  env,
);
