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

  // Fade sections into view as visitors scroll.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("in-view"));
  }
})();
