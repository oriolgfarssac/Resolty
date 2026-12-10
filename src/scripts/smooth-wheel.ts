export {};

const wheelMotion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
const glideResponseTime = 175;

let frame = 0;
let lastFrameTime = 0;
let scrollPosition = 0;
let destination = 0;

function stopGlide() {
  cancelAnimationFrame(frame);
  frame = 0;
}

function advanceGlide(time: number) {
  const elapsed = Math.max(0, time - lastFrameTime);
  lastFrameTime = time;
  // Ease toward the accumulated destination without restarting the motion on each wheel event.
  scrollPosition += (destination - scrollPosition) * -Math.expm1(-elapsed / glideResponseTime);
  const settled = Math.abs(destination - scrollPosition) < .5;
  window.scrollTo({ top: settled ? destination : scrollPosition, behavior: 'instant' });
  frame = settled ? 0 : requestAnimationFrame(advanceGlide);
}

function wheelDistance(event: WheelEvent) {
  const mode = event.deltaMode;
  const delta = event.deltaY;

  if (mode === WheelEvent.DOM_DELTA_LINE) return delta * 16;
  if (mode === WheelEvent.DOM_DELTA_PAGE) return delta * window.innerHeight;

  // Pixel-mode wheels often report steps of 100 or 120. Preserve native scrolling for fine deltas.
  const magnitude = Math.abs(delta);
  return magnitude >= 80 && (magnitude % 100 === 0 || magnitude % 40 === 0) ? delta : 0;
}

function needsNativeScrolling(event: WheelEvent) {
  return event.composedPath().some((element) => {
    if (!(element instanceof HTMLElement) || element === document.body || element === document.documentElement) return false;
    if (element.matches('input, textarea, select') || element.isContentEditable) return true;
    return element.scrollHeight > element.clientHeight &&
      /^(auto|scroll|overlay)$/.test(getComputedStyle(element).overflowY);
  });
}

window.addEventListener('wheel', (event) => {
  const distance = wheelDistance(event);
  if (event.deltaY === 0 && event.deltaX === 0) return;

  if (!wheelMotion.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey ||
      event.shiftKey || event.altKey || event.metaKey || event.deltaX !== 0 || !distance || needsNativeScrolling(event)) {
    stopGlide();
    return;
  }

  const position = frame ? scrollPosition : window.scrollY;
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  const sameDirection = frame !== 0 && Math.sign(destination - position) === Math.sign(distance);
  const next = Math.max(0, Math.min(maximum, (sameDirection ? destination : position) + distance));

  if (!frame && next === position) return;
  event.preventDefault();

  destination = next;
  if (!frame) {
    scrollPosition = position;
    lastFrameTime = performance.now();
    frame = requestAnimationFrame(advanceGlide);
  }
}, { passive: false });

wheelMotion.addEventListener('change', stopGlide);
document.addEventListener('visibilitychange', stopGlide);
for (const event of ['pointerdown', 'keydown', 'hashchange', 'popstate', 'resize', 'pagehide']) {
  window.addEventListener(event, stopGlide, { passive: true });
}
