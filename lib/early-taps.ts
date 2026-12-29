/**
 * What the server sends can be read, and pressed, before the scripts of the page are there. On a
 * slow phone that takes seconds, and whoever pressed a button would think that it's broken. So the
 * page starts with this small script, which remembers the last thing that was pressed or chosen.
 */
export const REMEMBER_TAPS = `(function () {
  function keep(event) {
    var target = event.target.closest && event.target.closest(event.type === "click" ? "button" : "select");
    if (target) window.earlyTap = { target: target, type: event.type };
  }
  document.addEventListener("click", keep, true);
  document.addEventListener("change", keep, true);
  window.stopEarlyTaps = function () {
    document.removeEventListener("click", keep, true);
    document.removeEventListener("change", keep, true);
    return window.earlyTap;
  };
})();`;

interface EarlyTaps {
  stopEarlyTaps?: () => { target: HTMLElement; type: "click" | "change" } | undefined;
}

/** Do what was pressed too early, now that the page can. Once, and nothing when it is gone. */
export function doEarlyTap() {
  const page = window as unknown as EarlyTaps;
  const tap = page.stopEarlyTaps?.();
  delete page.stopEarlyTaps;
  if (!tap?.target.isConnected) return;
  if (tap.type === "click") tap.target.click();
  else tap.target.dispatchEvent(new Event("change", { bubbles: true }));
}
