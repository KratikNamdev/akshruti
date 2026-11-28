import { ArrowDown, Bell, Calendar, Instagram, MapPin, Shirt } from "lucide-react";
import { useSite } from "../lib/site";
import { scrollToSection } from "../lib/hooks";

const TICKER = ["स्वागतकांक्षी", "WELCOMING YOU", "दर्शनाभिलाषी", "AWAITING YOUR PRESENCE"];

function parseFamilyMember(member, isHindi) {
  const raw = String(member.name || "").trim();
  const isCouple = /&/.test(raw);
  const surnameMap = { SHAH: "शाह", JAIN: "जैन", KOTHARI: "कोठारी" };
  const found = [...raw.toUpperCase().matchAll(/\b(SHAH|JAIN|KOTHARI)\b/g)].map((m) => m[1]);
  let surnameKey = "";
  if (found.length) {
    const freq = {};
    found.forEach((s) => {
      freq[s] = (freq[s] || 0) + 1;
    });
    surnameKey = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
  }

  let name = raw;
  if (surnameKey) {
    name = raw
      .replace(new RegExp(`\\s*\\b${surnameKey}\\b`, "gi"), "")
      .replace(/\s+/g, " ")
      .replace(/\s*&/g, " &")
      .replace(/&\s*/g, " & ")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .trim();
  }

  const surname = surnameKey ? (isHindi ? surnameMap[surnameKey] || surnameKey : surnameKey) : "";
  const feat = /PARENTS|PAPA MUMMY|FATHER|MOTHER/i.test(member.relation || "");
  return {
    name,
    surname,
    rel: member.relation || "",
    feat,
    long: isCouple || name.length > 22,
    key: `${member.name}-${member.relation}`,
  };
}

function MarqueeRow({ items, reverse = false }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="hello-row">
      <div className={`hello-track ${reverse ? "hello-track--rev" : ""}`}>
        {loop.map((item, index) => (
          <article
            key={`${item.key}-${index}`}
            className={`hello-fam ${item.feat ? "hello-fam--feat" : ""} ${item.long ? "hello-fam--long" : ""}`}
          >
            <span className="hello-fam__corner hello-fam__corner--tl" aria-hidden="true" />
            <span className="hello-fam__corner hello-fam__corner--br" aria-hidden="true" />
            <p className="hello-fam__rel">{item.rel}</p>
            <h3 className="hello-fam__name">{item.name}</h3>
            {item.surname ? (
              <p className="hello-fam__surname">
                <span aria-hidden="true" />
                {item.surname}
                <span aria-hidden="true" />
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function Bulletin({ update, bulletin, t, isHindi }) {
  if (!update) return null;
  return (
    <article id="updates" className="hello-upd">
      <div className="hello-upd__main">
        <div className="hello-upd__head">
          <div className="hello-upd__title-wrap">
            <span className="hello-upd__bell" aria-hidden="true">
              <Bell size={22} strokeWidth={1.7} />
            </span>
            <div>
              <p className="hello-upd__kicker">{t(bulletin.eyebrow)}</p>
              <h2 className="hello-upd__title">{t(bulletin.title)}</h2>
            </div>
          </div>
          <span className="hello-upd__badge">{t(bulletin.badge)}</span>
        </div>

        <div className="hello-upd__rule" aria-hidden="true" />

        <div className="hello-upd__meta">
          <span className="hello-upd__tag">{t(update.category)}</span>
          <time>{t(update.date)}</time>
        </div>

        <h3 className="hello-upd__headline">{t(update.title)}</h3>
        <p className="hello-upd__body">{t(update.detail)}</p>

        {update.actionLabel && t(update.actionLabel) ? (
          <button type="button" className="hello-upd__cta" onClick={() => scrollToSection(update.target || "venue")}>
            <span>{isHindi ? "वेन्यू की जानकारी देखें" : "View venue details"}</span>
            <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <aside className="hello-upd__side" aria-hidden="true">
        <p className="hello-upd__side-label">{isHindi ? "तारीख" : "DATES"}</p>
        <p className="hello-upd__side-dates">21–22</p>
        <p className="hello-upd__side-month">
          {isHindi ? "जनवरी" : "January"} 2027
        </p>
        <div className="hello-upd__side-divider">
          <span />
          <i />
          <span />
        </div>
        <p className="hello-upd__side-label">{isHindi ? "शहर" : "CITY"}</p>
        <p className="hello-upd__side-place">{isHindi ? "इंदौर" : "Indore"}</p>
      </aside>
    </article>
  );
}

export default function Welcome() {
  const { t, isHindi, content, updates } = useSite();
  const { welcome, couple, bulletin } = content;
  const groomFamily = (welcome.familyGroom || welcome.family || []).map((member) =>
    parseFamilyMember(member, isHindi),
  );
  const brideFamily = (welcome.familyBride || []).map((member) => parseFamilyMember(member, isHindi));
  const fallbackMid = Math.ceil(groomFamily.length / 2);
  const rowA = groomFamily;
  const rowB = brideFamily.length
    ? brideFamily
    : groomFamily.slice(fallbackMid);
  const ticker = [...TICKER, ...TICKER, ...TICKER, ...TICKER];
  const update = updates[0];

  const links = [
    { id: "events", Icon: Calendar, label: welcome.links.events },
    { id: "dress-code", Icon: Shirt, label: welcome.links["dress-code"] },
    { id: "venue", Icon: MapPin, label: welcome.links.venue },
    { id: "updates", Icon: Bell, label: welcome.links.updates, pulse: true },
  ];

  return (
    <section id="welcome" className="hello" aria-label={isHindi ? "स्वागत" : "Welcome"}>
      <div className="hello__glow hello__glow--a" aria-hidden="true" />
      <div className="hello__glow hello__glow--b" aria-hidden="true" />
      <div className="hello__glow hello__glow--c" aria-hidden="true" />

      <div className="hello__shell">
        <div className="hello__ticker" aria-hidden="true">
          <div className="hello-track hello-track--ticker">
            {ticker.map((word, index) => (
              <div className="hello__ticker-item" key={`${word}-${index}`}>
                <span>{word}</span>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="#D9B46A" aria-hidden="true">
                  <path d="M5 0l5 5-5 5-5-5z" />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <section className="hello-family" aria-label={t(welcome.familyLabel)?.replace("|", " ") || (isHindi ? "हमारा परिवार" : "Our Family")}>
          <header className="hello-family__head">
            <div className="hello-family__ornament" aria-hidden="true">
              <span />
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B8893B" strokeWidth="1.4">
                <path d="M12 2c2 3 2 6 0 8-2-2-2-5 0-8zM12 22c-2-3-2-6 0-8 2 2 2 5 0 8zM2 12c3-2 6-2 8 0-2 2-5 2-8 0zM22 12c-3 2-6 2-8 0 2-2 5-2 8 0z" />
              </svg>
              <span />
            </div>
            <h2>{isHindi ? "हमारा परिवार" : "Our Family"}</h2>
          </header>

          <div className="hello-family__rows">
            <div className="hello-family__lane">
              <p className="hello-family__lane-label">
                {t(welcome.groomFamilyLabel) || (isHindi ? "वर पक्ष" : "Groom's family")}
              </p>
              <MarqueeRow items={rowA} />
            </div>
            <div className="hello-family__lane">
              <p className="hello-family__lane-label">
                {t(welcome.brideFamilyLabel) || (isHindi ? "वधू पक्ष" : "Bride's family")}
              </p>
              <MarqueeRow items={rowB.length ? rowB : rowA} reverse />
            </div>
          </div>
        </section>

        <nav className="hello__nav" aria-label={isHindi ? "शादी की जानकारी" : "Wedding details"}>
          {links.map(({ id, Icon, label, pulse }) => (
            <button
              type="button"
              key={id}
              className={`hello__qcard ${pulse ? "hello__qcard--pulse" : ""}`}
              onClick={() => scrollToSection(id)}
            >
              {pulse ? <span className="hello__qcard-dot" aria-hidden="true" /> : null}
              <span className="hello__qcard-ring" aria-hidden="true">
                <Icon size={18} strokeWidth={1.7} />
              </span>
              <span>{t(label)}</span>
            </button>
          ))}
        </nav>

        <Bulletin update={update} bulletin={bulletin} t={t} isHindi={isHindi} />

        {couple.instagram?.url ? (
          <a href={couple.instagram.url} target="_blank" rel="noopener noreferrer" className="hello__ig">
            <Instagram size={22} strokeWidth={1.7} aria-hidden="true" />
            <span>{t(welcome.instagramLabel)}</span>
            <strong>{couple.instagram.handle}</strong>
          </a>
        ) : null}
      </div>
    </section>
  );
}
