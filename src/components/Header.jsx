"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const SERVICES = [
  { href: "/performance-marketing", title: "Performance Marketing", desc: "Paid search and social that brings in leads and sales." },
  { href: "/social-media-marketing", title: "Social Media Marketing", desc: "Content and campaigns that grow your audience." },
  { href: "/seo", title: "Search Engine Optimization", desc: "Rank higher on Google so customers find you." },
  { href: "/personal-branding", title: "Personal Branding", desc: "A strong, trusted online presence for leaders." },
  { href: "/web-design-development", title: "Web Design & Development", desc: "Fast, modern websites that turn visitors into enquiries." },
  { href: "/ecommerce-marketing", title: "E-commerce Marketing", desc: "More visitors, more orders and more repeat buyers." },
];

export default function Header() {
  const pathname = usePathname();
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(current);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMegaOpen(false);
    document.body.classList.remove("is-locked");
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("is-locked", menuOpen);
    return () => document.body.classList.remove("is-locked");
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (megaOpen) setMegaOpen(false);
        if (menuOpen) {
          setMenuOpen(false);
          toggleRef.current?.focus();
        }
      }
    };
    const onDocClick = (e) => {
      if (window.matchMedia("(max-width: 992px)").matches) return;
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    const mq = window.matchMedia("(max-width: 992px)");
    const onResize = (e) => {
      if (!e.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onDocClick);
    mq.addEventListener?.("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onDocClick);
      mq.removeEventListener?.("change", onResize);
    };
  }, [megaOpen, menuOpen]);

  function toggleTheme() {
    const root = document.documentElement;
    const next = theme === "light" ? "dark" : "light";
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", next);
    setTheme(next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#FFFFFF" : "#121110");
    try {
      localStorage.setItem("bragyst-theme", next);
    } catch {}
    setTimeout(() => root.classList.remove("theme-switching"), 400);
  }

  const isServiceActive = SERVICES.some((s) => pathname === s.href);

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " menu-open" : ""}`}
    >
      <div className="container nav">
        <Link className="nav__brand" href="/" aria-label="Bragyst — home">
          <img
            className="nav__logo nav__logo--color"
            src="/assets/logos/bragyst-logo-orange.png"
            alt="Bragyst"
            width={128}
            height={40}
          />
        </Link>

        <button
          className="theme-toggle"
          type="button"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={toggleTheme}
        >
          <svg className="theme-toggle__icon theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
          </svg>
          <svg className="theme-toggle__icon theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8z" />
          </svg>
        </button>

        <button
          ref={toggleRef}
          className="nav__toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="nav__toggle-bar" />
          <span className="nav__toggle-bar" />
        </button>

        <nav ref={menuRef} className={`nav__menu${menuOpen ? " is-open" : ""}`} id="site-menu" aria-label="Main">
          <ul className="nav__list">
            <li>
              <Link className="nav__link" href="/" aria-current={pathname === "/" ? "page" : undefined}>
                Home
              </Link>
            </li>
            <li>
              <Link className="nav__link" href="/about" aria-current={pathname === "/about" ? "page" : undefined}>
                About
              </Link>
            </li>
            <li
              className={`nav__item nav__item--mega${megaOpen ? " is-open" : ""}`}
              onMouseLeave={() => {
                if (!window.matchMedia("(max-width: 992px)").matches) setMegaOpen(false);
              }}
            >
              <a className="nav__link" aria-current={isServiceActive ? "page" : undefined}>
                Services
              </a>
              <button
                className="nav__sub-toggle"
                type="button"
                aria-expanded={megaOpen}
                aria-controls="mega-services"
                aria-label="Show all services"
                onClick={() => setMegaOpen((o) => !o)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className="mega" id="mega-services">
                <div className="container mega__inner">
                  <div className="mega__list-wrap">
                    <div className="mega__head">
                      <p className="eyebrow">All services</p>
                    </div>
                    <ul className="mega__list">
                      {SERVICES.map((svc) => (
                        <li key={svc.href}>
                          <Link className="mega__row" href={svc.href}>
                            <span className="mega__text">
                              <strong>{svc.title}</strong>
                              <small>{svc.desc}</small>
                            </span>
                            <span className="mega__go" aria-hidden="true">
                              <svg className="icon">
                                <use href="#i-arrow-up-right" />
                              </svg>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mega__creative">
                    <div className="mega__preview" aria-hidden="true">
                      <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&h=600&q=70" alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <img src="/assets/images/services/social-media-marketing.jpg" alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <img src="/assets/images/services/seo.jpg" alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <img src="/assets/images/services/personal-branding.jpg" alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <img src="/assets/images/services/web-design-development.jpg" alt="" width={800} height={600} loading="lazy" decoding="async" />
                      <img src="/assets/images/services/ecommerce-marketing.jpg" alt="" width={800} height={600} loading="lazy" decoding="async" />
                    </div>
                    <div className="mega__cta-box">
                      <div className="mega__proof">
                        <strong>Not sure where to start?</strong>
                        <small>150+ projects delivered across GCC &amp; India</small>
                      </div>
                      <Link className="btn btn--primary btn--sm" href="/contact">
                        Book a call{" "}
                        <span className="btn__icon">
                          <svg className="icon" aria-hidden="true">
                            <use href="#i-arrow-up-right" />
                          </svg>
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li>
              <Link className="nav__link" href="/careers" aria-current={pathname === "/careers" ? "page" : undefined}>
                Careers
              </Link>
            </li>
            <li>
              <Link
                className="nav__link"
                href="/blog"
                aria-current={pathname === "/blog" || pathname.startsWith("/blog/") ? "page" : undefined}
              >
                Blog
              </Link>
            </li>
            <li>
              <Link className="nav__link" href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>
                Contact
              </Link>
            </li>
          </ul>
          <Link className="btn btn--primary btn--sm nav__cta" href="/contact">
            Let&apos;s Talk{" "}
            <span className="btn__icon">
              <svg className="icon" aria-hidden="true">
                <use href="#i-arrow-up-right" />
              </svg>
            </span>
          </Link>
          <div className="nav__mobile-extra">
            <a href="mailto:info@bragyst.com">info@bragyst.com</a>
            <a href="tel:+97474010088">+974 7401 0088</a>
          </div>
        </nav>
      </div>
    </header>
  );
}

