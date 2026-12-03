import React, { useState } from "react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaRegCopy,
  FaCheck,
  FaUniversity,
  FaWhatsapp,
  FaQrcode,
  FaFileInvoice,
} from "react-icons/fa";
import { useLang } from "../context/LangContext";
import { img } from "../data/images";
import { trust } from "../data/content";
import PageHero from "../components/PageHero";
import { AnimText, Stagger, Reveal } from "../components/Reveal";
import "../Stylesheet/pages.css";

const UPI_ID = trust.upi || "olappamanna187@dlb";
const UPI_NAME = "Olappamanna Bhagavathy Charitable Trust";

// WhatsApp number (country code + number, digits only) -> +91 87145 60216
const WA_NUMBER = "918714560216";

// Language-specific text for the UPI / QR section and tax note
const EXTRA = {
  en: {
    tax: "Donations are eligible for tax exemption under Section 80G of the Income Tax Act.",
    qrTitle: "Donate via UPI",
    qrText:
      "Scan the QR code with any UPI app (GPay, PhonePe, Paytm, BHIM) or pay directly to the UPI ID below.",
    upi: "UPI ID",
    qrPay: "Pay with UPI app",
    qrNote:
      "After you donate, please send the payment screenshot to us on WhatsApp so we can acknowledge your contribution.",
    qrWa: "Send screenshot on WhatsApp",
    qrAlt: "UPI QR code",
  },
  ml: {
    tax: "സംഭാവനകൾക്ക് ആദായനികുതി നിയമത്തിലെ സെക്ഷൻ 80G പ്രകാരം നികുതി ഇളവിന് അർഹതയുണ്ട്.",
    qrTitle: "UPI വഴി സംഭാവന ചെയ്യുക",
    qrText:
      "ഏതെങ്കിലും UPI ആപ്പ് (GPay, PhonePe, Paytm, BHIM) ഉപയോഗിച്ച് QR കോഡ് സ്കാൻ ചെയ്യുക, അല്ലെങ്കിൽ താഴെയുള്ള UPI ഐഡിയിലേക്ക് നേരിട്ട് പണമടയ്ക്കുക.",
    upi: "UPI ഐഡി",
    qrPay: "UPI ആപ്പ് വഴി പണമടയ്ക്കുക",
    qrNote:
      "സംഭാവന ചെയ്ത ശേഷം, പേയ്‌മെന്റ് സ്ക്രീൻഷോട്ട് ഞങ്ങൾക്ക് WhatsApp-ൽ അയച്ചുതരിക, അങ്ങനെ നിങ്ങളുടെ സംഭാവന ഞങ്ങൾക്ക് അംഗീകരിക്കാൻ കഴിയും.",
    qrWa: "സ്ക്രീൻഷോട്ട് WhatsApp-ൽ അയയ്ക്കുക",
    qrAlt: "UPI QR കോഡ്",
  },
};

export default function Contact() {
  const { t, lang } = useLang();
  const c = t.con;
  const x = EXTRA[lang] || EXTRA.en; // picks text by current language

  const [f, setF] = useState({ name: "", mail: "", msg: "" });
  const [copied, setCopied] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Contact form -> opens WhatsApp chat with the filled details
  const send = (e) => {
    e.preventDefault();
    const text =
      `Hello, I would like to contact Olappamanna Bhagavathy Charitable Trust.\n\n` +
      `*Name:* ${f.name}\n` +
      `*Email:* ${f.mail}\n` +
      `*Message:* ${f.msg}`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = url; // fallback if popup is blocked

    setF({ name: "", mail: "", msg: "" }); // clear the form
  };

  const copy = (k, v) => {
    navigator.clipboard?.writeText(v);
    setCopied(k);
    setTimeout(() => setCopied(""), 1500);
  };

  const b = trust.bank;
  const rows = [
    ["acc", c.acc, b.acc],
    ["ifsc", c.ifsc, b.ifsc],
    ["bank", c.bank, b.name],
    ["branch", c.branch, b.branch],
  ];

  // 80G tax exemption note (shown near both donation areas)
  const TaxNote = () => (
    <div className="bct-tax">
      <FaFileInvoice />
      <p>{x.tax}</p>
    </div>
  );

  // WhatsApp link for sending the donation screenshot
  const waText = encodeURIComponent(
    "Hello, I have made a donation to Olappamanna Bhagavathy Charitable Trust. Sharing the payment screenshot."
  );
  const waLink = `https://wa.me/${WA_NUMBER}?text=${waText}`;

  // Opens the UPI app directly on mobile
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&cu=INR`;

  return (
    <>
      <PageHero image="/assets/trust20.jpeg" title={c.title} sub={c.sub} />

      <section className="bct-sec">
        <div className="bct-wrap">
          <Stagger className="bct-cards bct-cards-3" step={140}>
            <article className="bct-card">
              <span className="bct-card-ico"><FaPhoneAlt /></span>
              <h3>{c.phone}</h3>
              <p><a href={`tel:${trust.phone}`}>{trust.phoneShow}</a></p>
            </article>
            <article className="bct-card">
              <span className="bct-card-ico"><FaEnvelope /></span>
              <h3>{c.email}</h3>
              <p><a href={`mailto:${trust.email}`}>{trust.email}</a></p>
            </article>
            <article className="bct-card">
              <span className="bct-card-ico"><FaMapMarkerAlt /></span>
              <h3>{c.addr}</h3>
              <p>{t.address}</p>
            </article>
          </Stagger>
        </div>
      </section>

      <section className="bct-sec bct-sec-tint">
        <div className="bct-wrap bct-split">
          <Reveal>
            <form className="bct-form" onSubmit={send}>
              <input required placeholder={c.name} value={f.name} onChange={set("name")} />
              <input required type="email" placeholder={c.mail} value={f.mail} onChange={set("mail")} />
              <textarea required rows="5" placeholder={c.msg} value={f.msg} onChange={set("msg")} />
              <button className="bct-btn bct-btn-green" type="submit">
                <FaWhatsapp style={{ marginRight: 8, verticalAlign: "-2px" }} />
                {c.send}
              </button>
            </form>
          </Reveal>

          <div>
            <AnimText as="h2" text={c.donTitle} className="bct-h2" step={90} />
            <AnimText text={c.donText} className="bct-lead" step={40} />
            <Reveal>
              <TaxNote />
            </Reveal>
            <Stagger className="bct-bank" step={120}>
              {rows.map(([k, label, val]) => (
                <div key={k} className="bct-bank-row">
                  <FaUniversity />
                  <span><small>{label}</small><b>{val}</b></span>
                  <button type="button" onClick={() => copy(k, val)} aria-label={c.copy}>
                    {copied === k ? <FaCheck /> : <FaRegCopy />}
                  </button>
                </div>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* ---------- UPI / QR donation ---------- */}
      <section className="bct-sec">
        <div className="bct-wrap">
          <Reveal>
            <div className="bct-qr">
              <div className="bct-qr-img">
                <img src="/assets/qr.jpg" alt={`${UPI_NAME} ${x.qrAlt}`} loading="lazy" />
              </div>

              <div className="bct-qr-info">
                <h2 className="bct-h2">
                  <FaQrcode style={{ marginRight: 10, verticalAlign: "-3px" }} />
                  {x.qrTitle}
                </h2>
                <p className="bct-body">{x.qrText}</p>

                <TaxNote />

                <div className="bct-bank">
                  <div className="bct-bank-row">
                    <FaQrcode />
                    <span><small>{x.upi}</small><b>{UPI_ID}</b></span>
                    <button type="button" onClick={() => copy("upi", UPI_ID)} aria-label={c.copy}>
                      {copied === "upi" ? <FaCheck /> : <FaRegCopy />}
                    </button>
                  </div>
                </div>

                <a className="bct-btn bct-btn-gold bct-qr-pay" href={upiLink}>
                  {x.qrPay}
                </a>

                <div className="bct-qr-note">
                  <FaWhatsapp />
                  <p>{x.qrNote}</p>
                </div>

                <a className="bct-btn bct-btn-green" href={waLink} target="_blank" rel="noopener noreferrer">
                  <FaWhatsapp style={{ marginRight: 8, verticalAlign: "-2px" }} />
                  {x.qrWa}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}