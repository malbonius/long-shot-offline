"use strict";

// The public command boundary. Validate against fresh state before changing it.
// Caller keeps its old snapshot for undo, including after a rejected command.
LongShot.view = function (state) {
  const ctx = LongShot.context(state);
  const [title, entries] =
    state.phase === "act" ? LongShot.options(ctx) : ["", []];
  return {
    player: ctx.i,
    title,
    choices: entries.map(([label, , target], index) => ({
      label,
      target,
      command: { type: "choose", index },
    })),
    wilds: LongShot.wildTargets(ctx),
    canCancel: !!state.pending,
    standings:
      state.phase === "score"
        ? state.players
            .map(ctx.score)
            .sort((a, b) => b.total - a.total || a.rank - b.rank)
        : [],
  };
};
LongShot.transition = function (previous, command, onMovement) {
  // Once third place is taken, only outstanding decisions may be resolved.
  // This guard also applies to direct or restored commands with a stale phase.
  if (previous.phase === "roll" && previous.finish.length >= 3)
    throw Error("No more race rolls after third place");
  const s = JSON.parse(JSON.stringify(previous));
  const ctx = LongShot.context(s, onMovement);
  const { type } = command;
  if (type === "roland" && s.solo && s.phase === "roland") {
    if (
      command.extra !== undefined &&
      (!LongShot.solo.needsRoll(s.die, s.v) || !N.includes(command.extra))
    )
      throw Error("Invalid extra horse die");
    LongShot.solo.resolve(ctx, command.extra ?? s.soloExtra);
    delete s.soloExtra;
  } else if (type === "roll" && s.phase === "roll") {
    const { horse, distance } = command;
    if (
      (horse !== undefined || distance !== undefined) &&
      (!N.includes(horse) || ![1, 2, 3].includes(distance))
    )
      throw Error("Invalid dice");
    if (s.nextHorse && horse !== undefined && horse !== s.nextHorse)
      throw Error("Numbers Game fixes the horse die at #1");
    ctx.roll(horse, distance);
    if (command.extra !== undefined) {
      if (!s.solo || !N.includes(command.extra))
        throw Error("Invalid extra horse die");
      if (LongShot.solo.needsRoll(s.die, s.v)) s.soloExtra = command.extra;
    }
  } else if (type === "practice" && s.phase === "roll" && s.round === 1) {
    const { own, pos } = command;
    if (
      ![own, pos].every(
        (v) => Array.isArray(v) && v.length === 9 && v.every(Number.isInteger),
      ) ||
      own[0] !== -1 ||
      pos[0] !== 0 ||
      own.some((x) => x < -1 || x >= s.players.length) ||
      pos.some((x) => x < 0 || x > 15)
    )
      throw Error("Invalid starting positions");
    s.own = [...own];
    s.pos = [...pos];
    s.practice = { own: [...own], pos: [...pos] };
    ctx.log("Practice setup applied");
  } else if (type === "cancel" && s.phase === "act" && s.pending) {
    // Pending snapshots omit the log to keep large races compact.
    const { before, logLength } = s.pending;
    return { ...before, log: s.log.slice(s.log.length - logLength) };
  } else if (s.phase === "act" && (type === "choose" || type === "wild")) {
    if (!s.q.length && !s.pending) {
      const before = JSON.parse(JSON.stringify({ ...s, log: [] }));
      s.pending = { before, logLength: s.log.length };
    }
    if (type === "wild") {
      if (!LongShot.wildTargets(ctx).includes(command.horse))
        throw Error("Wild unavailable");
      ctx.p.w--;
      s.num = command.horse;
      s.wild = true;
      ctx.log(ctx.p.name + " · wild #" + s.num);
    } else {
      const options = LongShot.options(ctx)[1];
      if (!Number.isInteger(command.index) || !options[command.index])
        throw Error("Choice unavailable");
      options[command.index][1]();
    }
    if (s.done && !s.q.length) {
      delete s.pending;
      ctx.end();
    }
  } else throw Error("Command unavailable in this phase");
  return s;
};
