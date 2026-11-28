import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useSite } from "../lib/site";
import { prefersReducedMotion, useRevealChildren } from "../lib/hooks";
import { Compass, IntroDivider } from "./Ornaments";

function VenueCard({ venue, t, isHindi }) {
  const [current, setCurrent] = useState(0);
  const galleryRef = useRef(null);
  const gallery = venue.gallery ?? [];

  const show = (index) => {
    const node = galleryRef.current;
    if (!node) return;
    setCurrent(index);
    node.scrollTo({ left: node.clientWidth * index, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  useEffect(() => {
    const node = galleryRef.current;
    if (!node) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const index = Math.round(node.scrollLeft / Math.max(1, node.clientWidth));
        setCurrent((prev) => (prev === index ? prev : index));
      });
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      node.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const total = String(gallery.length).padStart(2, "0");

  return (
    <article className="destination-editorial__venue-notice ivara-venue" aria-labelledby="venue-title">
      <span className="destination-editorial__venue-notice-seal" aria-hidden="true">
        <svg viewBox="0 0 72 72">
          <circle cx="36" cy="36" r="31" />
          <circle cx="36" cy="36" r="24" />
          <path d="M36 22c-4 6-4 12 0 18 4-6 4-12 0-18Z" />
          <path d="M34.4 40c-6-1-10-5-11-11 6 0 10 5 11 11Zm3.2 0c6-1 10-5 11-11-6 0-10 5-11 11Z" />
          <path d="M26 46h20" />
        </svg>
      </span>
      <header className="ivara-venue__heading">
        <p className="destination-editorial__venue-notice-eyebrow">{t(venue.eyebrow)}</p>
        <h3 id="venue-title">
          <span>{t(venue.name)}</span> <em>{t(venue.nameEm)}</em>
        </h3>
      </header>

      {gallery.length > 0 && (
        <div className="ivara-venue__gallery-wrap">
          <div ref={galleryRef} className="ivara-venue__gallery" aria-label={isHindi ? "वेन्यू की तस्वीरें" : "Venue photo gallery"}>
            {gallery.map((photo, index) => (
              <figure className="ivara-venue__photo" key={photo.src}>
                <img src={photo.src} alt={t(photo.caption)} loading="lazy" decoding="async" />
                <figcaption>
                  <span>{t(photo.caption)}</span>
                  <span className="ivara-venue__count">
                    {String(index + 1).padStart(2, "0")} / {total}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="ivara-venue__thumbnails" aria-label={isHindi ? "तस्वीर चुनें" : "Choose a photo"}>
            {gallery.slice(0, 4).map((photo, index) => (
              <button
                type="button"
                key={photo.src}
                className={current === index ? "is-active" : ""}
                aria-label={t(photo.caption)}
                aria-pressed={current === index}
                onClick={() => show(index)}
              >
                <img src={photo.src} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ivara-venue__story">
        <p className="ivara-venue__story-lead">{t(venue.storyLead)}</p>
        <p className="ivara-venue__description">
          {t(venue.descriptionLead)}
          <strong>{t(venue.descriptionStrong)}</strong>
        </p>
        {venue.mapsUrl && (
          <a className="ivara-venue__maps" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin aria-hidden="true" />
            <span>{t(venue.mapsLabel)}</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function Destination() {
  const { t, isHindi, content } = useSite();
  const destination = content.destination;
  const ref = useRevealChildren(".destination-editorial__intro, .destination-editorial__venue-notice");

  return (
    <section id="venue" className="destination-editorial" ref={ref}>
      <img src="/assets/destination-temple-gold.webp" alt="" className="destination-editorial__intro-temple" draggable="false" />
      <img src="/assets/venue-botanical-gold.webp" alt="" className="destination-editorial__intro-botanical" draggable="false" />
      <div className="destination-editorial__pair">
        <div className="destination-editorial__intro">
          <div className="destination-editorial__intro-content">
            <Compass />
            <p className="destination-editorial__intro-eyebrow">{t(destination.eyebrow)}</p>
            <h2 className="destination-editorial__intro-title">
              <span>{t(destination.titleLead)}</span>
              <span>
                <em>{t(destination.titleEm)}</em>
              </span>
            </h2>
            <IntroDivider />
            <p className="destination-editorial__intro-subtitle">{t(destination.subtitle)}</p>
          </div>
        </div>
        <VenueCard venue={destination.venue} t={t} isHindi={isHindi} />
      </div>
    </section>
  );
}
