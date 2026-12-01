document.getElementById("year").textContent = new Date().getFullYear();

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
    menu.classList.toggle("is-open", !open);
  });
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      menu.classList.remove("is-open");
    });
  });

  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 });
  sections.forEach((section) => spy.observe(section));

  document.getElementById("copy-btn").addEventListener("click", async function () {
    const email = "alejoamu2@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      this.innerHTML = 'Correo copiado <i class="ri-check-line"></i>';
    } catch (err) {
      this.textContent = email;
    }
    setTimeout(() => {
      this.innerHTML = 'Copiar correo <i class="ri-file-copy-line"></i>';
    }, 2000);
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".offer-toggle");
    if (!button) return;
    const card = button.closest(".offer-card, .project-card");
    if (!card) return;
    const info = card.querySelector(".offer-info");
    if (!info) return;
    const isOpen = card.classList.contains("is-open");
    card.parentElement.querySelectorAll(".offer-card, .project-card").forEach((item) => {
      item.classList.remove("is-open");
      const panel = item.querySelector(".offer-info");
      const toggle = item.querySelector(".offer-toggle");
      if (panel) panel.style.height = "0px";
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
    if (!isOpen) {
      info.style.height = "auto";
      const height = info.scrollHeight + "px";
      info.style.height = "0px";
      requestAnimationFrame(() => { info.style.height = height; });
      card.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
    if (projectsSwiper) projectsSwiper.update();
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const projectsRoot = document.querySelector(".projects__swiper");
  let projectsSwiper = null;
  if (window.Swiper && projectsRoot) {
    const wrapper = projectsRoot.querySelector(".swiper-wrapper");
    const originals = [...wrapper.children];
    const count = originals.length;
    const middle = originals.map((slide) => slide.cloneNode(true));
    const tail = originals.map((slide) => {
      const clone = slide.cloneNode(true);
      clone.inert = true;
      clone.setAttribute("aria-hidden", "true");
      return clone;
    });
    originals.forEach((slide) => {
      slide.inert = true;
      slide.setAttribute("aria-hidden", "true");
    });
    middle.forEach((slide) => wrapper.appendChild(slide));
    tail.forEach((slide) => wrapper.appendChild(slide));

    const pagination = projectsRoot.querySelector(".swiper-pagination");
    pagination.replaceChildren();
    for (let index = 0; index < count; index += 1) {
      const bullet = document.createElement("button");
      bullet.type = "button";
      bullet.className = "swiper-pagination-bullet";
      bullet.setAttribute("aria-label", "Ir al proyecto " + (index + 1));
      bullet.addEventListener("click", () => {
        const real = ((projectsSwiper.activeIndex % count) + count) % count;
        projectsSwiper.slideTo(projectsSwiper.activeIndex + (index - real));
      });
      pagination.appendChild(bullet);
    }

    const markBullet = () => {
      const real = ((projectsSwiper.activeIndex % count) + count) % count;
      pagination.querySelectorAll(".swiper-pagination-bullet").forEach((bullet, index) => {
        const on = index === real;
        bullet.classList.toggle("swiper-pagination-bullet-active", on);
        if (on) bullet.setAttribute("aria-current", "true");
        else bullet.removeAttribute("aria-current");
      });
    };

    const settle = () => {
      const index = projectsSwiper.activeIndex;
      if (index < count || index >= count * 2) {
        const real = ((index % count) + count) % count;
        projectsSwiper.slideTo(count + real, 0, false);
      }
      markBullet();
    };

    projectsSwiper = new Swiper(projectsRoot, {
      centeredSlides: true,
      initialSlide: count,
      spaceBetween: 28,
      speed: 650,
      grabCursor: true,
      watchOverflow: true,
      slidesPerView: 1.12,
      threshold: 8,
      breakpoints: {
        860: { slidesPerView: 1.35, spaceBetween: 28 },
        1200: { slidesPerView: 1.55, spaceBetween: 32 }
      },
      autoplay: reduceMotion ? false : { delay: 4200, disableOnInteraction: true, pauseOnMouseEnter: true }
    });
    projectsSwiper.on("slideChangeTransitionEnd", settle);
    markBullet();
  }

  if (window.ScrollReveal && !reduceMotion) {
    const sr = ScrollReveal({ origin: "top", distance: "50px", duration: 1400, delay: 120 });
    sr.reveal(".section-head, .about-grid, .work-row, .offer-card, .contact-cols, .hero-copy, .comp-card", { interval: 80 });
    sr.reveal("#proyectos .section-head", { origin: "bottom" });
  }

  document.querySelectorAll("[data-work]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.work;
      document.querySelectorAll("[data-work]").forEach((item) => {
        const on = item === button;
        item.classList.toggle("is-active", on);
        item.setAttribute("aria-selected", String(on));
      });
      document.querySelectorAll("[data-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.panel !== name;
      });
    });
  });

  const sky = document.getElementById("sky");
  if (sky && !reduceMotion) {
    const ctx = sky.getContext("2d");
    let meteors = [];
    let dots = [];
    const resizeSky = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      sky.width = Math.floor(innerWidth * ratio);
      sky.height = Math.floor(innerHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = Array.from({ length: 46 }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.2 + 0.3,
        a: Math.random() * 0.45 + 0.15
      }));
    };
    const spawnMeteor = () => {
      const fromTop = Math.random() < 0.6;
      const speed = 8 + Math.random() * 7;
      const angle = 0.42 + Math.random() * 0.38;
      meteors.push({
        x: fromTop ? Math.random() * innerWidth * 0.9 : -30,
        y: fromTop ? -30 : Math.random() * innerHeight * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 100 + Math.random() * 150,
        life: 0,
        max: 48 + Math.random() * 36
      });
    };
    const drawSky = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      dots.forEach((dot) => {
        ctx.fillStyle = "rgba(210, 225, 255, " + dot.a + ")";
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      });
      meteors = meteors.filter((meteor) => meteor.life < meteor.max && meteor.x < innerWidth + 80 && meteor.y < innerHeight + 80);
      meteors.forEach((meteor) => {
        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        meteor.life += 1;
        const fade = Math.min(meteor.life / 8, 1, (meteor.max - meteor.life) / 10);
        const dist = Math.hypot(meteor.vx, meteor.vy) || 1;
        const tailX = meteor.x - (meteor.vx / dist) * meteor.len;
        const tailY = meteor.y - (meteor.vy / dist) * meteor.len;
        const gradient = ctx.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
        gradient.addColorStop(0, "transparent");
        gradient.addColorStop(1, "rgba(232, 242, 255, " + (0.95 * fade) + ")");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(186, 214, 255, 0.7)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(meteor.x, meteor.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      requestAnimationFrame(drawSky);
    };
    resizeSky();
    spawnMeteor();
    window.addEventListener("resize", resizeSky);
    setInterval(() => { if (meteors.length < 3) spawnMeteor(); }, 1100);
    requestAnimationFrame(drawSky);
  }

  const glow = document.querySelector(".glow-cursor");
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.classList.add("has-cursor");
    window.addEventListener("pointermove", (event) => {
      glow.style.transform = "translate(" + event.clientX + "px, " + event.clientY + "px)";
    });
  }
