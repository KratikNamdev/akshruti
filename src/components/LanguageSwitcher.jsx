import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "../lib/site";

export default function LanguageSwitcher() {
  const { isHindi, reloadToLanguage } = useSite();
  const [visible, setVisible] = useState(false);
  const raf = useRef(null);

  const measure = useCallback(() => {
    const vh = window.innerHeight;
    const welcome = document.querySelector(".hello")?.getBoundingClientRect();
    const footer = document.querySelector(".site-footer")?.getBoundingClientRect();
    const pastHero = welcome ? welcome.top <= vh * 0.7 : window.scrollY > 12;
    const atFooter = footer ? footer.top < vh * 0.75 : false;
    setVisible(pastHero && !atFooter);
  }, []);

  useEffect(() => {
    const schedule = () => {
      if (raf.current !== null) return;
      raf.current = window.requestAnimationFrame(() => {
        raf.current = null;
        measure();
      });
    };
    const initial = window.setTimeout(schedule, 120);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.clearTimeout(initial);
      if (raf.current !== null) window.cancelAnimationFrame(raf.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [measure]);

  return (
    <div
      className={`language-switcher ${visible ? "is-visible" : ""}`}
      style={{
        transform: "translate3d(1rem, max(1rem, env(safe-area-inset-top)), 0)",
      }}
    >
      <button
        type="button"
        onClick={() => reloadToLanguage(isHindi ? "en" : "hi")}
        aria-label={isHindi ? "View in English" : "हिंदी में देखें"}
        className={`language-switcher__button ${isHindi ? "" : "language-switcher__button--hindi"}`}
      >
        {isHindi ? "English" : "हिंदी"}
      </button>
    </div>
  );
}
