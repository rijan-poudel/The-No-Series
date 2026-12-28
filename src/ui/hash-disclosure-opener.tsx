"use client";

import { useEffect } from "react";

/**
 * Automatically opens a <details id="..."> matching the current URL hash
 * (e.g. /money/resolve#fd-premature) so deep links reveal their content.
 */
export function HashDisclosureOpener() {
  useEffect(() => {
    function openTarget() {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      const el = document.getElementById(decodeURIComponent(raw));
      if (!el) return;
      let node: HTMLElement | null = el;
      while (node) {
        if (node instanceof HTMLDetailsElement) {
          node.open = true;
        }
        node = node.parentElement;
      }
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);

  return null;
}
