document.documentElement.classList.add("has-js");

document.addEventListener("DOMContentLoaded", () => {
  const CONTACT = {
    name: "Шамаева Наталья",
    title: "Риэлтор",
    phoneRaw: "+79204091422",
    phoneDisplay: "+7 920 409-14-22",
    email: "schamaeva.nat@yandex.ru",
    telegram: "https://t.me/natalya_shamaeva",
    max: "https://max.ru/natalya_shamaeva",
    vk: "https://vk.com/shamaevanatalia",
    note: "Я сопровождаю сделки с недвижимостью: дома, квартиры, участки, вторичка и новостройки. Помогаю с юридической проверкой и ипотекой.",
  };

  const header = document.querySelector("[data-header]");
  const nav = document.querySelector("#primary-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = Array.from(document.querySelectorAll(".primary-nav a[href^='#']"));

  const setHeaderState = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  const closeMenu = () => {
    nav?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "Открыть меню");
    document.body.classList.remove("nav-open");
  };

  navToggle?.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
    nav?.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const clickedInsideHeader = target.closest(".site-header");
    if (!clickedInsideHeader && nav?.classList.contains("is-open")) {
      closeMenu();
    }
  });

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-38% 0px -54% 0px", threshold: 0.01 },
    );

    sections.forEach((section) => activeObserver.observe(section));
  }

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -80px 0px", threshold: 0.12 },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    });
  });

  const viewport = document.querySelector("[data-reviews-viewport]");
  const track = document.querySelector("[data-reviews-track]");
  const prevButton = document.querySelector("[data-review-prev]");
  const nextButton = document.querySelector("[data-review-next]");
  const dotsContainer = document.querySelector("[data-review-dots]");

  if (viewport && track && prevButton && nextButton && dotsContainer) {
    const cards = Array.from(track.children);

    const getGap = () => {
      const styles = window.getComputedStyle(track);
      return Number.parseFloat(styles.gap || styles.columnGap || "0") || 0;
    };

    const getStep = () => {
      const firstCard = cards[0];
      if (!firstCard) return viewport.clientWidth;
      return firstCard.getBoundingClientRect().width + getGap();
    };

    const getVisibleCount = () => {
      const step = getStep();
      if (!step) return 1;
      return Math.max(1, Math.floor((viewport.clientWidth + getGap()) / step));
    };

    const getPageCount = () => Math.max(1, cards.length - getVisibleCount() + 1);
    const getTargetLeft = (index) => {
      const card = cards[index];
      if (!card) return 0;
      return Math.max(0, card.offsetLeft - track.offsetLeft);
    };

    const getCurrentIndex = () => {
      const pageCount = getPageCount();
      const currentLeft = viewport.scrollLeft;
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      for (let index = 0; index < pageCount; index += 1) {
        const distance = Math.abs(getTargetLeft(index) - currentLeft);
        if (distance < closestDistance) {
          closestIndex = index;
          closestDistance = distance;
        }
      }

      return closestIndex;
    };

    const updateSliderState = () => {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth - 2;
      prevButton.disabled = viewport.scrollLeft <= 2;
      nextButton.disabled = viewport.scrollLeft >= maxScroll;

      const activeIndex = getCurrentIndex();
      Array.from(dotsContainer.children).forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeIndex);
      });
    };

    const scrollToIndex = (index) => {
      const safeIndex = Math.min(getPageCount() - 1, Math.max(0, index));
      viewport.scrollLeft = getTargetLeft(safeIndex);
      updateSliderState();
    };

    const buildDots = () => {
      const pageCount = getPageCount();
      dotsContainer.replaceChildren();

      for (let index = 0; index < pageCount; index += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Показать отзыв ${index + 1}`);
        dot.addEventListener("click", () => scrollToIndex(index));
        dotsContainer.append(dot);
      }

      updateSliderState();
    };

    prevButton.addEventListener("click", () => scrollToIndex(getCurrentIndex() - 1));
    nextButton.addEventListener("click", () => scrollToIndex(getCurrentIndex() + 1));
    viewport.addEventListener("scroll", updateSliderState, { passive: true });
    window.addEventListener("resize", () => {
      buildDots();
      scrollToIndex(Math.min(getCurrentIndex(), getPageCount() - 1));
    });

    buildDots();
  }

  const toVCardValue = (value) => String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const buildVCard = () =>
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Шамаева;Наталья;;;",
      `FN:${toVCardValue(CONTACT.name)}`,
      `TITLE:${toVCardValue(CONTACT.title)}`,
      `TEL;TYPE=CELL:${CONTACT.phoneRaw}`,
      `EMAIL:${CONTACT.email}`,
      `URL:${CONTACT.vk}`,
      `NOTE:${toVCardValue(CONTACT.note)}`,
      "END:VCARD",
    ].join("\r\n");

  const vCardHref = `data:text/vcard;charset=utf-8,${encodeURIComponent(buildVCard())}`;

  const downloadVCard = () => {
    const blob = new Blob([buildVCard()], { type: "text/vcard;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "natalya-shamaeva.vcf";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 600);
  };

  document.querySelectorAll("[data-vcard]").forEach((control) => {
    if (control instanceof HTMLAnchorElement) {
      control.href = vCardHref;
      control.download = "natalya-shamaeva.vcf";
      return;
    }

    control.addEventListener("click", downloadVCard);
  });

  const floatingCta = document.querySelector("[data-floating-cta]");
  const contactsSection = document.querySelector("#contacts");

  if (floatingCta && contactsSection) {
    const mobileQuery = window.matchMedia("(max-width: 760px)");
    let isNavigatingToContacts = false;

    const isContactsSectionVisible = () => {
      const rect = contactsSection.getBoundingClientRect();
      return rect.top < window.innerHeight - 80 && rect.bottom > 120;
    };

    const setFloatingCtaState = () => {
      const contactsVisible = isContactsSectionVisible();
      if (contactsVisible) {
        isNavigatingToContacts = false;
      }

      const shouldShow =
        mobileQuery.matches &&
        !contactsVisible &&
        !isNavigatingToContacts &&
        !document.body.classList.contains("nav-open");

      floatingCta.classList.toggle("is-visible", shouldShow);
    };

    window.addEventListener("scroll", setFloatingCtaState, { passive: true });
    window.addEventListener("load", setFloatingCtaState);
    window.addEventListener("resize", setFloatingCtaState);
    window.addEventListener("hashchange", setFloatingCtaState);
    floatingCta.addEventListener("click", () => floatingCta.classList.remove("is-visible"));
    document.querySelectorAll("a[href='#contacts']").forEach((link) => {
      link.addEventListener("click", () => {
        isNavigatingToContacts = true;
        floatingCta.classList.remove("is-visible");
        window.setTimeout(setFloatingCtaState, 0);
        window.setTimeout(() => {
          isNavigatingToContacts = false;
          setFloatingCtaState();
        }, 1600);
      });
    });
    navToggle?.addEventListener("click", () => window.setTimeout(setFloatingCtaState, 0));

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", setFloatingCtaState);
    } else {
      mobileQuery.addListener(setFloatingCtaState);
    }

    setFloatingCtaState();
  }

  document.querySelectorAll("[data-year]").forEach((item) => {
    item.textContent = String(new Date().getFullYear());
  });
});
