(() => {
  "use strict";

  const cover = document.getElementById("invitationCover");
  const main = document.getElementById("mainInvitation");
  const openButton = document.getElementById("openInvitation");
  const sparkleLayer = document.getElementById("sparkleLayer");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function createSparkles() {
    if (reducedMotion) return;
    const count = window.innerWidth < 600 ? 38 : 70;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");
      particle.className = "sparkle";
      particle.style.left = `${35 + Math.random() * 30}%`;
      particle.style.top = `${35 + Math.random() * 30}%`;
      particle.style.setProperty("--dx", `${(Math.random() - .5) * window.innerWidth * .9}px`);
      particle.style.setProperty("--dy", `${(Math.random() - .5) * window.innerHeight * .9}px`);
      particle.style.animationDelay = `${Math.random() * .45}s`;
      sparkleLayer.appendChild(particle);
      particle.addEventListener("animationend", () => particle.remove(), { once: true });
    }
  }

  openButton.addEventListener("click", () => {
    createSparkles();
    main.inert = false;
    main.classList.add("visible");
    cover.classList.add("opened");
    initScrollAnimations();
    window.setTimeout(() => {
      cover.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      document.getElementById("home").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }, reducedMotion ? 0 : 450);
  });

  // Wedding date at midnight in India Standard Time (UTC+05:30).
  const weddingDate = new Date("2026-12-26T00:00:00+05:30").getTime();
  const countdown = document.getElementById("countdown");
  const celebrationMessage = document.getElementById("celebrationMessage");

  function updateCountdown() {
    const now = Date.now();
    const distance = weddingDate - now;
    if (distance <= 0) {
      countdown.classList.add("d-none");
      celebrationMessage.classList.remove("d-none");
      return;
    }
    document.getElementById("days").textContent = Math.floor(distance / 86400000);
    document.getElementById("hours").textContent = String(Math.floor((distance % 86400000) / 3600000)).padStart(2, "0");
    document.getElementById("minutes").textContent = String(Math.floor((distance % 3600000) / 60000)).padStart(2, "0");
    document.getElementById("seconds").textContent = String(Math.floor((distance % 60000) / 1000)).padStart(2, "0");
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Typewriter effect for the invitation message section.
  const quoteContainer = document.getElementById("invitationQuote");
  const typedTextEl = document.getElementById("invitationTypedText");
  const typingCursor = document.getElementById("typingCursor");
  const quoteText = quoteContainer ? quoteContainer.dataset.text || "" : "";
  let typingStarted = false;

  function startTypingAnimation() {
    if (!quoteContainer || !typedTextEl || typingStarted) return;
    typingStarted = true;

    if (reducedMotion) {
      typedTextEl.textContent = quoteText;
      if (typingCursor) typingCursor.classList.add("is-done");
      return;
    }

    let index = 0;
    const step = () => {
      index += 1;
      typedTextEl.textContent = quoteText.slice(0, index);
      if (index < quoteText.length) {
        const ch = quoteText[index - 1];
        const delay = ch === "," ? 160 : 42;
        window.setTimeout(step, delay);
      } else if (typingCursor) {
        window.setTimeout(() => typingCursor.classList.add("is-done"), 1100);
      }
    };
    window.setTimeout(step, 180);
  }

  // Reveal scroll-triggered sections, typing message, and wedding timeline once invitation is opened.
  let observersInitialized = false;
  const revealItems = document.querySelectorAll(".reveal");
  const timeline = document.getElementById("weddingTimeline");
  const timelineItems = document.querySelectorAll(".timeline-item");

  function revealAllImmediately() {
    revealItems.forEach(item => item.classList.add("in-view"));
    if (timeline) timeline.classList.add("timeline-active");
    timelineItems.forEach(item => item.classList.add("in-view"));
    if (quoteContainer && typedTextEl) {
      typedTextEl.textContent = quoteText;
      if (typingCursor) typingCursor.classList.add("is-done");
      typingStarted = true;
    }
  }

  function initScrollAnimations() {
    if (observersInitialized) return;
    observersInitialized = true;

    if (!("IntersectionObserver" in window) || reducedMotion) {
      revealAllImmediately();
      return;
    }

    if (window.AOS) {
      window.AOS.init({
        once: true,
        offset: 80,
        duration: 900,
        easing: "ease-out-cubic",
        disable: () => reducedMotion
      });
      window.setTimeout(() => window.AOS.refresh(), 500);
    }

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));

    if (quoteContainer) {
      const typingObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            startTypingAnimation();
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      typingObserver.observe(quoteContainer);
    }

    if (timeline) {
      const timelineObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            timeline.classList.add("timeline-active");
            timelineItems.forEach((item, idx) => {
              window.setTimeout(() => {
                item.classList.add("in-view");
              }, 220 + idx * 240);
            });
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.18 });
      timelineObserver.observe(timeline);
    }
  }

  if (reducedMotion) {
    revealAllImmediately();
  }
})();
