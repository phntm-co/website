"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getEggs, type Eggs } from "./engine";

const EMPTY = { found: {}, rgbOn: false, viewOn: false };

/** Subscribe a component to easter-egg state (found set, Color Mode on, PHNTM View on). */
export function useEggs(): [Eggs | null, ReturnType<Eggs["state"]>] {
  const state = useSyncExternalStore(
    (fn) => getEggs()?.subscribe(fn) ?? (() => {}),
    () => getEggs()?.state() ?? EMPTY,
    () => EMPTY
  );
  return [typeof window === "undefined" ? null : getEggs(), state];
}

/**
 * Mounted once in the root layout.
 * - Installs the egg engine on the client.
 * - Header logo: double-click (or double-tap / Enter twice within 450ms) toggles PHNTM View.
 *   A single click still navigates home, after a short wait to rule out a double-click.
 * - On client-side navigation, closes any open egg layer and the x-ray, and re-wraps
 *   new text if Color Mode is on.
 */
export function EasterEggs() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const E = getEggs();
    if (!E) return;
    let timer = 0;
    let last = 0;
    let passing = false;

    const onClick = (e: MouseEvent) => {
      if (passing) return;
      const a = (e.target as HTMLElement | null)?.closest?.(
        ".site-head .brand"
      ) as HTMLAnchorElement | null;
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (timer && now - last < 450) {
        window.clearTimeout(timer);
        timer = 0;
        E.view();
        return;
      }
      last = now;
      timer = window.setTimeout(
        () => {
          timer = 0;
          passing = true;
          a.click();
          passing = false;
        },
        e.detail === 0 ? 450 : 320
      );
    };
    // Window capture runs before PageTransition's document-capture listener.
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Wait a frame so the new page's DOM is in place.
    const id = requestAnimationFrame(() => getEggs()?.routeChange());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
