import { useState } from "react";
import { Images } from "lucide-react";
import { useSite } from "../lib/site";
import OutfitPopup from "./OutfitPopup";

export default function DressCode() {
  const { t, isHindi, content } = useSite();
  const dress = content.dressCode;
  const themes = dress.themes;
  const [popup, setPopup] = useState(null);

  const openExamples = (e, item) => {
    if (!item.examples?.length) return;
    const box = e.currentTarget.getBoundingClientRect();
    setPopup({
      origin: { top: box.top, left: box.left, width: box.width, height: box.height },
      title: t(item.event),
      images: item.examples,
      background: item.cardBg || "#1c1814",
    });
  };

  return (
    <section id="dress-code" className="lookbook">
      <header className="lookbook__intro">
        <p className="lookbook__eyebrow">{t(dress.eyebrow)}</p>
        <h2 className="lookbook__title">{t(dress.title)}</h2>
        <p className="lookbook__lede">
          {isHindi
            ? "हर समारोह का अपना रंग — नीचे स्क्रॉल करके पूरा लुकबुक देखें।"
            : "Every ceremony has its own palette — scroll through the lookbook."}
        </p>
        <span className="lookbook__rule" aria-hidden="true" />
      </header>

      <div className="lookbook__stack">
        {themes.map((item, index) => {
          const itemColors = item.colors ?? [];
          const itemPills = t(item.pills) || [];
          const itemMen = new Set(item.menPills ?? []);
          const itemGuide = t(item.guidance) || [];
          return (
            <article
              key={item.id}
              className={`lookbook__card lookbook__card--${item.texture}`}
              style={{
                "--slide-accent": item.cardAccent || "#8a6a3d",
                "--slide-ink": item.cardText || "#2f2a26",
                "--slide-muted": item.cardMuted || "#5c554c",
              }}
            >
              <div className="lookbook__card-accent" aria-hidden="true" />
              <div className="lookbook__card-body">
                <div className="lookbook__card-top">
                  <span className="lookbook__index">{String(index + 1).padStart(2, "0")}</span>
                  <div className="lookbook__slide-copy">
                    <p className="lookbook__slide-eyebrow">{t(item.eyebrow)}</p>
                    <h3>{t(item.event)}</h3>
                    {itemGuide.length > 0 && (
                      <ul className="lookbook__guidance">
                        {itemGuide.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="lookbook__card-panels">
                  {itemColors.length > 0 && (
                    <section className="lookbook__colors">
                      <h4>{isHindi ? "रंग" : "Palette"}</h4>
                      <ul>
                        {itemColors.map((color) => (
                          <li key={t(color.name)}>
                            <span
                              className={color.value === "glitter" ? "is-glitter" : ""}
                              style={color.value === "glitter" ? undefined : { background: color.value }}
                            />
                            <em>{t(color.name)}</em>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {itemPills.length > 0 && (
                    <section className="lookbook__wear">
                      <h4>{isHindi ? "सुझाव" : "Suggestions"}</h4>
                      <div className="lookbook__wear-list">
                        {itemPills.map((pill, i) => (
                          <span key={pill} data-gender={itemMen.has(i) ? "m" : "w"}>
                            {pill}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {item.examples?.length > 0 && (
                  <button
                    type="button"
                    className="lookbook__cta"
                    onClick={(e) => openExamples(e, item)}
                    aria-haspopup="dialog"
                  >
                    <span>{item.shineLabel ? t(item.shineLabel) : isHindi ? "उदाहरण देखें" : "See examples"}</span>
                    <Images size={16} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <OutfitPopup
        open={Boolean(popup)}
        origin={popup?.origin}
        title={popup?.title ?? ""}
        images={popup?.images ?? []}
        background={popup?.background}
        isHindi={isHindi}
        onClose={() => setPopup(null)}
      />
    </section>
  );
}
