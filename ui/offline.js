"use strict";
(() => {
  if (location.protocol === "file:") return;
  const status = document.getElementById("offline");
  const sw = navigator.serviceWorker;
  if (!sw) {
    status.textContent = "Offline installation unavailable in this browser.";
    return;
  }
  let checkId = 0;
  function showStatus(text, retry) {
    status.textContent = text;
    if (retry) {
      const button = document.createElement("button");
      button.textContent = "Retry";
      button.onclick = retry;
      status.append(" ", button);
    }
  }
  function failed() {
    showStatus("Offline download incomplete. Reconnect and retry.", () =>
      start(true),
    );
  }
  function check(worker, repair = false) {
    const id = ++checkId;
    const channel = new MessageChannel();
    const timeout = setTimeout(() => finish(null), repair ? 60000 : 10000);
    function finish(result) {
      clearTimeout(timeout);
      channel.port1.close();
      if (id !== checkId) return;
      if (!result) return failed();
      if (result.version !== LongShot.version)
        return showStatus("Update ready · reload to apply");
      if (result.error || result.missing) {
        showStatus("Offline files incomplete. Reconnect and retry.", () => {
          showStatus("Restoring offline files…");
          check(sw.controller || worker, true);
        });
      } else showStatus("Ready offline");
    }
    channel.port1.onmessage = (event) => finish(event.data);
    try {
      worker.postMessage(
        { type: "offline-check", version: LongShot.version, repair },
        [channel.port2],
      );
    } catch {
      finish(null);
    }
  }
  const watching = new WeakSet();
  function watch(registration) {
    const worker =
      registration.installing || registration.waiting || registration.active;
    if (!worker) return failed();
    if (watching.has(worker)) return;
    watching.add(worker);
    function changed() {
      if (worker.state !== "activated" && worker.state !== "redundant") return;
      worker.removeEventListener("statechange", changed);
      watching.delete(worker);
      if (worker.state === "activated") check(worker);
      else if (worker.state === "redundant") {
        if (registration.active && registration.active !== worker) {
          ++checkId;
          showStatus("Update failed. Previous version retained.", () =>
            start(true),
          );
        } else failed();
      }
    }
    worker.addEventListener("statechange", changed);
    changed();
  }
  async function start(retry) {
    ++checkId;
    showStatus("Saving for offline use…");
    try {
      const registration = await sw.register("./sw.js", {
        updateViaCache: "none",
      });
      if (!registration.onupdatefound)
        registration.onupdatefound = () => watch(registration);
      if (retry && registration.active && !registration.installing)
        await registration.update();
      watch(registration);
    } catch {
      if (sw.controller) check(sw.controller);
      else failed();
    }
  }
  sw.addEventListener("controllerchange", () => {
    if (sw.controller) check(sw.controller);
  });
  start(false);
})();
