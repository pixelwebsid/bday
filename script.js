(() => {
  "use strict";
  const C = window.BDAY_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fx = $("#fxLayer");

  /* =========================================================
     Fill content from config.js
     ========================================================= */
  $$(".js-name").forEach((el) => (el.textContent = C.name || "You"));
  $(".js-hero-sub").textContent = C.heroSubtitle || "";
  $(".js-card-question").textContent = C.cardQuestion || "Date at Crusts?";
  $(".js-signature").textContent = C.messageSignature || "";
  $(".js-footer").textContent = C.footerText || "";
  document.title = `Happy Birthday ${C.name || ""} 💖`;

  const placeholder = (i) =>
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700"><rect width="600" height="700" fill="#ffe3ea"/><text x="300" y="330" font-size="120" text-anchor="middle">📷</text><text x="300" y="430" font-family="sans-serif" font-size="34" fill="#b8274f" text-anchor="middle">photo ${i + 1}</text></svg>`
    );

  const polaroids = $("#polaroids");
  (C.photos || []).forEach((p, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--r", `${rand(-8, 8).toFixed(1)}deg`);
    fig.style.animationDelay = `${0.3 + i * 0.15}s`;
    const img = new Image();
    img.alt = p.caption || `photo ${i + 1}`;
    img.loading = i < 3 ? "eager" : "lazy";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => { img.onerror = null; img.src = placeholder(i); };
    img.src = p.url || placeholder(i);
    const cap = document.createElement("figcaption");
    cap.textContent = p.caption || "";
    fig.append(img, cap);
    polaroids.appendChild(fig);
  });

  const letterBody = $("#letterBody");
  (C.messageParagraphs || []).forEach((t) => {
    const p = document.createElement("p");
    p.textContent = t;
    letterBody.appendChild(p);
  });

  /* =========================================================
     Background floating hearts
     ========================================================= */
  const bg = $(".bg-hearts");
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span");
    s.textContent = pick(["❤", "♥", "❥", "💕"]);
    s.style.left = `${rand(0, 100)}%`;
    s.style.fontSize = `${rand(12, 30)}px`;
    s.style.animationDuration = `${rand(14, 28)}s`;
    s.style.animationDelay = `${-rand(0, 28)}s`;
    bg.appendChild(s);
  }

  /* =========================================================
     Reveal-on-scroll
     ========================================================= */
  const revealTargets = $$(".section-title, .section-sub, .gift-stage, .radio, .letter");
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const revealObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), revealObs.unobserve(e.target))),
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => revealObs.observe(el));

  /* =========================================================
     Generic emoji particle engine (flowers, hearts)
     ========================================================= */
  const particles = [];
  let particleRAF = null;
  let lastT = 0;

  function addParticle(opts) {
    const el = document.createElement("span");
    el.className = "flower";
    el.textContent = opts.char;
    el.style.fontSize = `${opts.size}px`;
    fx.appendChild(el);
    particles.push({ el, rot: rand(0, 360), age: 0, swayPhase: rand(0, Math.PI * 2), ...opts });
    if (!particleRAF) { lastT = performance.now(); particleRAF = requestAnimationFrame(stepParticles); }
  }

  function stepParticles(now) {
    const t = Math.min((now - lastT) / 16.67, 3);
    lastT = now;
    const H = window.innerHeight;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += t;
      p.vy += p.gravity * t;
      p.vx *= Math.pow(p.drag, t);
      p.vy *= Math.pow(p.drag, t);
      if (p.vy > p.maxFall) p.vy = p.maxFall;
      const sway = p.sway ? Math.sin(p.age * 0.05 + p.swayPhase) * p.sway : 0;
      p.x += (p.vx + sway) * t;
      p.y += p.vy * t;
      p.rot += p.vr * t;
      const op = p.life ? Math.max(0, 1 - Math.max(0, p.age - p.life * 0.7) / (p.life * 0.3)) : 1;
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg)`;
      p.el.style.opacity = op;
      if (p.y > H + 80 || (p.life && p.age > p.life)) {
        p.el.remove();
        particles.splice(i, 1);
      }
    }
    particleRAF = particles.length ? requestAnimationFrame(stepParticles) : null;
  }

  function burstFrom(x, y, chars, count, { power = 1, spread = 140, size = [22, 46] } = {}) {
    for (let i = 0; i < count; i++) {
      const a = ((-90 + rand(-spread / 2, spread / 2)) * Math.PI) / 180;
      const sp = rand(9, 20) * power;
      addParticle({
        char: pick(chars),
        size: rand(size[0], size[1]),
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vr: rand(-8, 8),
        gravity: 0.32,
        drag: 0.985,
        maxFall: 7,
        sway: 1.2,
      });
    }
  }

  function rainDown(chars, count, duration = 1500, size = [20, 40]) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        addParticle({
          char: pick(chars),
          size: rand(size[0], size[1]),
          x: rand(0, window.innerWidth),
          y: -50,
          vx: rand(-1, 1),
          vy: rand(1, 3),
          vr: rand(-3, 3),
          gravity: 0.04,
          drag: 0.995,
          maxFall: rand(2.5, 4.5),
          sway: rand(1, 2.2),
        });
      }, rand(0, duration));
    }
  }

  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  /* =========================================================
     2. Gift box → card
     ========================================================= */
  const giftStage = $(".gift-stage");
  const giftBox = $("#gift-box");
  const card = $("#card");
  giftBox.addEventListener("click", () => {
    if (giftStage.classList.contains("open")) return;
    giftStage.classList.add("open");
    card.setAttribute("aria-hidden", "false");
    $("#giftHint").textContent = "surprise! 💝";
    const c = centerOf(giftBox);
    setTimeout(() => burstFrom(c.x, c.y, ["✨", "💖", "💕", "⭐"], 22, { power: 0.8, size: [16, 30] }), 250);
    setTimeout(() => giftBox.style.visibility = "hidden", 1800);
  });

  const yesBtn = $("#yesBtn");
  const noBtn = $("#noBtn");
  yesBtn.addEventListener("click", () => {
    $("#cardReply").textContent = C.cardYesReply || "Yay! 💖";
    const c = centerOf(yesBtn);
    burstFrom(c.x, c.y, ["💖", "💕", "💗", "🍕", "❤️"], 36, { power: 1, spread: 170 });
    noBtn.style.display = "none";
  });

  // the "No" button is a little shy 😜
  const dodge = (e) => {
    e.preventDefault();
    const inner = $(".card-inner");
    const ir = inner.getBoundingClientRect();
    const br = noBtn.getBoundingClientRect();
    const maxX = ir.width / 2 - br.width / 2 - 14;
    const maxY = 60;
    const dx = rand(-maxX, maxX);
    const dy = rand(-maxY, maxY * 0.3);
    noBtn.style.transform = `translate(${dx}px, ${dy}px) rotate(${rand(-15, 15)}deg)`;
  };
  noBtn.addEventListener("mouseenter", dodge);
  noBtn.addEventListener("touchstart", dodge, { passive: false });
  noBtn.addEventListener("click", dodge);

  /* =========================================================
     3. Flowers
     ========================================================= */
  const FLOWERS = ["🌸", "🌺", "🌷", "🌹", "🌼", "💐", "🌻", "🏵️", "💮"];
  const flowerBtn = $("#flowerBtn");
  flowerBtn.addEventListener("click", () => {
    flowerBtn.classList.add("pressed");
    setTimeout(() => flowerBtn.classList.remove("pressed"), 150);
    const c = centerOf(flowerBtn);
    burstFrom(c.x, c.y - 20, FLOWERS, 40, { power: 1.15, spread: 160 });
    rainDown(FLOWERS, 30, 1800);
  });

  /* =========================================================
     4. Radio — auto play on enter, stop + reset on leave
     ========================================================= */
  const audio = $("#song");
  const radio = $("#radioBox");
  const playBtn = $("#playBtn");
  const radioHint = $("#radioHint");
  audio.src = C.songUrl || "";
  $("#songLabel").textContent = `♪ ${C.songTitle || "Our Song"}  —  ${C.songArtist || ""} ♪`;

  let inRadio = false;
  let unlocked = false;
  let noteTimer = null;

  const notesLayer = document.createElement("div");
  notesLayer.className = "radio-notes";
  radio.appendChild(notesLayer);
  function spawnNote() {
    const n = document.createElement("span");
    n.className = "note";
    n.textContent = pick(["♪", "♫", "♬", "♩", "💗"]);
    n.style.left = `${rand(5, 40)}%`;
    n.style.top = `${rand(25, 55)}%`;
    n.style.setProperty("--dx", `${rand(-60, 60)}px`);
    n.style.setProperty("--rot", `${rand(-40, 40)}deg`);
    notesLayer.appendChild(n);
    setTimeout(() => n.remove(), 2700);
  }

  function setPlayingUI(on) {
    radio.classList.toggle("playing", on);
    playBtn.textContent = on ? "❚❚" : "▶";
    clearInterval(noteTimer);
    if (on) noteTimer = setInterval(spawnNote, 450);
  }
  audio.addEventListener("play", () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));
  audio.addEventListener("ended", () => setPlayingUI(false));

  function tryPlay() {
    const pr = audio.play();
    if (pr && pr.catch) {
      pr.then(() => {
        radio.classList.remove("needs-tap");
        radioHint.textContent = "turn up the volume 🔊";
      }).catch(() => {
        // Browser blocked autoplay (no tap yet) → ask for one tap
        radio.classList.add("needs-tap");
        radioHint.textContent = "tap ▶ to start the music 🎶";
      });
    }
  }
  function stopAndReset() {
    audio.pause();
    try { audio.currentTime = 0; } catch (_) {}
  }

  playBtn.addEventListener("click", () => {
    unlocked = true;
    if (audio.paused) tryPlay();
    else audio.pause();
  });

  // Browsers only allow sound after the first tap/click on the page.
  // The first tap anywhere (e.g. on the gift box) "unlocks" the audio so the radio can autoplay later.
  const unlock = (e) => {
    if (unlocked || (e && playBtn.contains(e.target))) return;
    unlocked = true;
    if (inRadio) { tryPlay(); return; }
    audio.muted = true;
    const pr = audio.play();
    const done = () => {
      if (!inRadio) stopAndReset();
      audio.muted = false;
    };
    if (pr && pr.then) pr.then(done).catch(() => { audio.muted = false; unlocked = false; if (inRadio) tryPlay(); });
    else done();
  };
  ["touchend", "click", "keydown"].forEach((ev) =>
    window.addEventListener(ev, unlock, { capture: true, passive: true })
  );

  const radioObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        // fraction of the radio section (or of the screen, if the section is taller) that is visible
        const denom = Math.min(e.boundingClientRect.height, window.innerHeight) || 1;
        const r = e.isIntersecting ? e.intersectionRect.height / denom : 0;
        if (!inRadio && r >= 0.55) {
          inRadio = true;
          if (!audio.muted) tryPlay();
        } else if (inRadio && r < 0.25) {
          inRadio = false;
          stopAndReset();
        }
      });
    },
    { threshold: [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.9] }
  );
  radioObs.observe($("#radio"));

  // pause if she switches tabs/apps
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.pause();
    else if (inRadio && unlocked) tryPlay();
  });

  /* =========================================================
     6. Decorations: bunting, balloons, static confetti
     ========================================================= */
  const COLORS = ["#ff4d79", "#ff9ab5", "#f6c453", "#7ec8e3", "#b388eb", "#6fd6a8", "#ff8a5c"];

  // bunting (svg garland)
  (function buildBunting() {
    const host = $("#bunting");
    const W = 1000, flags = 18;
    const sag = 70;
    const yAt = (x) => 14 + sag * (1 - Math.pow((x / W) * 2 - 1, 2));
    let svg = `<svg viewBox="0 0 ${W} 130" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<path d="M0 14 Q ${W / 2} ${14 + sag * 2} ${W} 14" stroke="#8a3a5c" stroke-width="2.5" fill="none"/>`;
    for (let i = 0; i < flags; i++) {
      const x = (W / flags) * (i + 0.5);
      const y = yAt(x);
      const w = 22;
      svg += `<polygon points="${x - w},${y} ${x + w},${y} ${x},${y + 46}" fill="${COLORS[i % COLORS.length]}" stroke="rgba(0,0,0,.08)"/>`;
    }
    svg += `</svg>`;
    host.innerHTML = svg;
  })();

  // static confetti sprinkled in the decor area
  const staticConfetti = $("#staticConfetti");
  for (let i = 0; i < 46; i++) {
    const c = document.createElement("i");
    const shape = Math.random();
    const s = rand(6, 13);
    c.style.width = `${shape < 0.5 ? s : s * 0.45}px`;
    c.style.height = `${shape < 0.5 ? s : s * 1.6}px`;
    c.style.borderRadius = shape < 0.3 ? "50%" : "2px";
    c.style.background = pick(COLORS);
    c.style.left = `${rand(2, 98)}%`;
    c.style.top = `${rand(18, 88)}%`;
    c.style.transform = `rotate(${rand(0, 360)}deg)`;
    c.style.setProperty("--fx", `${rand(-200, 200)}px`);
    c.style.setProperty("--fy", `${rand(-500, -150)}px`);
    c.style.setProperty("--fr", `${rand(-720, 720)}deg`);
    c.style.transitionDelay = `${rand(0, 0.4)}s`;
    staticConfetti.appendChild(c);
  }

  // balloon bunch
  const balloonHost = $("#balloons");
  const BALLOONS = [
    { x: 4, w: 64, s: 150 }, { x: 16, w: 78, s: 205 }, { x: 28, w: 68, s: 130 },
    { x: 38, w: 84, s: 240 }, { x: 50, w: 72, s: 175 }, { x: 60, w: 86, s: 230 },
    { x: 71, w: 66, s: 140 }, { x: 81, w: 78, s: 200 }, { x: 91, w: 62, s: 150 },
  ];
  BALLOONS.forEach((b, i) => {
    const wrap = document.createElement("div");
    wrap.className = "balloon-wrap";
    wrap.style.left = `calc(${b.x}% - ${b.w / 2}px)`;
    wrap.style.bottom = `${b.s + 10}px`;
    wrap.style.setProperty("--rise", `${rand(3.2, 5).toFixed(2)}s`);
    wrap.style.setProperty("--fade", `${rand(2.6, 3.4).toFixed(2)}s`);
    wrap.style.setProperty("--drift", `${rand(-120, 120).toFixed(0)}px`);
    wrap.style.transitionDelay = `${(i % 3) * 0.12}s, ${rand(2.6, 3.4).toFixed(2)}s`;
    const bal = document.createElement("div");
    bal.className = "balloon";
    bal.style.setProperty("--c", COLORS[i % COLORS.length]);
    bal.style.setProperty("--w", `${b.w}px`);
    bal.style.setProperty("--string", `${b.s}px`);
    bal.style.setProperty("--sway", `${rand(2.4, 3.8).toFixed(2)}s`);
    bal.style.animationDelay = `${-rand(0, 3)}s`;
    wrap.appendChild(bal);
    balloonHost.appendChild(wrap);
  });

  /* =========================================================
     Confetti (canvas)
     ========================================================= */
  const canvas = $("#confettiCanvas");
  const ctx = canvas.getContext("2d");
  let confetti = [];
  let confettiRAF = null;
  let dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  function fireConfetti(x, y, angleDeg, spread, count, velocity) {
    for (let i = 0; i < count; i++) {
      const a = ((angleDeg + rand(-spread / 2, spread / 2)) * Math.PI) / 180;
      const v = velocity * rand(0.5, 1.1);
      confetti.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        w: rand(6, 11), h: rand(8, 16),
        rot: rand(0, Math.PI * 2), vr: rand(-0.3, 0.3),
        tilt: rand(0, Math.PI * 2), vt: rand(0.05, 0.15),
        color: pick(COLORS),
        shape: Math.random() < 0.25 ? "circle" : "rect",
        life: 0, maxLife: rand(200, 320),
      });
    }
    if (!confettiRAF) { lastC = performance.now(); confettiRAF = requestAnimationFrame(stepConfetti); }
  }
  let lastC = 0;
  function stepConfetti(now) {
    const t = Math.min((now - lastC) / 16.67, 3);
    lastC = now;
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.life += t;
      p.vy += 0.22 * t;
      p.vx *= Math.pow(0.985, t);
      p.vy *= Math.pow(0.985, t);
      if (p.vy > 4.5) p.vy = 4.5;
      p.x += (p.vx + Math.sin(p.tilt) * 0.8) * t;
      p.y += p.vy * t;
      p.rot += p.vr * t;
      p.tilt += p.vt * t;
      const alpha = p.life > p.maxLife - 40 ? Math.max(0, (p.maxLife - p.life) / 40) : 1;
      if (p.y > H + 20 || p.life > p.maxLife) { confetti.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.tilt));
      ctx.fillStyle = p.color;
      if (p.shape === "circle") { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    confettiRAF = confetti.length ? requestAnimationFrame(stepConfetti) : (ctx.clearRect(0, 0, W, H), null);
  }

  // extra balloons floating up from the bottom of the screen
  function floatBalloons(n) {
    for (let i = 0; i < n; i++) {
      const wrap = document.createElement("div");
      wrap.style.position = "absolute";
      wrap.style.left = `${rand(-2, 92)}%`;
      wrap.style.top = "100%";
      const w = rand(48, 80);
      const bal = document.createElement("div");
      bal.className = "balloon";
      bal.style.setProperty("--c", pick(COLORS));
      bal.style.setProperty("--w", `${w}px`);
      bal.style.setProperty("--string", `${rand(60, 110)}px`);
      bal.style.setProperty("--sway", `${rand(1.6, 2.8)}s`);
      wrap.appendChild(bal);
      fx.appendChild(wrap);
      const dur = rand(4500, 7500);
      const anim = wrap.animate(
        [
          { transform: "translate(0, 0)" },
          { transform: `translate(${rand(-80, 80)}px, calc(-100vh - 320px))` },
        ],
        { duration: dur, delay: rand(0, 1800), easing: "cubic-bezier(.4,0,.8,.7)", fill: "both" }
      );
      anim.onfinish = () => wrap.remove();
    }
  }

  /* =========================================================
     Release everything when she reaches the bottom
     ========================================================= */
  const decor = $("#decor");
  let released = false;

  function release() {
    if (released) return;
    released = true;
    decor.classList.add("released");
    const W = window.innerWidth, H = window.innerHeight;
    const left = $(".popper.left"), right = $(".popper.right");
    const lc = centerOf(left), rc = centerOf(right);
    fireConfetti(lc.x, lc.y, -70, 50, 110, 17);
    fireConfetti(rc.x, rc.y, -110, 50, 110, 17);
    setTimeout(() => {
      fireConfetti(0, H * 0.75, -55, 40, 90, 20);
      fireConfetti(W, H * 0.75, -125, 40, 90, 20);
    }, 450);
    // gentle rain from the top
    let bursts = 0;
    const rain = setInterval(() => {
      for (let i = 0; i < 6; i++) fireConfetti(rand(0, W), -10, 90, 30, 4, 3);
      if (++bursts > 18) clearInterval(rain);
    }, 160);
    floatBalloons(W < 600 ? 9 : 14);
    burstFrom(W / 2, H * 0.6, ["🎈", "🎉", "✨", "💖", "🎊"], 18, { power: 1.1, spread: 120, size: [24, 40] });
  }

  function resetDecor() {
    if (!released) return;
    released = false;
    const items = $$(".balloon-wrap, .static-confetti i", decor);
    items.forEach((el) => (el.style.transitionProperty = "none"));
    decor.classList.remove("released");
    void decor.offsetHeight; // reflow
    items.forEach((el) => (el.style.transitionProperty = ""));
  }

  new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && release()),
    { threshold: 0, rootMargin: "0px 0px 20px 0px" }
  ).observe($("#bottomSentinel"));

  // re-arm when she scrolls far enough away, so it can happen again
  new IntersectionObserver(
    (entries) => entries.forEach((e) => !e.isIntersecting && resetDecor()),
    { threshold: 0 }
  ).observe(decor);
})();
