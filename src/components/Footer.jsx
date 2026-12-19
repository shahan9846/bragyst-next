"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const year = new Date().getFullYear();
  const showEnquiryBand = pathname !== "/contact";
  const isWhiteBand = pathname === "/careers";

  return (
    <>
      {showEnquiryBand && (
        <section
          className={`footer-enquiry ${isWhiteBand ? "on-white" : "on-cream"}`}
          aria-labelledby="footer-enquiry-title"
        >
          <div className="container">
            <div className="enquiry-card enquiry-card--compact" data-reveal>
              <div className="enquiry-card__content">
                <h2 className="enquiry-card__title" id="footer-enquiry-title">
                  Ready to grow your brand?
                </h2>
                <p>Tell us about your goals and we&apos;ll get back to you with ideas.</p>
              </div>
              <div className="btn-group enquiry-card__actions">
                <Link className="btn btn--primary" href="/contact">
                  Contact us{" "}
                  <span className="btn__icon">
                    <svg className="icon" aria-hidden="true">
                      <use href="#i-arrow-up-right" />
                    </svg>
                  </span>
                </Link>
                <a
                  className="btn btn--ghost enquiry-card__wa"
                  href="https://wa.me/97474010088?text=Hi%2C%20I%27m%20interested%20in%20your%20services.%20Please%20share%20more%20details."
                  target="_blank"
                  rel="noopener"
                >
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-whatsapp" />
                  </svg>{" "}
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link href="/" aria-label="Bragyst — home">
                <img
                  src="/assets/logos/bragyst-logo-orange.png"
                  alt="Bragyst"
                  width={135}
                  height={42}
                  loading="lazy"
                />
              </Link>
              <p>
                Bragyst is a digital marketing agency in Doha, Qatar, planning and running social media, search, paid
                ads and websites for businesses in Qatar and the GCC.
              </p>
              <div className="socials">
                <a
                  className="social-link"
                  href="https://www.instagram.com/bragyst_"
                  target="_blank"
                  rel="noopener"
                  aria-label="Bragyst on Instagram"
                >
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-instagram" />
                  </svg>
                </a>
                <a
                  className="social-link"
                  href="https://www.facebook.com/bragyst"
                  target="_blank"
                  rel="noopener"
                  aria-label="Bragyst on Facebook"
                >
                  <svg className="icon" aria-hidden="true">
                    <use href="#i-facebook" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h2>Explore</h2>
              <ul>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/about">Our Story</Link>
                </li>
                <li>
                  <Link href="/about#our-team">Our Team</Link>
                </li>
                <li>
                  <Link href="/careers">Careers</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                <li>
                  <Link href="/contact">Contact</Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h2>Services</h2>
              <ul>
                <li>
                  <Link href="/performance-marketing">Performance Marketing</Link>
                </li>
                <li>
                  <Link href="/social-media-marketing">Social Media Marketing</Link>
                </li>
                <li>
                  <Link href="/seo">Search Engine Optimization</Link>
                </li>
                <li>
                  <Link href="/personal-branding">Personal Branding</Link>
                </li>
                <li>
                  <Link href="/web-design-development">Web Design &amp; Development</Link>
                </li>
                <li>
                  <Link href="/ecommerce-marketing">E-commerce Marketing</Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h2>Get in touch</h2>
              <ul className="footer-contact">
                <li>
                  <small>Email</small>
                  <a href="mailto:info@bragyst.com">info@bragyst.com</a>
                </li>
                <li>
                  <small>Qatar</small>
                  <a href="tel:+97474010088">+974 7401 0088</a>
                </li>
                <li>
                  <small>India</small>
                  <a href="tel:+918891889103">+91 8891 8891 03</a>
                </li>
                <li>
                  <small>Doha office</small>
                  <address>Office 3203, Floor 32, Palm Tower B, Doha, Qatar</address>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {year} Bragyst. All rights reserved.</p>
            <ul>
              <li>
                <a href="#" aria-disabled="true" title="Coming soon" onClick={(e) => e.preventDefault()}>
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" aria-disabled="true" title="Coming soon" onClick={(e) => e.preventDefault()}>
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}

