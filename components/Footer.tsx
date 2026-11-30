"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EGG_KEYS } from "@/components/eggs/engine";
import { useEggs } from "@/components/eggs/EasterEggs";

const ICON_NAMES = [
  "Ghost Collective",
  "Skyward Action",
  "Wireframe Globe",
  "Metamorphosis",
  "Light Burst",
  "Modular P",
];

const FxView = () => (
  <span className="fx fx-view">
    <i />
  </span>
);
const FxRgb = () => (
  <span className="fx fx-rgb">
    <i />
    <i />
    <i />
    <i />
    <i />
    <i />
  </span>
);
const FxFreq = () => (
  <span className="fx fx-freq">
    <i />
    <i />
    <i />
    <i />
    <i />
  </span>
);
const Check = () => <span className="fo-check" aria-hidden="true" />;

function Portal({ className = "" }: { className?: string }) {
  return (
    <span className={`fo-portal ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="eg-portal__i" src="/brand/portal-t.svg" alt="" loading="lazy" decoding="async" />
    </span>
  );
}

// `variant` is accepted for backwards compatibility; the footer is always dark.
// `hideCta` drops the headline + email (the Contact page already leads with them).
export function Footer({ hideCta = false }: { variant?: "default" | "dark"; hideCta?: boolean } = {}) {
  const [E, state] = useEggs();
  const [deck, setDeck] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const found = state.found as Record<string, 1>;
  const nFound = EGG_KEYS.filter((k) => found[k]).length;
  const f = (k: string) => (found[k] ? " found" : "");

  // Draw icon thumbnails from the sprite, and warm the portal art once the footer is near.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !E) return;
    root.querySelectorAll<HTMLCanvasElement>(".eg-ico__c").forEach((c) => E.drawIco(c));
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) {
          E.preload();
          io.disconnect();
        }
      },
      { rootMargin: "600px" }
    );
    io.observe(root);
    return () => io.disconnect();
  }, [E]);

  const icoButtons = () =>
    ICON_NAMES.map((n, i) => (
      <button
        key={n}
        type="button"
        className="eg-ico fo4-hint"
        data-hint={n}
        aria-label={`Explore ${n}`}
        onClick={(e) => E?.icons(i, e.currentTarget)}
      >
        <canvas className="eg-ico__c" width={108} height={108} data-i={i} />
      </button>
    ));

  const tile = (
    n: string,
    name: string,
    hint: string,
    vis: ReactNode,
    props: React.ButtonHTMLAttributes<HTMLButtonElement> & { egg: string }
  ) => {
    const { egg, className = "", ...rest } = props;
    return (
      <button type="button" className={`fo2__t ${className}${f(egg)}`} {...rest}>
        <span className="fo2__top mono">
          <span>{n}</span>
          <Check />
        </span>
        <span className="fo2__vis">{vis}</span>
        <span>
          <span className="fo2__name">{name}</span>
          <span className="fo2__hint">{hint}</span>
        </span>
      </button>
    );
  };

  return (
    <footer ref={rootRef} className={`eg-foot fo${deck ? " is-deck" : ""}`}>
      <div className="wrap">
        {!hideCta && (
          <>
            <h2 className="eg-foot__cta" data-rgb>
              Tell us what you&apos;re working on.
            </h2>
            <a className="mono eg-foot__mail" href="mailto:hello@phntm.com">
              hello@phntm.com
            </a>
          </>
        )}

        <button
          className="fo2-tog mono"
          type="button"
          aria-expanded={deck}
          aria-controls="fo2-deck"
          onClick={() => setDeck((d) => !d)}
        >
          <span className="fo2-tog__l">
            <span>Five easter eggs are hidden across this site.</span>{" "}
            <span>Find them all.</span>
          </span>
          <span className="fo2-tog__r">
            <span className="fo-found">
              Found <b>{nFound}</b> of 5
            </span>
            <span className="fo2-tog__x" aria-hidden="true" />
          </span>
        </button>

        <div className="fo2-hid" inert={deck}>
          <div className="fo2-hid__in">
            <div className="fo2-strip">
              <div className="fo2-strip__ico">{icoButtons()}</div>
              <button
                type="button"
                className={`fo-portal fo4-hint${f("mirror")}`}
                data-hint="Step through"
                aria-label="Open Magic Mirror"
                onClick={(e) => E?.mirror(e.currentTarget)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="eg-portal__i" src="/brand/portal-t.svg" alt="" loading="lazy" decoding="async" />
              </button>
            </div>
          </div>
        </div>

        <div className="fo2-deck" id="fo2-deck" inert={!deck}>
          <div className="fo2-deck__in">
            <div className="fo2">
              {tile("01", "PHNTM View", "See how it's built.", <FxView />, {
                egg: "view",
                onClick: () => E?.view(),
              })}
              {tile("02", "Color Mode", "Paint with light.", <FxRgb />, {
                egg: "rgb",
                className: state.rgbOn ? "on" : "",
                "aria-pressed": state.rgbOn,
                onClick: (e) => E?.rgb(undefined, e.currentTarget),
              })}
              <div className={`fo2__t fo2__t--wide${f("icons")}`}>
                <span className="fo2__top mono">
                  <span>03</span>
                  <Check />
                </span>
                <span className="fo2__vis">
                  <span className="fo2__icons">{icoButtons()}</span>
                </span>
                <span>
                  <span className="fo2__name">Icon Explorer</span>
                  <span className="fo2__hint">Pick a mark.</span>
                </span>
              </div>
              {tile("04", "Magic Mirror", "Step through.", <Portal className="fx-portal" />, {
                egg: "mirror",
                onClick: (e) => E?.mirror(e.currentTarget),
              })}
              {tile("05", "Frequencies", "Watch sound.", <FxFreq />, {
                egg: "freq",
                onClick: (e) => E?.freq(e.currentTarget),
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="fo4-wm fo4-hint"
          data-hint="Look behind it"
          onClick={() => E?.view()}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-primary-white.svg" alt="PHNTM. Click for PHNTM View." />
        </button>

        <div className="fo-meta mono fo4">
          <span>© 2026 PHNTM</span>
          <a href="https://www.instagram.com/phntm/" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href="https://www.linkedin.com/company/phntmla" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <button
            type="button"
            className="fo4-hint"
            data-hint="Watch sound"
            onClick={(e) => E?.freq(e.currentTarget)}
          >
            <FxFreq />
            Frequencies
          </button>
          <button
            type="button"
            className={`fo4-hint fo2-tag${state.rgbOn ? " on" : ""}`}
            data-hint="Paint with light"
            aria-pressed={state.rgbOn}
            onClick={(e) => E?.rgb(undefined, e.currentTarget)}
          >
            <span className="fo-tag">Imagined. Realized.</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
