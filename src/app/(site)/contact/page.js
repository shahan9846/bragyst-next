import EnquiryForm from "@/components/EnquiryForm";

export const metadata = {
  title: "Contact Bragyst | Let's Talk About Your Growth",
  description:
    "Contact Bragyst in Doha, Qatar or Calicut, India. Tell us about your business goals and we'll get back to you with clear ideas for growth.",
};

export default function ContactPage() {
  return (
    <section className="section page-top on-white" id="enquiry" aria-labelledby="enquiry-title">
      <div className="container contact-page">
        <div className="contact-page__info">
          <div data-reveal>
            <p className="eyebrow">Get in touch</p>
            <h1 className="h2" id="enquiry-title">
              Tell us about your goals.
            </h1>
            <p className="lead" style={{ marginTop: "var(--sp-4)" }}>
              Share a few details about your business and what you&apos;d like to achieve. The more we know, the more
              useful our first conversation will be.
            </p>
          </div>
          <aside className="info-panel" aria-label="Contact details">
            <div className="info-card on-cream" data-reveal>
              <h3>Contact details</h3>
              <ul className="contact-list">
                <li className="contact-item">
                  <span className="contact-item__icon">
                    <svg className="icon" aria-hidden="true">
                      <use href="#i-mail" />
                    </svg>
                  </span>
                  <span>
                    <span className="contact-item__label">Email</span>
                    <span className="contact-item__value">
                      <a href="mailto:info@bragyst.com">info@bragyst.com</a>
                    </span>
                  </span>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon">
                    <svg className="icon" aria-hidden="true">
                      <use href="#i-phone" />
                    </svg>
                  </span>
                  <span>
                    <span className="contact-item__label">Qatar</span>
                    <span className="contact-item__value">
                      <a href="tel:+97474010088">+974 7401 0088</a>
                    </span>
                  </span>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon">
                    <svg className="icon" aria-hidden="true">
                      <use href="#i-phone" />
                    </svg>
                  </span>
                  <span>
                    <span className="contact-item__label">India</span>
                    <span className="contact-item__value">
                      <a href="tel:+918891889103">+91 8891 8891 03</a>
                    </span>
                  </span>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon">
                    <svg className="icon" aria-hidden="true">
                      <use href="#i-phone" />
                    </svg>
                  </span>
                  <span>
                    <span className="contact-item__label">UAE</span>
                    <span className="contact-item__value">
                      <a href="tel:+971562056755">+971 56 205 6755</a>
                    </span>
                  </span>
                </li>
              </ul>
            </div>

            <div className="info-card" data-reveal>
              <h3>Our offices</h3>
              <div className="office">
                <strong>
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-pin" />
                  </svg>{" "}
                  Doha, Qatar
                </strong>
                <p>Office No. 3203, Floor 32, Palm Tower B, Doha, Qatar</p>
              </div>
              <div className="office">
                <strong>
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-pin" />
                  </svg>{" "}
                  Calicut, India
                </strong>
                <p>HiLITE Business Park, Calicut, Kerala, India</p>
              </div>
            </div>
          </aside>
        </div>

        <div data-reveal>
          <EnquiryForm source="contact" idPrefix="f" title="Tell us about your project" submitLabel="Send enquiry" />
        </div>
      </div>

      <div className="container">
        <div className="map-embed map-embed--wide" data-reveal>
          <iframe
            title="Map showing the Bragyst office at Palm Tower B, Doha"
            src="https://www.google.com/maps?q=Palm%20Tower%20B%2C%20West%20Bay%2C%20Doha%2C%20Qatar&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

