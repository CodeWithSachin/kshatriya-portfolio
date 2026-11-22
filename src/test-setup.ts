/**
 * jsdom gaps that the app's root services hit on construction.
 *
 * `ViewportService` and `ScrollService` both call `window.matchMedia` behind an
 * `isPlatformBrowser` guard — which is true under jsdom, where the API does not
 * exist. Stubbing it here rather than in each spec keeps every component test
 * that pulls in a root service working.
 */
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
}

// `PreloadService.load()` awaits `document.fonts.ready`, which jsdom does not
// provide — an unhandled rejection otherwise escapes any spec that renders the
// portfolio page.
if (typeof document !== 'undefined' && !document.fonts) {
  Object.defineProperty(document, 'fonts', {
    value: {
      ready: Promise.resolve(),
      load: () => Promise.resolve([]),
      // FontFaceSet is an EventTarget — components subscribe to `loadingdone`
      // and unsubscribe on destroy, so these cannot be omitted.
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    },
    configurable: true,
  });
}

// Scroll-spy and in-view directives observe elements after render; jsdom has no
// IntersectionObserver. Nothing ever intersects in a test, so a silent stub is
// the faithful behaviour.
if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
}

// The journey map watches its own size and measures its paths; jsdom has
// neither ResizeObserver nor SVG geometry. Sizes never change in a test and
// path length is irrelevant to what the specs assert, so both are inert.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
if (typeof SVGElement !== 'undefined') {
  const geometry = SVGElement.prototype as unknown as Partial<SVGGeometryElement>;
  geometry.getTotalLength ??= () => 0;
  geometry.getPointAtLength ??= () => ({ x: 0, y: 0 }) as DOMPoint;
}
