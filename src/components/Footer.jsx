import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useSite } from "../lib/site";

function ScrollTopButton({ isHindi }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`scroll-top ${visible ? "is-visible" : ""}`}
      aria-label={isHindi ? "सबसे ऊपर जाएँ" : "Back to top"}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp size={20} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}

function formatPhone(person) {
  const phone = person.display || person.phone || "";
  if (phone.startsWith("+")) return phone;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone.startsWith("+91") ? phone : `+91 ${phone.replace(/^\+?91\s?/, "")}`;
}

function RsvpPerson({ person, t }) {
  return (
    <a href={`tel:${person.phone}`} className="site-footer__rsvp-link">
      <strong>{t(person.name)}</strong>
      <span>{formatPhone(person)}</span>
    </a>
  );
}

function FooterToran() {
  return (
    <svg className="site-footer__toran" viewBox="0 0 900 70" aria-hidden="true" focusable="false">
      <path
        d="M20 18 Q70 48 120 18 Q170 48 220 18 Q270 48 320 18 Q370 48 420 18 Q470 48 520 18 Q570 48 620 18 Q670 48 720 18 Q770 48 820 18 Q860 40 880 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {Array.from({ length: 17 }, (_, i) => {
        const x = 40 + i * 50;
        return (
          <g key={x}>
            <line x1={x} y1="18" x2={x} y2="42" stroke="currentColor" strokeWidth="1.1" />
            <circle cx={x} cy="48" r="4.2" fill="currentColor" opacity="0.55" />
            <circle cx={x} cy="58" r="2.4" fill="currentColor" opacity="0.35" />
          </g>
        );
      })}
    </svg>
  );
}

function FooterTemples() {
  return (
    <svg className="site-footer__temples" viewBox="0 0 1200 420" aria-hidden="true" focusable="false">
      <g fill="currentColor" opacity="0.55">
        <path d="M140 390 L170 250 L200 390 Z" />
        <path d="M155 250 L170 170 L185 250 Z" />
        <rect x="158" y="250" width="24" height="140" />
        <path d="M95 390 L120 300 L145 390 Z" />
        <path d="M220 390 L245 310 L270 390 Z" />

        <path d="M560 400 L600 120 L640 400 Z" />
        <path d="M580 120 L600 40 L620 120 Z" />
        <rect x="585" y="120" width="30" height="280" />
        <path d="M500 400 L535 220 L570 400 Z" />
        <path d="M630 400 L665 230 L700 400 Z" />
        <path d="M470 400 L495 290 L520 400 Z" />
        <path d="M680 400 L705 300 L730 400 Z" />

        <path d="M980 390 L1010 250 L1040 390 Z" />
        <path d="M995 250 L1010 175 L1025 250 Z" />
        <rect x="998" y="250" width="24" height="140" />
        <path d="M935 390 L960 305 L985 390 Z" />
        <path d="M1060 390 L1085 315 L1110 390 Z" />
      </g>
    </svg>
  );
}

export default function Footer() {
  const { t, isHindi, content } = useSite();
  const { couple, footer, rsvp } = content;
  const [first, second] = t(couple.shortNames).split("&").map((part) => part.trim());
  const groomRsvp = rsvp?.groom || [];
  const brideRsvp = rsvp?.bride || [];

  return (
    <>
      <footer className="site-footer">
        <div className="site-footer__sky" aria-hidden="true" />
        <FooterToran />
        <FooterTemples />

        <div className="site-footer__inner">
          <p className="site-footer__eyebrow">
            {t(footer.eyebrow) || (isHindi ? "हमारे परिवारों के साथ" : "Together with our families")}
          </p>

          <h2 className="site-footer__names">
            {first}
            <span className="site-footer__amp">&amp;</span>
            {second}
          </h2>

          <p className="site-footer__invite">{t(footer.invite)}</p>

          {(groomRsvp.length || brideRsvp.length) && (
            <div className="site-footer__rsvp">
              <p className="site-footer__rsvp-title">{t(footer.rsvpTitle) || "RSVP"}</p>
              <div className="site-footer__rsvp-grid">
                {groomRsvp.length ? (
                  <div className="site-footer__rsvp-col">
                    <p className="site-footer__rsvp-side">{t(footer.groomRsvpLabel)}</p>
                    {groomRsvp.map((person) => (
                      <RsvpPerson key={person.phone} person={person} t={t} />
                    ))}
                  </div>
                ) : null}
                {brideRsvp.length ? (
                  <div className="site-footer__rsvp-col">
                    <p className="site-footer__rsvp-side">{t(footer.brideRsvpLabel)}</p>
                    {brideRsvp.map((person) => (
                      <RsvpPerson key={person.phone} person={person} t={t} />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          )}

          <p className="site-footer__thanks">{t(footer.thanks)}</p>
        </div>
      </footer>

      <ScrollTopButton isHindi={isHindi} />
    </>
  );
}
