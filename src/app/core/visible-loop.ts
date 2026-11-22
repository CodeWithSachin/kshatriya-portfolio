/**
 * Runs `frame` on every animation frame, but only while `element` is on screen
 * and the tab is visible. Canvas and WebGL loops otherwise keep drawing for the
 * whole life of the page, long after the visitor has scrolled past them.
 *
 * Returns a function that stops the loop for good.
 */
export function runWhileVisible(element: Element, frame: () => void): () => void {
  let raf = 0;
  let onScreen = false;

  const tick = () => {
    frame();
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    const shouldRun = onScreen && !document.hidden;
    if (shouldRun && !raf) {
      raf = requestAnimationFrame(tick);
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  observer.observe(element);
  document.addEventListener('visibilitychange', sync);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}
