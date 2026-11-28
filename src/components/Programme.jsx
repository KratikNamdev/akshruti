import { useSite } from "../lib/site";
import { useRevealChildren } from "../lib/hooks";

function EventCard({ event, t, index, number }) {
  const label = String(number).padStart(2, "0");

  return (
    <article
      className={`schedule-card schedule-card--${event.theme}`}
      style={{ ["--i"]: index }}
    >
      <div className="schedule-card__time">
        <strong>{event.time}</strong>
        <span>{t(event.period)}</span>
      </div>

      <div className="schedule-card__rail" aria-hidden="true">
        <span className="schedule-card__dot" />
      </div>

      <div className="schedule-card__panel">
        <p className="schedule-card__label">
          {t({ en: `Celebration ${label}`, hi: `उत्सव ${label}` })}
        </p>
        <h3>{t(event.name)}</h3>
        {event.note ? <p className="schedule-card__note">{t(event.note)}</p> : null}
      </div>
    </article>
  );
}

function DayBlock({ day, t, locale, index, isHindi, startNumber }) {
  const parsed = new Date(`${day.date}T12:00:00`);
  const dayNum = parsed.getDate();
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(parsed);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(parsed);

  return (
    <div className="schedule-day" style={{ ["--day-i"]: index }}>
      <header className="schedule-day__head">
        <p className="schedule-day__badge">
          {isHindi ? `दिन ${index + 1}` : `Day ${index + 1}`}
        </p>
        <div className="schedule-day__date">
          <strong>{dayNum}</strong>
          <div>
            <p>{month}</p>
            <span>{weekday}</span>
          </div>
        </div>
        {day.headline ? <p className="schedule-day__headline">{t(day.headline)}</p> : null}
      </header>

      <div className="schedule-day__list">
        {day.events.map((event, eventIndex) => (
          <EventCard
            key={event.id}
            event={event}
            t={t}
            index={eventIndex}
            number={startNumber + eventIndex}
          />
        ))}
      </div>
    </div>
  );
}

export default function Programme() {
  const { t, isHindi, content } = useSite();
  const programme = content.programme;
  const days = programme.days || [];
  const locale = isHindi ? "hi-IN" : "en-GB";
  const ref = useRevealChildren(".schedule__intro, .schedule-day__head, .schedule-card", {
    threshold: 0.08,
    rootMargin: "0px 0px -6% 0px",
  });

  let running = 1;

  return (
    <section id="events" className="schedule" ref={ref}>
      <header className="schedule__intro">
        <p className="schedule__eyebrow">{t(programme.eyebrow)}</p>
        <h2 className="schedule__title">{t(programme.title)}</h2>
        <span className="schedule__rule" aria-hidden="true" />
        <p className="schedule__lede">
          {isHindi
            ? "पहले 21 जनवरी, फिर नीचे स्क्रॉल करके 22 जनवरी देखें।"
            : "Start with 21 January, then scroll down for 22 January."}
        </p>
      </header>

      <div className="schedule__stack">
        {days.map((day, index) => {
          const startNumber = running;
          running += day.events.length;
          return (
            <DayBlock
              key={day.date}
              day={day}
              t={t}
              locale={locale}
              index={index}
              isHindi={isHindi}
              startNumber={startNumber}
            />
          );
        })}
      </div>
    </section>
  );
}
