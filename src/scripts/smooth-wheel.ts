export {};

const wheelMotion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
const glideDuration = 280;

let frame = 0;
let start = 0;
let startPosition = 0;
let destination = 0;

function stopGlide() {
  cancelAnimationFrame(frame);
  frame = 0;
}

function advanceGlide(time: number) {
  const progress = Math.max(0, Math.min(1, (time - start) / glideDuration));
  const easeOut = 1 - (1 - progress) ** 3;
  window.scrollTo({ top: startPosition + (destination - startPosition) * easeOut, behavior: 'instant' });
  frame = progress < 1 ? requestAnimationFrame(advanceGlide) : 0;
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
  if (!wheelMotion.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey ||
      event.shiftKey || event.altKey || event.metaKey || event.deltaX !== 0 || !distance || needsNativeScrolling(event)) {
    stopGlide();
    return;
  }

  const position = window.scrollY;
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  const sameDirection = frame !== 0 && Math.sign(destination - position) === Math.sign(distance);
  const next = Math.max(0, Math.min(maximum, (sameDirection ? destination : position) + distance));

  if (!frame && next === position) return;
  event.preventDefault();

  if (frame && next === destination) return;
  startPosition = position;
  destination = next;
  start = performance.now();
  if (!frame) frame = requestAnimationFrame(advanceGlide);
}, { passive: false });

wheelMotion.addEventListener('change', stopGlide);
document.addEventListener('visibilitychange', stopGlide);
for (const event of ['pointerdown', 'keydown', 'hashchange', 'popstate', 'resize', 'pagehide']) {
  window.addEventListener(event, stopGlide, { passive: true });
}
