import React, { useState, useEffect, useCallback } from "react";
import { FaUtensils, FaWheelchair, FaBus, FaClinicMedical, FaTint, FaHome, FaCheckCircle, FaQuoteLeft, FaQuoteRight, FaHandHoldingHeart, FaGlobeAsia, FaTimes, FaNewspaper, FaMapMarkerAlt, FaCalendarAlt, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useLang } from "../context/LangContext";
import { img } from "../data/images";
import { trust } from "../data/content";
import PageHero from "../components/PageHero";
import { AnimText, Stagger, Reveal } from "../components/Reveal";
import "../Stylesheet/pages.css";
import "../Stylesheet/ks-news.css";

const icons = [FaUtensils, FaWheelchair, FaBus, FaClinicMedical, FaTint, FaHome];
const rupee = (n) => "₹" + n.toLocaleString("en-IN");

/* ---------- Latest news: Palliative Kudumba Sangamam (styles in Stylesheet/ks-news.css) ---------- */
const sangamam = {
  en: {
    title: "Latest News",
    sub: "Palliative Kudumba Sangamam: preparations, honours and a generous gift.",
    place: "Krishna Auditorium",
    date: "7 November 2026",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    items: [
      { text: "Preparatory meeting / arrangements at Krishna Auditorium for the Palliative Kudumba Sangamam on 7th November 2026.", imgs: ["/assets/assets10.jpg"] },
      { text: "Hon. MP Shri. V.K. Sreekandan addressing the Palliative Kudumba Sangamam at Krishna Auditorium.", imgs: ["/assets/assets2.jpg"] },
      { text: "Hon. Minister Smt. Thulasi Teacher being honoured with a Ponnada as a mark of respect.", imgs: ["/assets/assets5.jpg"] },
      { text: "Hon. MP Shri. V.K. Sreekandan being honoured with a Ponnada as a mark of respect.", imgs: ["/assets/assets3.jpg"] },
      { text: "Donating an oxygen concentrator: Devarajan Pillai, Haridas & Gopi.", imgs: ["/assets/assets9.jpg", "/assets/assets7.jpg", "/assets/assets6.jpg"] },
      { text: "Meeting moments.", imgs: ["/assets/assets1.jpg", "/assets/assets4.jpg", "/assets/assets8.jpg"] },
    ],
  },
  ml: {
    title: "പുതിയ വാർത്തകൾ",
    sub: "പാലിയേറ്റീവ് കുടുംബസംഗമം: ഒരുക്കങ്ങൾ, ആദരവുകൾ, ഒരു വലിയ സംഭാവന.",
    place: "കൃഷ്ണ ഓഡിറ്റോറിയം",
    date: "2026 നവംബർ 7",
    close: "അടയ്ക്കുക",
    prev: "മുമ്പത്തെ ചിത്രം",
    next: "അടുത്ത ചിത്രം",
    items: [
      { text: "2026 നവംബർ 7-ന് നടക്കുന്ന പാലിയേറ്റീവ് കുടുംബസംഗമത്തിന്റെ ഒരുക്കങ്ങൾക്കായി കൃഷ്ണ ഓഡിറ്റോറിയത്തിൽ ചേർന്ന മുന്നൊരുക്ക യോഗം.", imgs: ["/assets/assets10.jpg"] },
      { text: "ബഹു. എം.പി. ശ്രീ. വി.കെ. ശ്രീകണ്ഠൻ കൃഷ്ണ ഓഡിറ്റോറിയത്തിൽ പാലിയേറ്റീവ് കുടുംബസംഗമത്തെ അഭിസംബോധന ചെയ്യുന്നു.", imgs: ["/assets/assets2.jpg"] },
      { text: "ബഹു. മന്ത്രി ശ്രീമതി തുളസി ടീച്ചറെ ആദരസൂചകമായി പൊന്നാട അണിയിച്ച് ആദരിക്കുന്നു.", imgs: ["/assets/assets5.jpg"] },
      { text: "ബഹു. എം.പി. ശ്രീ. വി.കെ. ശ്രീകണ്ഠനെ ആദരസൂചകമായി പൊന്നാട അണിയിച്ച് ആദരിക്കുന്നു.", imgs: ["/assets/assets3.jpg"] },
      { text: "ദേവരാജൻ പിള്ള, ഹരിദാസ്, ഗോപി എന്നിവർ ഓക്സിജൻ കോൺസെൻട്രേറ്റർ സംഭാവന ചെയ്യുന്നു.", imgs: ["/assets/assets9.jpg", "/assets/assets7.jpg", "/assets/assets6.jpg"] },
      { text: "യോഗത്തിലെ നിമിഷങ്ങൾ.", imgs: ["/assets/assets1.jpg", "/assets/assets4.jpg", "/assets/assets8.jpg"] },
    ],
  },
};

function SangamamNews({ lang, onImgError }) {
  const c = sangamam[lang] || sangamam.en;
  const [lb, setLb] = useState(null); // { item, index } or null

  const step = useCallback((dir) => {
    setLb((cur) => {
      if (!cur) return cur;
      const n = c.items[cur.item].imgs.length;
      return { item: cur.item, index: (cur.index + dir + n) % n };
    });
  }, [c]);

  useEffect(() => {
    if (!lb) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLb(null);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lb, step]);

  const open = lb ? c.items[lb.item] : null;

  return (
    <section className="bct-sec ks-sec">
      <div className="bct-wrap">
        {/* <AnimText key={`ksn-${lang}`} as="h2" text={c.title} className="bct-h2" step={90} /> */}
        <AnimText key={`kss-${lang}`} text={c.sub} className="bct-lead" step={40} />

        <div className="ks-meta">
          <span className="ks-chip"><FaCalendarAlt /> {c.date}</span>
          <span className="ks-chip"><FaMapMarkerAlt /> {c.place}</span>
        </div>

        <div className="ks-grid">
          {c.items.map((it, i) => {
            const multi = it.imgs.length > 1;
            return (
              <Reveal key={`${lang}-${i}`} delay={(i % 2) * 150} className={`ks-card ${multi ? "ks-card-wide" : ""}`}>
                {multi ? (
                  <div className="ks-multi">
                    {it.imgs.map((src, k) => (
                      <button key={src} type="button" className="ks-pic" onClick={() => setLb({ item: i, index: k })} aria-label={`${it.text} (${k + 1}/${it.imgs.length})`}>
                        <img src={src} alt={it.text} loading="lazy" draggable="false" onError={onImgError} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <button type="button" className="ks-pic" onClick={() => setLb({ item: i, index: 0 })} aria-label={it.text}>
                    <img src={it.imgs[0]} alt={it.text} loading="lazy" draggable="false" onError={onImgError} />
                  </button>
                )}
                <div className="ks-body">
                  <span className="ks-no"><FaNewspaper /></span>
                  <p>{it.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {open && (
        <div className="ks-lb" role="dialog" aria-modal="true" aria-label={open.text} onClick={() => setLb(null)}>
          <button type="button" className="ks-lb-btn ks-lb-close" aria-label={c.close} onClick={() => setLb(null)}><FaTimes /></button>
          {open.imgs.length > 1 && (
            <button type="button" className="ks-lb-btn ks-lb-prev" aria-label={c.prev} onClick={(e) => { e.stopPropagation(); step(-1); }}><FaChevronLeft /></button>
          )}
          <img src={open.imgs[lb.index]} alt={open.text} onClick={(e) => e.stopPropagation()} onError={onImgError} />
          {open.imgs.length > 1 && (
            <button type="button" className="ks-lb-btn ks-lb-next" aria-label={c.next} onClick={(e) => { e.stopPropagation(); step(1); }}><FaChevronRight /></button>
          )}
          <span className="ks-lb-cap">{open.text}</span>
        </div>
      )}
    </section>
  );
}

export default function Activities() {
  const { t, lang } = useLang();
  const a = t.act;
  const q = t.actQuotes || {};
  const onImgError = (e) => {
    if (e.currentTarget.dataset.fb) return;
    e.currentTarget.dataset.fb = "1";
    e.currentTarget.src = img.hero;
  };
  return (
    <>
      <PageHero image="/assets/trust15.jpeg" title={a.title} sub={a.sub} />
      <section className="bct-sec">
        <div className="bct-wrap">
          <Stagger className="bct-cards" step={130}>
            {a.items.map(([title, text], i) => {
              const Icon = icons[i];
              return (
                <article key={title} className="bct-card">
                  <span className="bct-card-ico"><Icon /></span>
                  <h3>{title}</h3><p>{text}</p>
                </article>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* Highlight quote 1: Albert Schweitzer */}
      {q.first && q.first.text && (
        <section className="bct-aq">
          <div className="bct-wrap">
            <Reveal className="bct-aq-card">
              <span className="bct-aq-badge"><FaQuoteLeft /></span>
              <AnimText key={`aq1-${lang}`} text={q.first.text} className="bct-aq-text" step={45} />
              {q.first.author && <p className="bct-aq-by">— {q.first.author}</p>}
              <div className="bct-aq-divider" aria-hidden="true">
                <span /><FaHandHoldingHeart /><span />
              </div>
              <FaQuoteRight className="bct-aq-end" aria-hidden="true" />
            </Reveal>
          </div>
        </section>
      )}

      {/* Latest news: Palliative Kudumba Sangamam, 7 Nov 2026 */}
      <SangamamNews lang={lang} onImgError={onImgError} />

      <section className="bct-sec bct-sec-tint">
        <div className="bct-wrap bct-split">
          <div>
            <AnimText as="h2" text={a.equipTitle} className="bct-h2" step={90} />
            <AnimText text={a.equipSub} className="bct-lead" step={40} />
            <Reveal className="bct-tablewrap">
              <table className="bct-table">
                <thead><tr>{a.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {a.equip.map((e, i) => (
                    <tr key={e}><td>{i + 1}</td><td>{e}</td><td>{rupee(trust.equipment[i])}</td></tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
          <div>
            <AnimText as="h2" text={a.futureTitle} className="bct-h2" step={90} />
            <Stagger className="bct-list" step={140}>
              {a.future.map((f) => <p key={f}><FaCheckCircle /> {f}</p>)}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Highlight quote 2: One family */}
      {/* {q.second && (
        <section className="bct-aq bct-aq-b">
          <div className="bct-wrap">
            <Reveal className="bct-aq-card">
              <span className="bct-aq-badge"><FaQuoteLeft /></span>
              <AnimText key={`aq2-${lang}`} text={q.second} className="bct-aq-text" step={45} />
              <div className="bct-aq-divider" aria-hidden="true">
                <span /><FaGlobeAsia /><span />
              </div>
              <FaQuoteRight className="bct-aq-end" aria-hidden="true" />
            </Reveal>
          </div>
        </section>
      )} */}
    </>
  );
}