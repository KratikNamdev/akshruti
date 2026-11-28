import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "../lib/site";
import { prefersReducedMotion, scrollToSection } from "../lib/hooks";
import { useCountdown } from "../lib/countdown";

export default function Hero({ loading = false }) {
  const { isHindi, t, content } = useSite();
  const { couple, wedding, blessings } = content;
  const banner = wedding.banner ?? {};
  const videoSrc = banner.video || "";
  const poster = banner.image || "/assets/welcome-couple.webp";
  const countdown = useCountdown(wedding.start);

  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const inViewRef = useRef(true);
  const loadingRef = useRef(loading);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const reduced = prefersReducedMotion();

  loadingRef.current = loading;

  const stopBanner = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.muted = true;
  }, []);

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video || reduced || !inViewRef.current || loadingRef.current) return;
    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute("muted", "");
    try {
      await video.play();
    } catch {
      /* muted autoplay may still be blocked; poster stays */
    }
  }, [reduced]);

  useEffect(() => {
    if (loading) {
      setVisible(false);
      stopBanner();
      return;
    }
    const id = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(id);
  }, [loading, stopBanner]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !videoSrc) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const showing = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        inViewRef.current = showing;
        if (!showing) {
          stopBanner();
          return;
        }
        if (visible && !reduced && !loadingRef.current) play();
      },
      { threshold: [0, 0.35, 0.6, 1] },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [videoSrc, visible, reduced, play, stopBanner]);

  useEffect(() => {
    if (loading || !visible || reduced || !videoSrc || !inViewRef.current) return;
    play();
  }, [loading, visible, reduced, videoSrc, play]);

  const units = countdown
    ? [
        { value: countdown.months, label: isHindi ? "महीने" : "Months" },
        { value: countdown.days, label: isHindi ? "दिन" : "Days" },
        { value: countdown.hours, label: isHindi ? "घंटे" : "Hrs" },
        { value: countdown.minutes, label: isHindi ? "मिनट" : "Min" },
        { value: countdown.seconds, label: isHindi ? "सेकंड" : "Sec" },
      ]
    : [];

  return (
    <section
      ref={sectionRef}
      className={`hero-banner ${visible ? "is-visible" : ""}`}
      aria-label={t(couple.shortNames)}
    >
      <div className="hero-banner__media" aria-hidden={!videoSrc}>
        {videoSrc ? (
          <video
            ref={videoRef}
            className={ready ? "is-ready" : ""}
            src={videoSrc}
            poster={poster}
            muted
            autoPlay
            loop={!reduced}
            playsInline
            preload="auto"
            onLoadedData={() => setReady(true)}
            onCanPlay={() => {
              setReady(true);
              if (!reduced && visible && inViewRef.current && !loadingRef.current) play();
            }}
          />
        ) : (
          <img src={poster} alt="" className="is-ready hero-banner__poster" />
        )}
        <div className="hero-banner__shade" />
      </div>

      <div className="hero-banner__content">
        <p className="hero-banner__blessings">{(blessings || []).join(" · ")}</p>

        {countdown && (
          <div className="hero-banner__countdown" aria-label={isHindi ? "शादी तक बचा समय" : "Countdown to the wedding"}>
            <div className="hero-banner__countdown-days">
              <strong>{countdown.totalDays}</strong>
              <span>{t(content.countdown.label)}</span>
            </div>
            <div className="hero-banner__countdown-units">
              {units.map((unit, i) => (
                <Fragment key={unit.label}>
                  {i > 0 && <span className="hero-banner__countdown-sep" aria-hidden="true">:</span>}
                  <div className="hero-banner__countdown-unit">
                    <strong>{String(unit.value).padStart(2, "0")}</strong>
                    <span>{unit.label}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        )}

        <p className="hero-banner__eyebrow">{t(wedding.weddingOf)}</p>
        <h1 className="hero-banner__names">
          <span>{t(couple.groom.name)}</span>
          <em>&</em>
          <span>{t(couple.bride.name)}</span>
        </h1>
        <p className="hero-banner__parentage">
          <span>{t(couple.groom.parentage)}</span>
          <span>{t(couple.bride.parentage)}</span>
        </p>
        <p className="hero-banner__meta">
          <strong>{t(wedding.dateRange)}</strong>
          <span aria-hidden="true">·</span>
          <strong>{t(wedding.city)}</strong>
        </p>
        <button
          type="button"
          className="hero-banner__scroll"
          onClick={() => scrollToSection("welcome")}
        >
          {isHindi ? "नीचे स्क्रॉल करें" : "Scroll to explore"}
        </button>
      </div>
    </section>
  );
}
