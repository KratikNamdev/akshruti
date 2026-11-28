import { useEffect, useMemo, useRef } from "react";
import { useSite } from "../lib/site";
import { prefersReducedMotion } from "../lib/hooks";

function MarqueeRow({ items, href, direction = "left", label, animate }) {
  const loop = [...items, ...items];
  return (
    <div className={`ig-feed__row ig-feed__row--${direction}`} aria-label={label}>
      <div className="ig-feed__track">
        {loop.map((item, i) => {
          const isClone = i >= items.length;
          return (
            <a
              key={`${direction}-${i}-${item.key}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`ig-feed__tile ${item.type === "video" ? "ig-feed__tile--video" : ""}`}
              aria-label="Instagram"
            >
              {item.type === "video" && !isClone ? (
                <video
                  src={item.src}
                  poster={item.poster || undefined}
                  muted
                  loop
                  playsInline
                  preload="none"
                  autoPlay={animate && i < 3}
                />
              ) : (
                <img
                  src={item.poster || item.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default function InstagramFeed() {
  const { t, isHindi, content } = useSite();
  const feed = content.instagramFeed;
  const ig = content.couple.instagram;
  const railsRef = useRef(null);
  const reduced = prefersReducedMotion();

  const media = useMemo(() => {
    const seen = new Set();
    return (content.moments?.videos || [])
      .filter((v) => v?.src)
      .map((v) => ({
        type: "video",
        key: `video-${v.id || v.src}`,
        src: v.src,
        poster: v.poster || "",
      }))
      .filter((item) => {
        if (seen.has(item.src)) return false;
        seen.add(item.src);
        return true;
      });
  }, [content.moments?.videos]);

  useEffect(() => {
    const root = railsRef.current;
    if (!root || reduced) return;

    const videos = () => [...root.querySelectorAll("video")];

    const setPlaying = (shouldPlay) => {
      videos().forEach((video, index) => {
        video.muted = true;
        if (shouldPlay && index < 3) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => setPlaying(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      setPlaying(false);
    };
  }, [media, reduced]);

  if (!media.length || !ig?.url) return null;

  return (
    <section id="instagram" className={`ig-feed ${reduced ? "is-reduced" : ""}`}>
      <header className="ig-feed__head">
        <h2 className="ig-feed__title">{t(feed.title)}</h2>
        <a href={ig.url} target="_blank" rel="noopener noreferrer" className="ig-feed__handle">
          {ig.handle}
        </a>
      </header>

      <div className="ig-feed__rails" ref={railsRef}>
        <MarqueeRow
          items={media}
          href={ig.url}
          direction="left"
          animate={!reduced}
          label={isHindi ? "इंस्टाग्राम गैलरी" : "Instagram gallery"}
        />
      </div>
    </section>
  );
}
