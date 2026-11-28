import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { prefersReducedMotion } from "../lib/hooks";

const GAP = 16;
const FOOTER = 88;

const panelRect = () => ({
  top: GAP,
  left: GAP,
  width: window.innerWidth - GAP * 2,
  height: window.innerHeight - GAP * 2 - FOOTER,
});

export default function OutfitPopup({ open, origin, title, images, background, isHindi, onClose }) {
  const [phase, setPhase] = useState("closed");
  const [rect, setRect] = useState(null);
  const [panel, setPanel] = useState(panelRect);
  const [loaded, setLoaded] = useState(0);
  const [gridVisible, setGridVisible] = useState(false);

  useEffect(() => {
    if (!open || !origin) return;
    setRect(origin);
    setPanel(panelRect());
    setLoaded(0);
    setGridVisible(false);
    setPhase(prefersReducedMotion() ? "open" : "positioned");
  }, [open, origin]);

  useEffect(() => {
    if (phase !== "positioned") return;
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setPhase("expanding"));
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "expanding") {
      const id = window.setTimeout(() => setPhase("open"), 500);
      return () => window.clearTimeout(id);
    }
    if (phase === "preclosing") {
      const id = window.setTimeout(() => setPhase("closing"), 180);
      return () => window.clearTimeout(id);
    }
    if (phase === "closing") {
      const id = window.setTimeout(() => {
        setPhase("closed");
        onClose();
      }, 540);
      return () => window.clearTimeout(id);
    }
  }, [phase, onClose]);

  const ready = images.length === 0 || loaded >= Math.min(images.length, 2);

  useEffect(() => {
    if (phase !== "open" || !ready) return;
    const id = window.setTimeout(() => setGridVisible(true), 120);
    return () => window.clearTimeout(id);
  }, [phase, ready]);

  const close = useCallback(() => {
    if (prefersReducedMotion()) {
      setPhase("closed");
      onClose();
      return;
    }
    setPhase((current) => (current === "open" || current === "expanding" ? "preclosing" : current));
  }, [onClose]);

  const visible = phase !== "closed";

  useEffect(() => {
    if (!visible) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const previousColor = meta?.getAttribute("content") ?? "";
    const previousOverflow = document.body.style.overflow;
    meta?.setAttribute("content", "#000000");
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && close();
    const onResize = () => setPanel(panelRect());
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      meta?.setAttribute("content", previousColor);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [visible, close]);

  if (!visible || !rect) return null;

  const collapsed = phase === "positioned" || phase === "closing";
  const animating = phase !== "positioned";
  const contentShown = phase === "open";
  const dx = rect.left + rect.width / 2 - (panel.left + panel.width / 2);
  const dy = rect.top + rect.height / 2 - (panel.top + panel.height / 2);
  const sx = Math.max(0.01, rect.width / panel.width);
  const sy = Math.max(0.01, rect.height / panel.height);
  const label = isHindi ? "इंस्पिरेशन" : "Inspiration";

  return createPortal(
    <div className={`outfit-popup outfit-popup--${phase}`} role="dialog" aria-modal="true" aria-label={`${title} — ${label}`}>
      <div
        className="outfit-popup__backdrop"
        style={{ opacity: collapsed ? 0 : 1, transition: animating ? undefined : "none" }}
        onClick={close}
      />
      <div
        className="outfit-popup__panel"
        style={{
          top: panel.top,
          left: panel.left,
          width: panel.width,
          height: panel.height,
          backgroundColor: background,
          borderRadius: collapsed ? 2 : 12,
          transform: collapsed ? `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` : "translate3d(0, 0, 0) scale(1, 1)",
          boxShadow: collapsed
            ? "0 10px 24px -16px rgba(15, 18, 28, 0.18)"
            : "0 32px 90px -30px rgba(15, 18, 28, 0.45), 0 10px 30px -18px rgba(15, 18, 28, 0.22)",
          transition: animating ? undefined : "none",
        }}
      >
        <div
          className="outfit-popup__content"
          style={{
            opacity: contentShown ? 1 : 0,
            transform: contentShown ? "translateY(0) scale(1)" : "translateY(14px) scale(0.985)",
            transition: phase === "preclosing" ? "opacity 140ms ease-out, transform 160ms ease-out" : animating ? undefined : "none",
          }}
        >
          <div className={`outfit-popup__loader ${gridVisible ? "outfit-popup__loader--hidden" : ""}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className={`outfit-popup__scroll ${gridVisible ? "outfit-popup__scroll--visible" : ""}`}>
            <div className="outfit-popup__masonry">
              {images.map((src, index) => (
                <figure key={src} className="outfit-popup__tile" style={{ "--tile-delay": `${index * 70}ms` }}>
                  <img
                    src={src}
                    alt={`${title} ${label} ${index + 1}`}
                    loading="eager"
                    decoding="async"
                    onLoad={() => setLoaded((n) => n + 1)}
                    onError={() => setLoaded((n) => n + 1)}
                  />
                </figure>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div
        className="outfit-popup__footer"
        style={{
          left: panel.left,
          width: panel.width,
          top: panel.top + panel.height + 4,
          height: FOOTER - 4,
          opacity: contentShown ? 1 : 0,
          transform: contentShown ? "translateY(0)" : "translateY(10px)",
          pointerEvents: contentShown ? "auto" : "none",
          transition: phase === "preclosing" ? "opacity 140ms ease-out, transform 160ms ease-out" : animating ? undefined : "none",
        }}
      >
        <span className="outfit-popup__caption">
          {title} — {label}
        </span>
        <button type="button" className="outfit-popup__close" onClick={close}>
          {isHindi ? "बंद करें" : "Close"}
        </button>
      </div>
    </div>,
    document.body,
  );
}
