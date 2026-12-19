"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PHOTO_HERO_ROUTES = new Set(["/", "/about", "/blog", "/contact"]);

/**
 * Re-initializes the site's visual behaviors (loader, reveals, counters,
 * accordions, sliders, marquees, hero video playlist, showcase, portfolio
 * tabs, services stack, SEO swiper, and careers filters/reels) cleanly on
 * every route transition in Next.js App Router.
 */
export default function SiteEnhancements() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasIO = "IntersectionObserver" in window;
    const cleanups = [];

    // Body class for photo hero pages
    document.body.classList.toggle("has-photo-hero", PHOTO_HERO_ROUTES.has(pathname));

    // Hero reveal
    requestAnimationFrame(() => root.classList.add("is-loaded"));

    // Disabled placeholder links
    const onPlaceholderClick = (e) => {
      if (e.target.closest('a[aria-disabled="true"]')) e.preventDefault();
    };
    document.addEventListener("click", onPlaceholderClick);
    cleanups.push(() => document.removeEventListener("click", onPlaceholderClick));

    // FAQ & Careers accordions
    document.querySelectorAll(".accordion").forEach((accordion) => {
      if (accordion.dataset.accInit) return;
      accordion.dataset.accInit = "1";
      const single = accordion.getAttribute("data-accordion") === "single";
      const triggers = Array.from(accordion.querySelectorAll(".accordion__trigger"));
      const setState = (trigger, open) => {
        const panel = document.getElementById(trigger.getAttribute("aria-controls"));
        if (!panel) return;
        trigger.setAttribute("aria-expanded", String(open));
        panel.classList.toggle("is-open", open);
        if (open) panel.removeAttribute("inert");
        else panel.setAttribute("inert", "");
      };
      triggers.forEach((trigger) => {
        setState(trigger, trigger.getAttribute("aria-expanded") === "true");
        trigger.addEventListener("click", () => {
          const willOpen = trigger.getAttribute("aria-expanded") !== "true";
          if (single && willOpen) triggers.forEach((o) => { if (o !== trigger) setState(o, false); });
          setState(trigger, willOpen);
        });
      });
    });

    // Auto scroll reveal
    const AUTO_SELECTORS = [
      "main .section-head > *", "main .eyebrow", "main .h2", "main .lead",
      "main .service-card", "main .quote-card", "main .plan", "main .value",
      "main .mv-card", "main .feature", "main .approach-card", "main .stat",
      "main .stats-band__card > *", "main .process__step", "main .post-card",
      "main .contact-item", "main .office", "main .rank-list > li",
      "main .web-project", "main .insta-phone", "main .client-marquee",
      "main .logo-marquee", "main figure", "main .btn-group",
      ".footer-enquiry .enquiry-card", ".site-footer .footer-grid > *"
    ].join(",");

    const gridParents = [];
    document.querySelectorAll(AUTO_SELECTORS).forEach((el) => {
      if (el.hasAttribute("data-reveal") || el.closest("[data-reveal], .hero, .page-hero, [aria-hidden='true'], .nav__menu, dialog, [data-marquee], .team-strip, .svc-stack")) return;
      el.setAttribute("data-reveal", "");
      el.setAttribute("data-reveal-auto", "");
      const parent = el.parentElement;
      if (parent && !gridParents.includes(parent) && !parent.hasAttribute("data-stagger")) gridParents.push(parent);
    });
    gridParents.forEach((parent) => {
      const kids = Array.from(parent.children).filter((c) => c.hasAttribute("data-reveal-auto"));
      if (kids.length < 2) return;
      kids.forEach((el, i) => el.style.setProperty("--reveal-delay", Math.min(i * 0.1, 0.5).toFixed(2) + "s"));
    });

    document.querySelectorAll("[data-stagger]").forEach((group) => {
      const step = parseFloat(group.getAttribute("data-stagger")) || 0.08;
      group.querySelectorAll("[data-reveal]").forEach((el, i) => {
        el.style.setProperty("--reveal-delay", (i * step).toFixed(2) + "s");
      });
    });

    const revealables = document.querySelectorAll("[data-reveal], .process");
    if (reduceMotion || !hasIO) {
      revealables.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
      );
      revealables.forEach((el) => observer.observe(el));
      cleanups.push(() => observer.disconnect());
    }

    // Marquees
    document.querySelectorAll("[data-marquee]").forEach((track) => {
      if (track.dataset.marqueeInit) return;
      track.dataset.marqueeInit = "1";
      Array.from(track.children).forEach((child) => {
        const clone = child.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.querySelectorAll("a, button").forEach((el) => el.setAttribute("tabindex", "-1"));
        track.appendChild(clone);
      });
    });

    // Counters
    const animateCount = (el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = "1";
      const target = parseFloat(el.getAttribute("data-count"));
      if (Number.isNaN(target)) return;
      const suffix = el.getAttribute("data-suffix") || "";
      const decimals = (String(target).split(".")[1] || "").length;
      const render = (val) => {
        el.textContent = val.toFixed(decimals);
        if (suffix) {
          const s = document.createElement("span");
          s.className = "stat__suffix";
          s.textContent = suffix;
          el.appendChild(s);
        }
      };
      if (reduceMotion) return render(target);
      const duration = 1400;
      let start = null;
      const frame = (ts) => {
        if (start === null) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        render(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    const counters = document.querySelectorAll("[data-count]");
    if (counters.length) {
      if (!hasIO) counters.forEach(animateCount);
      else {
        const cObs = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              animateCount(entry.target);
              obs.unobserve(entry.target);
            });
          },
          { threshold: 0.6 }
        );
        counters.forEach((el) => cObs.observe(el));
        cleanups.push(() => cObs.disconnect());
      }
    }

    // Hero video toggle + playlist
    const video = document.querySelector(".hero-video");
    const vToggle = document.querySelector(".hero-video__toggle");
    if (video && !video.dataset.heroInit) {
      video.dataset.heroInit = "1";
      const setVState = (paused) => {
        if (!vToggle) return;
        vToggle.classList.toggle("is-paused", paused);
        vToggle.setAttribute("aria-label", paused ? "Play background video" : "Pause background video");
      };
      if (reduceMotion) {
        video.removeAttribute("autoplay");
        video.pause();
        setVState(true);
      } else {
        const p = video.play();
        if (p?.catch) p.catch(() => setVState(true));
      }
      if (vToggle) {
        vToggle.addEventListener("click", () => {
          if (video.paused) { video.play(); setVState(false); }
          else { video.pause(); setVState(true); }
        });
      }
      if (video.dataset.playlist) {
        const list = video.dataset.playlist.split(",");
        let i = 0;
        video.addEventListener("ended", () => {
          i = (i + 1) % list.length;
          video.src = list[i];
          video.play().catch(() => {});
        });
      }
    }

    // Hero crossfade slider
    document.querySelectorAll("[data-slider]").forEach((slider) => {
      if (slider.dataset.sliderInit) return;
      slider.dataset.sliderInit = "1";
      const slides = Array.from(slider.querySelectorAll(".hero-slide"));
      const dotsWrap = slider.querySelector(".hero-slider__dots");
      const toggle = slider.querySelector(".hero-slider__toggle");
      const prevBtn = slider.querySelector(".hero-slider__arrow--prev");
      const nextBtn = slider.querySelector(".hero-slider__arrow--next");
      const interval = parseInt(slider.getAttribute("data-interval"), 10) || 5000;
      if (slides.length < 2) return;
      let index = 0;
      let timer = null;
      let userPaused = reduceMotion;
      let hoverPaused = false;
      const dots = slides.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-slider__dot";
        dot.setAttribute("aria-label", `Show slide ${i + 1} of ${slides.length}`);
        dot.addEventListener("click", () => { go(i); start(); });
        dotsWrap?.appendChild(dot);
        return dot;
      });
      const go = (i) => {
        index = (i + slides.length) % slides.length;
        slides.forEach((s, n) => {
          const active = n === index;
          s.classList.toggle("is-active", active);
          s.setAttribute("aria-hidden", active ? "false" : "true");
          if (dots[n]) {
            dots[n].classList.toggle("is-active", active);
            if (active) dots[n].setAttribute("aria-current", "true");
            else dots[n].removeAttribute("aria-current");
          }
        });
      };
      const stop = () => { clearInterval(timer); timer = null; };
      const start = () => {
        stop();
        if (userPaused || hoverPaused || document.hidden) return;
        timer = setInterval(() => go(index + 1), interval);
      };
      toggle?.addEventListener("click", () => {
        userPaused = !userPaused;
        toggle.classList.toggle("is-paused", userPaused);
        start();
      });
      prevBtn?.addEventListener("click", () => { go(index - 1); start(); });
      nextBtn?.addEventListener("click", () => { go(index + 1); start(); });
      slider.addEventListener("mouseenter", () => { hoverPaused = true; stop(); });
      slider.addEventListener("mouseleave", () => { hoverPaused = false; start(); });
      go(0);
      start();
      cleanups.push(stop);
    });

    // Parallax
    const parallaxEls = [];
    if (!reduceMotion) {
      document.querySelectorAll(".hero-video, .hero-bg .hero-slider__track").forEach((el) => {
        if (!el.hasAttribute("data-parallax")) el.setAttribute("data-parallax", "0.3");
      });
      document.querySelectorAll("[data-parallax]").forEach((el) => {
        parallaxEls.push({ el, speed: parseFloat(el.getAttribute("data-parallax")) || 0.15 });
      });
    }
    if (parallaxEls.length) {
      let ticking = false;
      const runParallax = () => {
        ticking = false;
        const vh = window.innerHeight;
        parallaxEls.forEach((p) => {
          const host = p.el.parentElement || p.el;
          const r = host.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          let delta = r.top + r.height / 2 - vh / 2;
          if (p.el.matches(".hero-video, .hero-slider__track")) delta = r.top;
          p.el.style.transform = `translate3d(0,${(-delta * p.speed).toFixed(1)}px,0)`;
        });
      };
      const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(runParallax); } };
      window.addEventListener("scroll", req, { passive: true });
      window.addEventListener("resize", req);
      runParallax();
      cleanups.push(() => {
        window.removeEventListener("scroll", req);
        window.removeEventListener("resize", req);
      });
    }

    // Home: services stack
    const stack = document.querySelector("[data-svc-stack]");
    if (stack) {
      const cards = Array.from(stack.querySelectorAll(".svc-card"));
      const n = cards.length;
      stack.classList.add("is-live");
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const renderStack = () => {
        const r = stack.getBoundingClientRect();
        const run = r.height - window.innerHeight;
        const p = run > 0 ? clamp(-r.top / run, 0, 1) * n : n;
        const away = window.innerWidth * 1.1;
        cards.forEach((card, i) => {
          const side = i % 2 ? 1 : -1;
          const t = clamp(p - i, 0, 1);
          const e = 1 - Math.pow(1 - t, 3);
          const depth = clamp(p - i - 1, 0, 3);
          const x = side * (1 - e) * away;
          const y = (1 - e) * 60 - depth * 11;
          const rot = side * (1 - e) * 10;
          const scale = 1 - depth * 0.035;
          card.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        });
      };
      let q = false;
      const onScroll = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; renderStack(); }); } };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      renderStack();
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      });
    }

    // Home: service tabs + web previews
    document.querySelectorAll("[data-service-tabs]").forEach((list) => {
      if (list.dataset.tabsInit) return;
      list.dataset.tabsInit = "1";
      const tabs = Array.from(list.querySelectorAll("[role='tab']"));
      const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
      if (tabs.length < 2) { list.hidden = true; return; }
      const select = (i) => {
        tabs.forEach((tab, n) => {
          const active = n === i;
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", active ? "true" : "false");
          tab.tabIndex = active ? 0 : -1;
          if (panels[n]) {
            panels[n].hidden = !active;
            panels[n].classList.toggle("is-active", active);
          }
        });
      };
      tabs.forEach((tab, i) => tab.addEventListener("click", () => select(i)));
    });

    document.querySelectorAll("[data-webpreview]").forEach((block) => {
      if (block.dataset.wpInit) return;
      block.dataset.wpInit = "1";
      const tabs = Array.from(block.querySelectorAll("[data-webpreview-tab]"));
      const screens = Array.from(block.querySelectorAll(".browser__screen, .handset__screen"));
      const pathEl = block.querySelector("[data-webpreview-path]");
      if (tabs.length < 2) return;
      const select = (i) => {
        tabs.forEach((tab, n) => {
          const active = n === i;
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", active ? "true" : "false");
          tab.tabIndex = active ? 0 : -1;
        });
        screens.forEach((screen) => {
          Array.from(screen.querySelectorAll("[data-webpreview-shot]")).forEach((img, n) => {
            img.classList.toggle("is-active", n === i);
          });
        });
        if (pathEl) pathEl.textContent = tabs[i].getAttribute("data-path") || "";
      };
      tabs.forEach((tab, i) => tab.addEventListener("click", () => select(i)));
    });

    // Showcase carousel
    document.querySelectorAll("[data-showcase]").forEach((sc) => {
      if (sc.dataset.scInit) return;
      sc.dataset.scInit = "1";
      const clients = Array.from(sc.querySelectorAll("[data-showcase-client]"));
      const slides = Array.from(sc.querySelectorAll("[data-showcase-slide]"));
      const count = Math.min(clients.length, slides.length);
      if (!count) return;
      const dotsWrap = sc.querySelector("[data-showcase-dots]");
      const current = sc.querySelector("[data-showcase-current]");
      const total = sc.querySelector("[data-showcase-total]");
      const prevBtn = sc.querySelector("[data-showcase-prev]");
      const nextBtn = sc.querySelector("[data-showcase-next]");
      const toggle = sc.querySelector("[data-showcase-toggle]");
      const interval = parseInt(sc.getAttribute("data-interval"), 10) || 7000;
      const pad = (v) => (v < 10 ? "0" : "") + v;
      let index = 0;
      let userPaused = reduceMotion;
      let hovering = false;
      let inView = false;
      sc.style.setProperty("--showcase-interval", `${interval}ms`);
      if (total) total.textContent = pad(count);
      if (dotsWrap) dotsWrap.innerHTML = "";
      const dots = clients.slice(0, count).map((client, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "showcase__dot";
        dot.setAttribute("aria-label", `Show ${client.getAttribute("data-name") || `client ${i + 1}`}`);
        const bar = document.createElement("span");
        bar.className = "showcase__dot-bar";
        bar.setAttribute("aria-hidden", "true");
        dot.appendChild(bar);
        dot.addEventListener("click", () => go(i));
        dotsWrap?.appendChild(dot);
        return dot;
      });
      const go = (i) => {
        index = (i + count) % count;
        for (let n = 0; n < count; n++) {
          const active = n === index;
          clients[n].classList.toggle("is-active", active);
          slides[n].classList.toggle("is-active", active);
          clients[n].inert = !active;
          slides[n].inert = !active;
          dots[n].classList.toggle("is-active", active);
          if (active) dots[n].setAttribute("aria-current", "true");
          else dots[n].removeAttribute("aria-current");
        }
        if (current) current.textContent = pad(index + 1);
        const bar = dots[index]?.firstChild;
        if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      };
      const update = () => {
        sc.classList.toggle("is-auto", !userPaused && count > 1);
        sc.classList.toggle("is-held", hovering || !inView || document.hidden);
        if (toggle) toggle.classList.toggle("is-paused", userPaused);
      };
      dotsWrap?.addEventListener("animationend", (e) => {
        if (e.animationName === "showcase-progress") go(index + 1);
      });
      prevBtn?.addEventListener("click", () => go(index - 1));
      nextBtn?.addEventListener("click", () => go(index + 1));
      toggle?.addEventListener("click", () => { userPaused = !userPaused; go(index); update(); });
      sc.addEventListener("mouseenter", () => { hovering = true; update(); });
      sc.addEventListener("mouseleave", () => { hovering = false; update(); });
      if (hasIO) {
        const obs = new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
          update();
        }, { threshold: 0.25 });
        obs.observe(sc);
        cleanups.push(() => obs.disconnect());
      } else inView = true;
      go(0);
      update();
    });

    // SEO looping swiper
    document.querySelectorAll("[data-loop-swiper]").forEach((swiper) => {
      if (swiper.dataset.swiperInit) return;
      swiper.dataset.swiperInit = "1";
      const track = swiper.querySelector(".seo-swiper__track");
      if (!track) return;
      const real = Array.from(track.children);
      const n = real.length;
      if (n < 2) return;
      const cloneSlide = (s) => {
        const c = s.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        c.inert = true;
        return c;
      };
      real.forEach((s) => track.appendChild(cloneSlide(s)));
      real.slice().reverse().forEach((s) => track.insertBefore(cloneSlide(s), track.firstChild));
      const slides = Array.from(track.children);
      const dotsBox = swiper.nextElementSibling?.classList.contains("seo-swiper__dots")
        ? swiper.nextElementSibling
        : null;
      if (dotsBox) dotsBox.innerHTML = "";
      const dots = real.map((_, k) => {
        if (!dotsBox) return null;
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Show result ${k + 1}`);
        b.addEventListener("click", () => { wrap(); go(n + k); restart(); });
        dotsBox.appendChild(b);
        return b;
      });
      let i = n;
      let base = 0;
      const alignStart = swiper.dataset.align === "start";
      const offset = (k) => {
        const s = slides[k];
        return alignStart ? s.offsetLeft : s.offsetLeft + s.offsetWidth / 2 - swiper.clientWidth / 2;
      };
      const place = (x, anim) => {
        track.style.transition = anim ? "" : "none";
        track.style.transform = `translate3d(${-x}px,0,0)`;
      };
      const go = (k, anim = true) => {
        i = k;
        base = offset(i);
        place(base, anim);
        slides.forEach((s, j) => s.classList.toggle("is-active", j === i));
        const r = (((i - n) % n) + n) % n;
        dots.forEach((d, j) => d?.setAttribute("aria-current", j === r ? "true" : "false"));
      };
      const wrap = () => {
        if (i >= 2 * n || i < n) {
          go(i >= 2 * n ? i - n : i + n, false);
          void track.offsetWidth;
        }
      };
      track.addEventListener("transitionend", (e) => { if (e.target === track) wrap(); });
      let timer = null;
      const stop = () => { clearInterval(timer); timer = null; };
      const restart = () => {
        stop();
        if (reduceMotion || swiper.matches(":hover")) return;
        timer = setInterval(() => { if (!document.hidden && swiper.offsetWidth) { wrap(); go(i + 1); } }, 3500);
      };
      swiper.addEventListener("mouseenter", stop);
      swiper.addEventListener("mouseleave", restart);
      const ro = new ResizeObserver(() => go(i, false));
      ro.observe(swiper);
      go(i, false);
      restart();
      cleanups.push(() => { stop(); ro.disconnect(); });
    });

    // Careers filters & apply buttons & reels carousel
    const filterGroup = document.querySelector("[data-role-filters]");
    if (filterGroup && !filterGroup.dataset.cfInit) {
      filterGroup.dataset.cfInit = "1";
      const jobs = document.querySelectorAll(".jobs .job");
      filterGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-filter]");
        if (!btn) return;
        const f = btn.getAttribute("data-filter");
        filterGroup.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        jobs.forEach((job) => { job.hidden = f !== "all" && job.getAttribute("data-cat") !== f; });
      });
    }

    document.querySelectorAll("[data-apply-role]").forEach((link) => {
      if (link.dataset.arInit) return;
      link.dataset.arInit = "1";
      link.addEventListener("click", () => {
        const select = document.querySelector('#apply select[name="service"]');
        if (!select) return;
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
        setter?.call(select, link.getAttribute("data-apply-role") || "");
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });

    const carousel = document.querySelector("[data-reels-carousel]");
    if (carousel && !carousel.dataset.rcInit) {
      carousel.dataset.rcInit = "1";
      const cards = Array.from(carousel.querySelectorAll("[data-reel-index]"));
      const dots = Array.from(carousel.querySelectorAll("[data-reels-dot]"));
      const counter = document.querySelector("[data-reels-counter]");
      const prevBtn = carousel.querySelector("[data-reels-prev]");
      const nextBtn = carousel.querySelector("[data-reels-next]");
      const toggleBtn = carousel.querySelector("[data-reels-toggle]");
      const total = cards.length;
      if (total) {
        const duration = parseInt(carousel.getAttribute("data-interval"), 10) || 5000;
        let active = 0;
        let paused = reduceMotion;
        let timer = null;
        carousel.style.setProperty("--reel-duration", `${duration}ms`);
        const relSlot = (idx, center) => {
          let diff = (idx - center + total) % total;
          if (diff > Math.floor(total / 2)) diff -= total;
          return diff;
        };
        const render = () => {
          cards.forEach((card, i) => {
            const slot = relSlot(i, active);
            const isCenter = slot === 0;
            card.setAttribute("data-slot", String(slot));
            card.classList.toggle("is-active", isCenter);
            card.classList.remove("is-playing");
            if (isCenter && !paused) { void card.offsetWidth; card.classList.add("is-playing"); }
            const vid = card.querySelector("video");
            if (vid) {
              if (isCenter) { vid.currentTime = 0; vid.play().catch(() => {}); }
              else vid.pause();
            }
          });
          dots.forEach((d, i) => {
            d.classList.toggle("is-active", i === active);
            d.setAttribute("aria-selected", String(i === active));
          });
          if (counter) counter.textContent = `${String(active + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        };
        const schedule = () => {
          clearTimeout(timer);
          if (paused) return;
          timer = setTimeout(() => { active = (active + 1) % total; render(); schedule(); }, duration);
        };
        cards.forEach((c, i) => c.addEventListener("click", () => { if (i !== active) { active = i; render(); schedule(); } }));
        dots.forEach((d, i) => d.addEventListener("click", () => { active = i; render(); schedule(); }));
        prevBtn?.addEventListener("click", () => { active = (active - 1 + total) % total; render(); schedule(); });
        nextBtn?.addEventListener("click", () => { active = (active + 1) % total; render(); schedule(); });
        toggleBtn?.addEventListener("click", () => {
          paused = !paused;
          carousel.classList.toggle("is-paused", paused);
          toggleBtn.setAttribute("aria-pressed", String(paused));
          toggleBtn.textContent = paused ? "Play" : "Pause";
          render();
          schedule();
        });
        render();
        schedule();
        cleanups.push(() => clearTimeout(timer));
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  return null;
}

