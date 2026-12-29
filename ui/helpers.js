"use strict";
const map = (a, f) => a.map(f).join(""),
  tag = (n) =>
    '<b class=tag style="background:#' +
    col[n] +
    ";color:" +
    ([1, 3, 5, 8].includes(n) ? "white" : "#152b24") +
    '">' +
    n +
    "</b>",
  opts = (a, v, f = (x) => x) =>
    map(
      a,
      (x) =>
        '<option value="' +
        x +
        '" ' +
        (v == x ? "selected" : "") +
        ">" +
        f(x) +
        "</option>",
    ),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
function btn(t, f, c = "", off = false) {
  return (
    '<button class="' +
    c +
    '" ' +
    (off ? "disabled" : "") +
    ' onclick="callbacks[' +
    (callbacks.push(f) - 1) +
    ']()">' +
    t +
    "</button>"
  );
}
function show(html) {
  modal.className = "";
  modal.innerHTML =
    '<form method=dialog><button style="float:right;margin-bottom:8px">Close</button></form>' +
    html;
  modal.showModal();
}
