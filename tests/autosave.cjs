module.exports = function ({ assert, start, storage }) {
  const race = start({ count: 4 });
  const history = Array.from({ length: 100 }, (_, i) =>
    JSON.stringify(start({ seed: i + 1 })),
  );
  const exported = storage.encode(race, history);
  let raw = "",
    limit = 80;
  const store = {
    setItem(key, value) {
      assert.equal(key, "LSoffline");
      if (JSON.parse(value).h.length > limit)
        throw Object.assign(Error("Full"), { name: "QuotaExceededError" });
      raw = value;
    },
  };
  assert.equal(storage.autosave(store, race, history), false);
  assert.equal(raw, exported);
  for (limit of [20, 1, 0]) {
    assert.equal(storage.autosave(store, race, history), true);
    const loaded = storage.decode(raw);
    assert.deepEqual(loaded.s, race);
    assert.equal(loaded.h.length, limit);
    assert.deepEqual(
      Array.from(loaded.h),
      history.slice(history.length - limit),
    );
    assert.equal(storage.encode(race, history), exported);
  }
  const last = raw;
  limit = -1;
  assert.throws(() => storage.autosave(store, race, history), /Full/);
  assert.equal(raw, last);
  let attempts = 0;
  assert.throws(
    () =>
      storage.autosave(
        {
          setItem() {
            attempts++;
            throw Error("Denied");
          },
        },
        race,
        history,
      ),
    /Denied/,
  );
  assert.equal(attempts, 1);
  console.log(
    "Autosave limits, export preservation and storage failures passed",
  );
};
