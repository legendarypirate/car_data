"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const HEADER_OFFSET = 96;
const NATIVE_SCROLL = 'textarea, select, input[type="range"], [data-lenis-prevent]';

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.18,
      // Lenis 1.x renamed `smoothTouch` to `syncTouch`; false keeps native touch scrolling.
      syncTouch: false,
      autoRaf: true,
      prevent: (node) => node.matches(NATIVE_SCROLL),
    });

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      const href = anchor?.getAttribute("href");
      if (!anchor || !href || !href.includes("#") || anchor.target === "_blank") return;

      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const target = id ? document.getElementById(id) : document.body;
      if (!target) return;

      event.preventDefault();
      // Links can ask for a larger offset (e.g. header + the car detail tab bar).
      const offset = Number(anchor.dataset.scrollOffset) || HEADER_OFFSET;
      lenis.scrollTo(target, { offset: -offset });
      if (url.hash !== window.location.hash) {
        window.history.pushState(window.history.state, "", url.hash || url.pathname);
      }
    }

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
