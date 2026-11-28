import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSite } from "../lib/site";
import { useInView } from "../lib/hooks";

function FaqItem({ question, answer, open, onToggle, id }) {
  return (
    <div className={`notes-faq__item ${open ? "is-open" : ""}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`${id}-panel`} id={`${id}-trigger`} onClick={onToggle}>
          <span>{question}</span>
          <ChevronDown aria-hidden="true" />
        </button>
      </h3>
      <div className="notes-faq__panel" id={`${id}-panel`} role="region" aria-labelledby={`${id}-trigger`}>
        <div>
          <p>{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function Notes() {
  const { t, content } = useSite();
  const notes = content.notes;
  const [openIndex, setOpenIndex] = useState(-1);
  const [headRef, inView] = useInView({ threshold: 0.2 });

  return (
    <section id="things-to-know" className="notes-editorial">
      <div className="notes-editorial__shell">
        <header ref={headRef} className={`notes-editorial__heading ${inView ? "is-visible" : ""}`}>
          <p className="notes-editorial__eyebrow">
            <span aria-hidden="true" className="notes-editorial__quill" />
            {t(notes.eyebrow)}
            <span aria-hidden="true" className="notes-editorial__quill notes-editorial__quill--flip" />
          </p>
          <h2>{t(notes.title)}</h2>
          <div className="notes-editorial__rule" aria-hidden="true">
            <span />
            <svg viewBox="0 0 60 16">
              <g fill="currentColor">
                <path d="M6 8c4-3 8-3 12 0-4 3-8 3-12 0Z" />
                <path d="M54 8c-4-3-8-3-12 0 4 3 8 3 12 0Z" />
                <path d="M30 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
              </g>
            </svg>
            <span />
          </div>
        </header>
        <div className="notes-faq">
          {notes.faqs.map((faq, index) => (
            <FaqItem
              key={index}
              id={`faq-${index}`}
              question={t(faq.question)}
              answer={t(faq.answer)}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? -1 : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
