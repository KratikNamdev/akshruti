import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSite } from "../lib/site";
import { prefersReducedMotion } from "../lib/hooks";

const PRELOAD = ["/assets/loading-logo.webp", "/assets/loading-floral.webp"];
const MIN_DISPLAY_MS = 3400;
const PETALS = [
  { x: "12%", y: "18%", delay: "0s", dur: "7.2s", size: "0.55rem" },
  { x: "78%", y: "22%", delay: "0.8s", dur: "8.1s", size: "0.42rem" },
  { x: "22%", y: "72%", delay: "1.4s", dur: "6.8s", size: "0.5rem" },
  { x: "86%", y: "68%", delay: "0.4s", dur: "7.6s", size: "0.38rem" },
  { x: "48%", y: "12%", delay: "1.9s", dur: "8.4s", size: "0.34rem" },
  { x: "62%", y: "80%", delay: "1.1s", dur: "7s", size: "0.46rem" },
];

const preloadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
    if (img.complete) resolve();
  });

export default function LoadingScreen({ onDone, onRemoved }) {
  const { content, isHindi } = useSite();
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  const [removed, setRemoved] = useState(false);
  const blessingsRef = useRef(null);
  const doneCalled = useRef(false);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setMounted(true);
      setReady(true);
    });
    const splash = document.getElementById("boot-splash");
    if (typeof window.__bootSplashRevealTimer === "number") {
      window.clearTimeout(window.__bootSplashRevealTimer);
      delete window.__bootSplashRevealTimer;
    }
    let removeTimer;
    if (splash) {
      splash.classList.add("boot-splash--exit");
      removeTimer = window.setTimeout(() => splash.remove(), 450);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(removeTimer);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let minElapsed = false;
    let assetsReady = false;
    const check = () => minElapsed && assetsReady && setFinished(true);
    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      check();
    }, MIN_DISPLAY_MS);
    Promise.all(PRELOAD.map(preloadImage)).then(() => {
      assetsReady = true;
      check();
    });
    return () => window.clearTimeout(minTimer);
  }, [ready]);

  useEffect(() => {
    if (!finished) return;
    const banner = document.querySelector(".hero-banner__media video");
    if (banner) {
      banner.pause();
      banner.muted = true;
      banner.defaultMuted = true;
    }
    const landed = window.setTimeout(() => window.dispatchEvent(new Event("wedding:blessings-landed")), 500);
    const done = window.setTimeout(() => {
      if (!doneCalled.current) {
        doneCalled.current = true;
        onDone();
      }
    }, 220);
    const remove = window.setTimeout(() => {
      setRemoved(true);
      onRemoved();
    }, 900);
    return () => {
      window.clearTimeout(landed);
      window.clearTimeout(done);
      window.clearTimeout(remove);
    };
  }, [finished, onDone, onRemoved]);

  useLayoutEffect(() => {
    if (!finished || !blessingsRef.current || reduced) return;
    const items = Array.from(blessingsRef.current.querySelectorAll("[data-blessing-index]"));
    const targets = Array.from(document.querySelectorAll(".hero-banner__blessings"));
    if (!items.length || !targets.length) return;
    const animations = [];
    items.forEach((item) => {
      const from = item.getBoundingClientRect();
      const to = targets[0].getBoundingClientRect();
      item.getAnimations().forEach((a) => a.cancel());
      item.style.opacity = "1";
      animations.push(
        item.animate(
          [
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            {
              opacity: 0.2,
              transform: `translate3d(${to.left - from.left}px, ${to.top - from.top}px, 0) scale(0.92)`,
            },
          ],
          { duration: 700, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
        ),
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, [finished, reduced]);

  if (removed) return null;

  const blessings = content.blessings ?? [];
  const invite = isHindi
    ? {
        eyebrow: "सप्रेम निमंत्रण",
        title: "हार्दिक स्वागत",
        line: "दो दिलों के मिलन और एक खूबसूरत नई शुरुआत के इस शुभ अवसर पर, अक्षत एवं श्रुति के विवाह समारोह में आपका सपरिवार हार्दिक स्वागत एवं अभिनंदन है।",
      }
    : {
        eyebrow: "With warm love",
        title: "Heartfelt welcome",
        line: "On this auspicious union of two hearts and a beautiful new beginning, Akshat and Shruti warmly welcome you and your family to their wedding celebration.",
      };

  return (
    <>
      <div
        className={`loading-screen ${reduced ? "is-reduced" : ""} ${mounted ? "is-mounted" : ""}`}
        style={{
          opacity: finished ? 0 : 1,
          transform: finished ? "scale(0.985)" : "scale(1)",
          filter: finished ? "blur(6px)" : "blur(0px)",
          transition: finished
            ? "opacity 280ms cubic-bezier(0.2, 0.82, 0.22, 1) 460ms, transform 920ms cubic-bezier(0.2, 0.82, 0.22, 1), filter 920ms ease-out"
            : "opacity 520ms cubic-bezier(0.2, 0.82, 0.22, 1), transform 520ms cubic-bezier(0.2, 0.82, 0.22, 1), filter 520ms ease-out",
        }}
      >
        <div className="loading-glow" aria-hidden="true" />
        <div className="loading-ring" aria-hidden="true" />

        {!reduced &&
          PETALS.map((petal, i) => (
            <span
              key={i}
              className={`loading-petal ${mounted ? "is-visible" : ""}`}
              style={{
                left: petal.x,
                top: petal.y,
                width: petal.size,
                height: petal.size,
                animationDelay: petal.delay,
                animationDuration: petal.dur,
              }}
              aria-hidden="true"
            />
          ))}

        <img
          className={`loading-corner loading-corner--bl ${mounted ? "is-visible" : ""}`}
          src="/assets/loading-floral.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <img
          className={`loading-corner loading-corner--tr ${mounted ? "is-visible" : ""}`}
          src="/assets/loading-floral.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
        />

        <div className="loading-mark-wrap" aria-hidden={!mounted}>
          <img className="loading-mark" src="/assets/loading-logo.webp" alt="Akshat and Shruti" draggable="false" />
        </div>

        <aside className={`loading-welcome ${mounted ? "is-visible" : ""}`} aria-hidden="true">
          <p className="loading-welcome__eyebrow">{invite.eyebrow}</p>
          <p className="loading-welcome__title">{invite.title}</p>
          <span className="loading-welcome__rule" />
          <p className="loading-welcome__line">{invite.line}</p>
        </aside>
      </div>

      <div ref={blessingsRef} className={`loading-blessings ${mounted ? "is-visible" : ""}`} aria-hidden="true">
        {blessings.map((line, i) => (
          <Fragment key={line}>
            {i > 0 && <span className="loading-blessings__separator">·</span>}
            <span className="loading-blessings__item" data-blessing-index={i}>
              {line}
            </span>
          </Fragment>
        ))}
      </div>
    </>
  );
}
