/* merce® — interactions */
const WHATSAPP_NUMBER = "559985576539";
const WHATSAPP_MESSAGE = "Olá! Conheci a merce pelo site e gostaria de conversar sobre um projeto.";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

for (const id of ["whatsapp-cta", "whatsapp-float"]) {
  const link = document.getElementById(id);
  if (link) link.href = whatsappUrl;
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const intro = document.getElementById("intro-screen");
const finishIntro = () => window.setTimeout(() => intro?.classList.add("is-hidden"), 1150);
if (intro) {
  if (reduceMotion) intro.classList.add("is-hidden");
  else if (document.readyState === "complete") finishIntro();
  else window.addEventListener("load", finishIntro, { once: true });
  window.setTimeout(() => intro?.classList.add("is-hidden"), 2400);
}

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Abrir menu");
}));

// Reveal sequencial com fallback para navegadores sem IntersectionObserver.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 4, 3) * 75}ms`;
    revealObserver.observe(el);
  });
} else {
  revealItems.forEach(el => el.classList.add("visible"));
}

// Header compacto e indicador de progresso de leitura.
const header = document.querySelector(".site-header");
let scrollTicking = false;
const updateScrollState = () => {
  const y = window.scrollY || 0;
  header?.classList.toggle("is-scrolled", y > 28);
  scrollTicking = false;
};
window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollState);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollState();

// Aura discreta que acompanha o ponteiro em telas com mouse.
const aura = document.querySelector(".cursor-aura");
if (aura && matchMedia("(pointer: fine)").matches && !reduceMotion) {
  window.addEventListener("pointermove", event => {
    aura.style.left = `${event.clientX}px`;
    aura.style.top = `${event.clientY}px`;
    document.body.classList.add("pointer-active");
  }, { passive: true });
  document.addEventListener("pointerleave", () => document.body.classList.remove("pointer-active"));
}

// Botões magnéticos: deslocamento pequeno, sem interferir no clique.
if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".magnetic").forEach(el => {
    el.addEventListener("pointermove", event => {
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate(${dx * 0.09}px, ${dy * 0.13 - 2}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// Tilt do núcleo da marca e dos cards de projeto.
if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll("[data-tilt], .project-preview").forEach(el => {
    el.addEventListener("pointermove", event => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * (el.matches("[data-tilt]") ? 13 : 5);
      const rotateX = (0.5 - y) * (el.matches("[data-tilt]") ? 13 : 5);
      if (el.matches(".project-preview")) {
        el.style.setProperty("--pointer-x", `${x * 100}%`);
        el.style.setProperty("--pointer-y", `${y * 100}%`);
        el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      } else {
        el.style.transform = `rotate(-5deg) perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
      el.style.removeProperty("--pointer-x");
      el.style.removeProperty("--pointer-y");
    });
  });
}

// Partículas ambientes em canvas: leves, sem dependências externas.
const canvas = document.getElementById("ambient-canvas");
const ctx = canvas?.getContext("2d", { alpha: true });
if (canvas && ctx && !reduceMotion) {
  let width = 0, height = 0, particles = [], raf = 0;
  const pointer = { x: -1000, y: -1000 };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(54, Math.max(22, Math.round(width / 25)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.35 + .35,
      vx: (Math.random() - .5) * .16, vy: (Math.random() - .5) * .16,
      alpha: Math.random() * .34 + .1
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      if (dx * dx + dy * dy < 15000) { p.x += dx * .0008; p.y += dy * .0008; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(190,158,255,${p.alpha})`; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], ox = p.x - q.x, oy = p.y - q.y;
        const distance = Math.sqrt(ox * ox + oy * oy);
        if (distance < 105) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(167,123,255,${(1 - distance / 105) * .075})`;
          ctx.lineWidth = .7; ctx.stroke();
        }
      }
    }
    raf = requestAnimationFrame(draw);
  };
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!raf) draw();
  });
  resize(); draw();
}

// Portfolio previews: the designed fallback remains visible if iframe embedding is blocked.
document.querySelectorAll(".project-preview iframe").forEach(frame => {
  frame.addEventListener("load", () => frame.closest(".project-preview")?.classList.add("is-loaded"), { once: true });
  frame.addEventListener("error", () => frame.closest(".project-preview")?.classList.remove("is-loaded"));
});
