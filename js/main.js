/* ==========================================================================
   MAHANADI CONSTRUCTION & BUILDERS — INTERACTIVE ENGINE
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "mcb_lang";
  const WHATSAPP_NUMBER = "919827129218";
  const EMAIL_ADDRESS = "dikshit.dewangan99@gmail.com";

  function getSavedLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang");
    if (paramLang === "hi" || paramLang === "en") return paramLang;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "hi" || stored === "en") return stored;
    } catch (_) {}
    return "en";
  }

  function applyLanguage(lang) {
    const dict = (window.MCB_TRANSLATIONS && window.MCB_TRANSLATIONS[lang]) || {};
    document.documentElement.setAttribute("lang", lang);

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-lang-btn") === lang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function initLanguageSwitcher() {
    const initial = getSavedLang();
    applyLanguage(initial);

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-lang-btn");
        if (target === "en" || target === "hi") {
          applyLanguage(target);
        }
      });
    });
  }

  function initHeaderScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initMobileDrawer() {
    const drawer = document.getElementById("mobileDrawer");
    const openBtn = document.getElementById("menuOpenBtn");
    const closeBtn = document.getElementById("menuCloseBtn");
    if (!drawer || !openBtn || !closeBtn) return;

    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      openBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    openBtn.addEventListener("click", () => setOpen(true));
    closeBtn.addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initPortfolioFiltersAndLightbox() {
    const tabs = document.querySelectorAll("[data-filter]");
    const cards = Array.from(document.querySelectorAll("[data-category]"));
    const emptyPanels = document.querySelectorAll("[data-empty-for]");

    function filterGallery(filter) {
      tabs.forEach((t) => {
        const active = t.getAttribute("data-filter") === filter;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        card.style.display = show ? "" : "none";
        if (show) visibleCount += 1;
      });

      emptyPanels.forEach((panel) => {
        const targetCat = panel.getAttribute("data-empty-for");
        panel.style.display = filter === targetCat && visibleCount === 0 ? "block" : "none";
      });
    }

    if (tabs.length) {
      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          filterGallery(tab.getAttribute("data-filter"));
        });
      });

      const params = new URLSearchParams(window.location.search);
      const initialCat = params.get("category");
      if (initialCat) {
        filterGallery(initialCat);
      } else {
        filterGallery("all");
      }
    }

    // Lightbox setup (works on homepage preview & portfolio page)
    const lightbox = document.getElementById("galleryLightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCaption");
    const lbClose = document.getElementById("lightboxClose");
    const lbPrev = document.getElementById("lightboxPrev");
    const lbNext = document.getElementById("lightboxNext");
    const triggers = Array.from(document.querySelectorAll("[data-lightbox-src]"));

    if (!lightbox || !lbImg || !triggers.length) return;

    let currentIdx = 0;

    function getVisibleTriggers() {
      return triggers.filter((el) => {
        const card = el.closest("[data-category]");
        return !card || card.style.display !== "none";
      });
    }

    function openAt(triggerEl) {
      const visible = getVisibleTriggers();
      currentIdx = Math.max(0, visible.indexOf(triggerEl));
      renderLightbox(visible);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function renderLightbox(visibleList) {
      const list = visibleList || getVisibleTriggers();
      const item = list[currentIdx];
      if (!item) return;
      const src = item.getAttribute("data-lightbox-src");
      const capEl = item.closest(".gallery-card, .arch-photo-card")?.querySelector("[data-i18n]");
      const caption = capEl ? capEl.textContent : item.getAttribute("data-lightbox-alt") || "";
      lbImg.src = src;
      lbImg.alt = caption;
      if (lbCap) lbCap.textContent = caption;
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    function step(delta) {
      const list = getVisibleTriggers();
      if (!list.length) return;
      currentIdx = (currentIdx + delta + list.length) % list.length;
      renderLightbox(list);
    }

    triggers.forEach((el) => {
      el.addEventListener("click", () => openAt(el));
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => step(-1));
    if (lbNext) lbNext.addEventListener("click", () => step(1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  function initContactForm() {
    const form = document.getElementById("enquiryForm");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    const serviceSelect = document.getElementById("enqService");
    if (serviceParam && serviceSelect) {
      Array.from(serviceSelect.options).forEach((opt) => {
        if (opt.value === serviceParam) {
          serviceSelect.value = serviceParam;
        }
      });
    }

    const statusBox = document.getElementById("formStatus");
    const emailBtn = document.getElementById("sendEmailBtn");

    function getFormData() {
      return {
        name: (document.getElementById("enqName")?.value || "").trim(),
        phone: (document.getElementById("enqPhone")?.value || "").trim(),
        email: (document.getElementById("enqEmail")?.value || "").trim(),
        service: (document.getElementById("enqService")?.value || "").trim(),
        location: (document.getElementById("enqLocation")?.value || "").trim(),
        message: (document.getElementById("enqMessage")?.value || "").trim()
      };
    }

    function showStatus(key) {
      if (!statusBox) return;
      const lang = document.documentElement.getAttribute("lang") || "en";
      const dict = (window.MCB_TRANSLATIONS && window.MCB_TRANSLATIONS[lang]) || {};
      statusBox.textContent = dict[key] || key;
      statusBox.classList.add("is-visible");
    }

    function validate(data) {
      const digits = data.phone.replace(/\D/g, "");
      if (!data.name || digits.length < 10) {
        showStatus("form.errorMsg");
        return false;
      }
      return true;
    }

    function buildFormattedText(data) {
      return [
        "New Consultation Enquiry - Mahanadi Construction & Builders",
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email || "Not provided"}`,
        `Service Required: ${data.service}`,
        `Site Location: ${data.location || "Korba / Chhattisgarh"}`,
        `Details: ${data.message || "Requesting consultation."}`
      ].join("\n");
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = getFormData();
      if (!validate(data)) return;

      const text = encodeURIComponent(buildFormattedText(data));
      showStatus("form.successWa");
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
    });

    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        const data = getFormData();
        if (!validate(data)) return;

        const subject = encodeURIComponent(`Project Enquiry: ${data.service} - ${data.name}`);
        const body = encodeURIComponent(buildFormattedText(data));
        showStatus("form.successEmail");
        window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`;
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLanguageSwitcher();
    initHeaderScroll();
    initMobileDrawer();
    initScrollReveal();
    initPortfolioFiltersAndLightbox();
    initContactForm();
  });
})();
