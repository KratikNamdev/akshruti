import { CalendarCheck, Heart, Plane, ShoppingBag, Sparkles, TramFront } from "lucide-react";
import { useSite } from "../lib/site";
import { useRevealChildren } from "../lib/hooks";

const ICONS = {
  shopping: ShoppingBag,
  plane: Plane,
  train: TramFront,
  confirm: CalendarCheck,
  celebrate: Sparkles,
  forever: Heart,
};

export default function Timeline() {
  const { t, isHindi, content } = useSite();
  const timeline = content.timeline;
  const items = timeline.items || [];
  const ref = useRevealChildren(".dates-grid__header, .dates-grid__card", {
    threshold: 0.12,
    rootMargin: "0px 0px -6% 0px",
  });

  return (
    <section id="timeline" className="dates-grid" ref={ref}>
      <header className="dates-grid__header">
        <h2>{t(timeline.title)}</h2>
        <p className="dates-grid__sub">
          {isHindi ? "हर महत्वपूर्ण तारीख — एक नज़र में" : "Every milestone, all in one place"}
        </p>
        <span className="dates-grid__rule" aria-hidden="true" />
      </header>

      <div className="dates-grid__list">
        {items.map((item, i) => {
          const Icon = ICONS[item.icon] ?? Sparkles;
          const active = i === 0;
          return (
            <article
              key={i}
              className={`dates-grid__card ${active ? "is-active" : ""}`}
              style={{ ["--card-delay"]: `${i * 70}ms` }}
            >
              <div className="dates-grid__top">
                <div className="dates-grid__icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </div>
                <span className="dates-grid__num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <span className="dates-grid__date">{t(item.date)}</span>
              <h3>{t(item.title)}</h3>
              <p>{t(item.text)}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
