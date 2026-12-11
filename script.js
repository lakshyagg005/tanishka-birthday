/**
 * ============================================================================
 *  A LITTLE WORLD MADE JUST FOR TANISHKA — INTERACTIVE STORY ENGINE
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.BIRTHDAY_CONFIG || {};
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentPage = 1;
  const TOTAL_PAGES = 7;

  // ==========================================================================
  // 1. AUDIO MANAGER (Background Music + Web Audio API SFX + Smooth Ducking)
  // ==========================================================================

  const AudioEngine = (() => {
    let bgAudio = null;
    let audioCtx = null;
    let isMuted = sessionStorage.getItem("tanishka_music_muted") === "true";
    let hasStarted = false;
    let baseVolume = typeof CFG.musicDefaultVolume === "number" ? CFG.musicDefaultVolume : 0.5;
    let duckTimer = null;
    let bgFailed = false;

    const musicToggleBtn = document.getElementById("music-toggle");

    function updateMusicUI() {
      if (!musicToggleBtn) return;
      const playing = hasStarted && !isMuted && !bgFailed && bgAudio && !bgAudio.paused;
      musicToggleBtn.classList.toggle("is-playing", Boolean(playing));
      musicToggleBtn.setAttribute("aria-pressed", String(playing));
      const label = musicToggleBtn.querySelector(".music-label");
      if (label) {
        if (bgFailed) {
          label.textContent = "SFX";
        } else if (isMuted) {
          label.textContent = "Muted";
        } else if (playing) {
          label.textContent = "Playing";
        } else {
          label.textContent = "Music";
        }
      }
    }

    function initBgAudio() {
      if (bgAudio || bgFailed || !CFG.musicPath) return;
      try {
        bgAudio = new Audio(CFG.musicPath);
        bgAudio.loop = true;
        bgAudio.volume = isMuted ? 0 : baseVolume;
        bgAudio.preload = "auto";
        if (CFG.musicStartSeconds && CFG.musicStartSeconds > 0) {
          bgAudio.addEventListener(
            "loadedmetadata",
            () => {
              if (bgAudio && CFG.musicStartSeconds < bgAudio.duration) {
                bgAudio.currentTime = CFG.musicStartSeconds;
              }
            },
            { once: true }
          );
        }
        bgAudio.addEventListener("error", () => {
          bgFailed = true;
          updateMusicUI();
        });
      } catch (_err) {
        bgFailed = true;
      }
    }

    function startBgMusic() {
      if (bgFailed) return;
      initBgAudio();
      if (!bgAudio) return;
      hasStarted = true;
      bgAudio.volume = isMuted ? 0 : baseVolume;
      if (!isMuted) {
        bgAudio
          .play()
          .then(updateMusicUI)
          .catch(() => {
            updateMusicUI();
          });
      } else {
        updateMusicUI();
      }
    }

    function toggleMute() {
      isMuted = !isMuted;
      sessionStorage.setItem("tanishka_music_muted", String(isMuted));
      if (!hasStarted && !isMuted) {
        startBgMusic();
        return;
      }
      if (bgAudio && !bgFailed) {
        bgAudio.volume = isMuted ? 0 : baseVolume;
        if (!isMuted && bgAudio.paused) {
          bgAudio.play().catch(() => {});
        }
      }
      updateMusicUI();
    }

    function setTargetVolume(vol) {
      baseVolume = Math.max(0, Math.min(1, vol));
      if (bgAudio && !bgFailed && !isMuted) {
        bgAudio.volume = baseVolume;
      }
    }

    function duckBriefly(durationMs = 900) {
      if (!bgAudio || bgFailed || isMuted || bgAudio.paused) return;
      clearTimeout(duckTimer);
      bgAudio.volume = Math.min(baseVolume, 0.16);
      duckTimer = setTimeout(() => {
        if (bgAudio && !isMuted) {
          bgAudio.volume = baseVolume;
        }
      }, durationMs);
    }

    function getCtx() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
        }
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playSfx(type) {
      const ctx = getCtx();
      if (!ctx) return;

      const now = ctx.currentTime;
      if (type === "horn" || type === "tada" || type === "meow" || type === "boing") {
        duckBriefly(850);
      }

      if (type === "pop") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "boing") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(290, now + 0.3);
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "meow") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(760, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(410, now + 0.38);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.43);
      } else if (type === "sparkle") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.07;
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.26);
        });
      } else if (type === "tada") {
        [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + (idx === 3 ? 0.18 : idx * 0.05);
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.58);
        });
      } else if (type === "horn") {
        [440, 554.37, 659.25].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.linearRampToValueAtTime(freq * 1.03, now + 0.35);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.52);
        });
      }
    }

    if (musicToggleBtn) {
      musicToggleBtn.addEventListener("click", toggleMute);
      updateMusicUI();
    }

    return {
      preload: initBgAudio,
      startBgMusic,
      playSfx,
      setTargetVolume,
    };
  })();

  // ==========================================================================
  // 2. EFFECTS CANVAS (Confetti & Fireworks) + AMBIENT & POINTER TRAIL
  // ==========================================================================

  const Effects = (() => {
    const canvas = document.getElementById("fx-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const particles = [];
    let rafId = null;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    if (canvas) {
      resize();
      window.addEventListener("resize", resize);
    }

    const palette = ["#A0342E", "#F4A7B0", "#F3EAD8", "#E6B86A", "#D96B70", "#FFFDF8"];

    function tick() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > canvas.height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!rafId && particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function launchConfetti(count = 85) {
      if (REDUCED_MOTION || !canvas) return;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * (0.25 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 9,
          vy: -Math.random() * 9 - 2,
          gravity: 0.22,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: Math.random() > 0.4 ? "rect" : "circle",
          alpha: 1,
          decay: 0.008 + Math.random() * 0.006,
        });
      }
      ensureLoop();
    }

    function launchFireworks(bursts = 3) {
      if (REDUCED_MOTION || !canvas) return;
      for (let b = 0; b < bursts; b++) {
        setTimeout(() => {
          const cx = canvas.width * (0.2 + Math.random() * 0.6);
          const cy = canvas.height * (0.18 + Math.random() * 0.35);
          const color = palette[Math.floor(Math.random() * palette.length)];
          for (let i = 0; i < 42; i++) {
            const angle = (Math.PI * 2 * i) / 42;
            const speed = 2.5 + Math.random() * 4.5;
            particles.push({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              gravity: 0.09,
              size: 5 + Math.random() * 4,
              rot: 0,
              vRot: 0.1,
              color,
              shape: "circle",
              alpha: 1,
              decay: 0.014,
            });
          }
          ensureLoop();
        }, b * 360);
      }
    }

    // Heart & Sparkle Pointer Trail
    const trailLayer = document.getElementById("trail-layer");
    let lastTrailAt = 0;
    const trailSymbols = ["❤️", "✨", "🩷", "✦"];

    function spawnTrail(x, y) {
      if (REDUCED_MOTION || !trailLayer) return;
      const now = Date.now();
      if (now - lastTrailAt < 65) return;
      lastTrailAt = now;

      const el = document.createElement("span");
      el.className = "trail-particle";
      el.textContent = trailSymbols[Math.floor(Math.random() * trailSymbols.length)];
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      trailLayer.appendChild(el);
      setTimeout(() => el.remove(), 850);
    }

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        spawnTrail(e.clientX, e.clientY);
      }
    });

    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) {
          spawnTrail(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    // Ambient Floating Hearts / Sparkles
    const ambientLayer = document.getElementById("ambient-layer");
    let ambientInterval = null;

    function spawnAmbient(symbols = ["🤍", "✨", "❤️"], durationSec = 9) {
      if (REDUCED_MOTION || !ambientLayer) return;
      const el = document.createElement("span");
      el.className = "ambient-float";
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.left = `${5 + Math.random() * 90}%`;
      el.style.fontSize = `${12 + Math.random() * 10}px`;
      el.style.animationDuration = `${durationSec + Math.random() * 4}s`;
      ambientLayer.appendChild(el);
      setTimeout(() => el.remove(), (durationSec + 5) * 1000);
    }

    function startAmbient(mode = "gentle") {
      clearInterval(ambientInterval);
      if (REDUCED_MOTION) return;
      const rate = mode === "heart-rain" ? 420 : 1700;
      const symbols = mode === "heart-rain" ? ["❤️", "🩷", "💌"] : ["✨", "🤍", "🌸", "❤️"];
      ambientInterval = setInterval(() => spawnAmbient(symbols, mode === "heart-rain" ? 7 : 10), rate);
    }

    startAmbient("gentle");

    return {
      launchConfetti,
      launchFireworks,
      startAmbient,
    };
  })();

  // ==========================================================================
  // 3. BIRTHDAY COUNTDOWN (Asia/Kolkata)
  // ==========================================================================

  function initCountdown() {
    const screen = document.getElementById("countdown-screen");
    const sneakBtn = document.getElementById("sneak-peek-btn");
    if (!screen) return;

    function getISTParts() {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: CFG.timezone || "Asia/Kolkata",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });
      const parts = {};
      formatter.formatToParts(now).forEach((p) => {
        if (p.type !== "literal") parts[p.type] = Number(p.value);
      });
      return parts;
    }

    const ist = getISTParts();
    const targetMonth = CFG.birthdayMonth || 12;
    const targetDay = CFG.birthdayDay || 13;

    // Remove countdown automatically on or after 13 December
    const isBeforeBirthday =
      ist.month < targetMonth || (ist.month === targetMonth && ist.day < targetDay);

    if (!isBeforeBirthday) {
      screen.classList.add("hidden");
      return;
    }

    screen.classList.remove("hidden");

    const cdDays = document.getElementById("cd-days");
    const cdHours = document.getElementById("cd-hours");
    const cdMins = document.getElementById("cd-mins");
    const cdSecs = document.getElementById("cd-secs");

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    // Target timestamp: YYYY-12-13 00:00:00 IST (+05:30)
    const targetIso = `${ist.year}-${pad(targetMonth)}-${pad(targetDay)}T00:00:00+05:30`;
    const targetMs = new Date(targetIso).getTime();

    function updateTimer() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        screen.classList.add("hidden");
        return;
      }
      const totalSecs = Math.floor(diff / 1000);
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      if (cdDays) cdDays.textContent = pad(days);
      if (cdHours) cdHours.textContent = pad(hours);
      if (cdMins) cdMins.textContent = pad(mins);
      if (cdSecs) cdSecs.textContent = pad(secs);
    }

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);

    if (sneakBtn) {
      sneakBtn.addEventListener("click", () => {
        clearInterval(timerId);
        screen.classList.add("hidden");
        AudioEngine.playSfx("pop");
      });
    }
  }

  // ==========================================================================
  // 4. SCRAPBOOK PAGE NAVIGATION
  // ==========================================================================

  function goToPage(targetPage) {
    if (targetPage === currentPage || targetPage < 1 || targetPage > TOTAL_PAGES) return;

    const currentEl = document.getElementById(`page-${currentPage}`);
    const nextEl = document.getElementById(`page-${targetPage}`);
    if (!nextEl) return;

    if (currentEl) {
      currentEl.classList.remove("active");
      currentEl.classList.add("leaving");
      setTimeout(() => {
        currentEl.classList.remove("leaving");
      }, 300);
    }

    setTimeout(() => {
      nextEl.classList.add("active");
      currentPage = targetPage;
      const indicator = document.getElementById("page-indicator-text");
      if (indicator) indicator.textContent = `${currentPage} / ${TOTAL_PAGES}`;
      const backBtn = document.getElementById("page-back-btn");
      if (backBtn) backBtn.classList.toggle("hidden", currentPage <= 1);
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (targetPage === 5) {
        Effects.startAmbient("gentle");
      } else if (targetPage === 7) {
        AudioEngine.setTargetVolume(0.38);
      }
    }, 220);
  }

  function initBackButton() {
    const backBtn = document.getElementById("page-back-btn");
    if (!backBtn) return;
    backBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        AudioEngine.playSfx("pop");
        goToPage(currentPage - 1);
      }
    });
  }

  // ==========================================================================
  // 5. CAT EASTER EGG (5 Taps)
  // ==========================================================================

  function initEasterEgg() {
    const btn = document.getElementById("cat-easter-egg");
    const bubble = document.getElementById("easter-egg-bubble");
    if (!btn || !bubble) return;

    let taps = 0;
    const required = (CFG.easterEgg && CFG.easterEgg.tapsRequired) || 5;
    const revealText = (CFG.easterEgg && CFG.easterEgg.revealText) || "Mujhe pata tha aap click karengi 😄";

    btn.addEventListener("click", () => {
      taps += 1;
      AudioEngine.playSfx("meow");
      if (taps >= required) {
        AudioEngine.playSfx("boing");
        bubble.textContent = revealText;
        bubble.classList.remove("hidden");
      }
    });
  }

  // ==========================================================================
  // 6. PAGE 1 — THE OPENING SURPRISE
  // ==========================================================================

  function initPage1() {
    const giftStage = document.getElementById("gift-stage");
    const giftBoxBtn = document.getElementById("gift-box-btn");
    const clickToOpenBtn = document.getElementById("click-to-open-btn");
    const giftBox = document.getElementById("gift-box");
    const giftLid = document.getElementById("gift-lid");
    const linesBox = document.getElementById("opening-lines-box");
    const linesList = document.getElementById("opening-lines-list");
    const nextBtn = document.getElementById("open-surprise-next-btn");

    let opened = false;

    function openGift() {
      if (opened) return;
      opened = true;

      AudioEngine.startBgMusic();
      AudioEngine.playSfx("pop");

      if (giftBox) giftBox.classList.add("shaking");
      setTimeout(() => {
        if (giftLid) giftLid.classList.add("opened");
        Effects.launchConfetti(90);
        AudioEngine.playSfx("sparkle");
      }, 380);

      setTimeout(() => {
        if (giftStage) giftStage.classList.add("hidden");
        if (linesBox) linesBox.classList.remove("hidden");

        const lines = CFG.openingLines || [];
        lines.forEach((text, index) => {
          setTimeout(() => {
            const p = document.createElement("p");
            p.className = "opening-line";
            p.textContent = text;
            if (linesList) linesList.appendChild(p);

            if (index === lines.length - 1 && nextBtn) {
              setTimeout(() => {
                nextBtn.classList.remove("hidden");
              }, 450);
            }
          }, index * 850);
        });
      }, 950);
    }

    if (giftBoxBtn) giftBoxBtn.addEventListener("click", openGift);
    if (clickToOpenBtn) clickToOpenBtn.addEventListener("click", openGift);
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        AudioEngine.playSfx("pop");
        goToPage(2);
      });
    }
  }

  // ==========================================================================
  // 7. PAGE 2 — A LITTLE FUN FIRST
  // ==========================================================================

  function initPage2() {
    const buttons = document.querySelectorAll(".warmup-btn");
    const bubble = document.getElementById("cat-reaction-bubble");
    const art = document.getElementById("cat-reaction-art");
    let transitioning = false;

    const reactions = {
      yes: {
        sound: "boing",
        text: "Hehe, let’s go! 🧸✨",
        svg: `
          <svg viewBox="0 0 150 130" class="reaction-cat-svg" aria-hidden="true">
            <path d="M36 52 L28 18 L60 36 Z" fill="#F4D7B8" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M114 52 L122 18 L90 36 Z" fill="#F4D7B8" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <ellipse cx="75" cy="76" rx="44" ry="38" fill="#FFFDF8" stroke="#8B6655" stroke-width="2.5"/>
            <path d="M48 68 Q57 58 66 68" fill="none" stroke="#3D2B24" stroke-width="3" stroke-linecap="round"/>
            <path d="M84 68 Q93 58 102 68" fill="none" stroke="#3D2B24" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="44" cy="80" rx="8" ry="4.5" fill="#F4A7B0" opacity="0.85"/>
            <ellipse cx="106" cy="80" rx="8" ry="4.5" fill="#F4A7B0" opacity="0.85"/>
            <polygon points="75,78 71,74 79,74" fill="#A0342E"/>
            <path d="M65 82 Q75 92 85 82" fill="none" stroke="#8B6655" stroke-width="2.5" stroke-linecap="round"/>
          </svg>`,
      },
      ofcourse: {
        sound: "meow",
        text: "Purr-fect energy! 😸💫",
        svg: `
          <svg viewBox="0 0 150 130" class="reaction-cat-svg" aria-hidden="true">
            <path d="M36 52 L28 18 L60 36 Z" fill="#E8C7A5" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M114 52 L122 18 L90 36 Z" fill="#E8C7A5" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <ellipse cx="75" cy="76" rx="44" ry="38" fill="#FCEAD7" stroke="#8B6655" stroke-width="2.5"/>
            <circle cx="57" cy="68" r="7" fill="#3D2B24"/>
            <circle cx="93" cy="68" r="7" fill="#3D2B24"/>
            <circle cx="59" cy="65" r="2.5" fill="#FFFDF8"/>
            <circle cx="95" cy="65" r="2.5" fill="#FFFDF8"/>
            <text x="18" y="46" font-size="18">✨</text>
            <text x="116" y="46" font-size="18">✨</text>
            <polygon points="75,78 71,74 79,74" fill="#A0342E"/>
            <path d="M66 83 Q75 90 84 83" fill="none" stroke="#8B6655" stroke-width="2.5" stroke-linecap="round"/>
          </svg>`,
      },
      definitely: {
        sound: "sparkle",
        text: "Yay! Turning the page… 🌸❤️",
        svg: `
          <svg viewBox="0 0 150 130" class="reaction-cat-svg" aria-hidden="true">
            <path d="M36 52 L28 18 L60 36 Z" fill="#F4A7B0" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M114 52 L122 18 L90 36 Z" fill="#F4A7B0" stroke="#8B6655" stroke-width="2.5" stroke-linejoin="round"/>
            <ellipse cx="75" cy="76" rx="44" ry="38" fill="#FFFDF8" stroke="#8B6655" stroke-width="2.5"/>
            <text x="48" y="74" font-size="16">❤️</text>
            <text x="86" y="74" font-size="16">❤️</text>
            <ellipse cx="44" cy="84" rx="7" ry="4" fill="#F4A7B0" opacity="0.85"/>
            <ellipse cx="106" cy="84" rx="7" ry="4" fill="#F4A7B0" opacity="0.85"/>
            <polygon points="75,80 71,76 79,76" fill="#A0342E"/>
            <path d="M67 84 Q75 91 83 84" fill="none" stroke="#8B6655" stroke-width="2.2" stroke-linecap="round"/>
          </svg>`,
      },
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (transitioning) return;
        transitioning = true;

        const key = btn.getAttribute("data-reaction");
        const react = reactions[key] || reactions.yes;

        AudioEngine.playSfx(react.sound);
        if (bubble) bubble.textContent = react.text;
        if (art) {
          art.innerHTML = react.svg;
          art.classList.remove("bouncing");
          void art.offsetWidth;
          art.classList.add("bouncing");
        }

        setTimeout(() => {
          goToPage(3);
          transitioning = false;
        }, 1250);
      });
    });
  }

  // ==========================================================================
  // 8. PAGE 3 — OUR LITTLE STORY
  // ==========================================================================

  function initPage3() {
    const imgMine = document.getElementById("story-img-mine");
    const imgHers = document.getElementById("story-img-hers");
    const capMine = document.getElementById("story-cap-mine");
    const capHers = document.getElementById("story-cap-hers");
    const polaroids = document.getElementById("story-polaroids");
    const dotsWrap = document.getElementById("story-dots");
    const lineDisplay = document.getElementById("story-line-display");
    const storyNextBtn = document.getElementById("story-next-btn");
    const thirteenthNote = document.getElementById("thirteenth-note");

    if (thirteenthNote) {
      if (CFG.thirteenthNote) {
        thirteenthNote.textContent = CFG.thirteenthNote;
      } else {
        thirteenthNote.classList.add("hidden");
      }
    }

    if (CFG.photos) {
      if (imgMine && CFG.photos.storyMine) {
        imgMine.src = CFG.photos.storyMine.src;
        imgMine.alt = CFG.photos.storyMine.alt || "Lakshya";
        imgMine.style.objectPosition = CFG.photos.storyMine.objectPosition || "center 25%";
        if (capMine) capMine.textContent = CFG.photos.storyMine.caption || "Lakshya";
      }
      if (imgHers && CFG.photos.storyHers) {
        imgHers.src = CFG.photos.storyHers.src;
        imgHers.alt = CFG.photos.storyHers.alt || "Tanishka";
        imgHers.style.objectPosition = CFG.photos.storyHers.objectPosition || "center 20%";
        if (capHers) capHers.textContent = CFG.photos.storyHers.caption || "Tanishka";
      }
    }

    const lines = CFG.storyLines || [];
    let idx = 0;

    if (dotsWrap) {
      dotsWrap.innerHTML = lines
        .map((_, i) => `<span class="story-dot ${i === 0 ? "active" : ""}"></span>`)
        .join("");
    }

    function renderLine() {
      if (!lineDisplay) return;
      lineDisplay.style.opacity = "0";
      setTimeout(() => {
        lineDisplay.textContent = lines[idx] || "";
        lineDisplay.style.opacity = "1";
      }, 160);

      if (dotsWrap) {
        const dots = dotsWrap.querySelectorAll(".story-dot");
        dots.forEach((d, i) => d.classList.toggle("active", i === idx));
      }

      if (polaroids) {
        polaroids.classList.toggle("closer", idx >= Math.floor(lines.length / 2));
      }

      if (storyNextBtn) {
        storyNextBtn.textContent = idx >= lines.length - 1 ? "A Few Moments 📸 →" : "Next →";
      }
    }

    renderLine();

    if (storyNextBtn) {
      storyNextBtn.addEventListener("click", () => {
        AudioEngine.playSfx("pop");
        if (idx < lines.length - 1) {
          idx += 1;
          renderLine();
        } else {
          goToPage(4);
        }
      });
    }
  }

  // ==========================================================================
  // 9. PAGE 4 — A FEW MOMENTS (POLAROID GALLERY)
  // ==========================================================================

  function initPage4() {
    const viewport = document.getElementById("gallery-viewport");
    const dotsWrap = document.getElementById("gallery-dots");
    const prevBtn = document.getElementById("gallery-prev");
    const nextBtn = document.getElementById("gallery-next");
    const toNoteBtn = document.getElementById("to-note-btn");

    const photos = (CFG.photos && CFG.photos.gallery) || [];
    const placeholderCount = (CFG.photos && CFG.photos.galleryPlaceholders) || 0;

    const slides = [
      ...photos.map((p, i) => ({
        type: "photo",
        src: p.src,
        alt: p.alt || `Tanishka moment ${i + 1}`,
        caption: p.caption || (CFG.galleryCaptions && CFG.galleryCaptions[i]) || "",
        objectPosition: p.objectPosition || "center 25%",
        rotation: p.rotation || (i % 2 === 0 ? "-2.5deg" : "2.5deg"),
      })),
    ];

    for (let i = 0; i < placeholderCount; i++) {
      slides.push({
        type: "placeholder",
        caption: "Space saved for future memories ✨",
        rotation: i % 2 === 0 ? "-2deg" : "2deg",
      });
    }

    let currentSlide = 0;

    function buildGalleryOnce() {
      if (!viewport || slides.length === 0) return;

      viewport.innerHTML = slides
        .map((item, i) => {
          const activeCls = i === 0 ? " is-active" : "";
          if (item.type === "photo") {
            return `
              <figure class="polaroid gallery-polaroid${activeCls}" style="transform: rotate(${item.rotation});" data-slide-idx="${i}">
                <div class="polaroid-tape" aria-hidden="true"></div>
                <div class="polaroid-img-wrap">
                  <img src="${item.src}" alt="${item.alt}" style="object-position: ${item.objectPosition};" loading="eager" decoding="async" />
                </div>
                <figcaption class="polaroid-caption">${item.caption}</figcaption>
              </figure>
            `;
          }
          return `
            <figure class="polaroid gallery-polaroid${activeCls}" style="transform: rotate(${item.rotation});" data-slide-idx="${i}">
              <div class="polaroid-tape" aria-hidden="true"></div>
              <div class="gallery-placeholder-box">
                <span>📸</span>
                <p>Future Memory</p>
              </div>
              <figcaption class="polaroid-caption">${item.caption}</figcaption>
            </figure>
          `;
        })
        .join("");

      if (dotsWrap) {
        dotsWrap.innerHTML = slides
          .map(
            (_, i) =>
              `<button class="gallery-dot ${i === 0 ? "active" : ""}" type="button" aria-label="Go to slide ${
                i + 1
              }" data-slide="${i}"></button>`
          )
          .join("");

        dotsWrap.querySelectorAll(".gallery-dot").forEach((dot) => {
          dot.addEventListener("click", () => {
            currentSlide = Number(dot.getAttribute("data-slide"));
            AudioEngine.playSfx("pop");
            renderSlide();
          });
        });
      }
    }

    function renderSlide() {
      if (!viewport || slides.length === 0) return;
      viewport.querySelectorAll(".gallery-polaroid").forEach((card, i) => {
        card.classList.toggle("is-active", i === currentSlide);
      });
      if (dotsWrap) {
        dotsWrap.querySelectorAll(".gallery-dot").forEach((dot, i) => {
          dot.classList.toggle("active", i === currentSlide);
        });
      }
    }

    function moveSlide(delta) {
      if (slides.length === 0) return;
      currentSlide = (currentSlide + delta + slides.length) % slides.length;
      AudioEngine.playSfx("pop");
      renderSlide();
    }

    if (prevBtn) prevBtn.addEventListener("click", () => moveSlide(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => moveSlide(1));

    // Tap photo to advance & touch swipe support
    if (viewport) {
      let touchStartX = 0;
      let swiped = false;

      viewport.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
          swiped = false;
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 40) {
            swiped = true;
            moveSlide(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );

      viewport.addEventListener("click", () => {
        if (!swiped) moveSlide(1);
      });
    }

    if (toNoteBtn) {
      toNoteBtn.addEventListener("click", () => {
        AudioEngine.playSfx("pop");
        goToPage(5);
      });
    }

    buildGalleryOnce();
    renderSlide();
  }

  // ==========================================================================
  // 10. PAGE 5 — A LITTLE NOTE FOR YOU
  // ==========================================================================

  function initPage5() {
    const noteImg = document.getElementById("note-photo-img");
    const noteCap = document.getElementById("note-photo-cap");
    const openBtn = document.getElementById("open-letter-btn");
    const lockedHint = document.getElementById("letter-locked-hint");
    const letterContent = document.getElementById("letter-content");
    const noteActions = document.getElementById("note-actions");
    const toCelebrationBtn = document.getElementById("to-celebration-btn");
    const parchment = document.getElementById("parchment-paper");

    if (CFG.photos && CFG.photos.notePhoto && noteImg) {
      noteImg.src = CFG.photos.notePhoto.src;
      noteImg.alt = CFG.photos.notePhoto.alt || "Tanishka";
      noteImg.style.objectPosition = CFG.photos.notePhoto.objectPosition || "center 30%";
      if (noteCap) noteCap.textContent = CFG.photos.notePhoto.caption || "";
    }

    let letterOpened = false;

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        if (letterOpened) return;
        letterOpened = true;

        AudioEngine.playSfx("sparkle");
        Effects.startAmbient("heart-rain");

        if (lockedHint) lockedHint.classList.add("hidden");
        if (letterContent) letterContent.classList.remove("hidden");

        const fullText = CFG.noteText || "";
        if (REDUCED_MOTION) {
          if (letterContent) letterContent.textContent = fullText;
          if (noteActions) noteActions.classList.remove("hidden");
          return;
        }

        let charIndex = 0;
        const speedMs = 18;
        const typeTimer = setInterval(() => {
          charIndex += 2;
          if (letterContent) {
            letterContent.textContent = fullText.slice(0, charIndex);
          }
          if (parchment) {
            parchment.scrollTop = parchment.scrollHeight;
          }
          if (charIndex >= fullText.length) {
            clearInterval(typeTimer);
            if (noteActions) noteActions.classList.remove("hidden");
          }
        }, speedMs);
      });
    }

    if (toCelebrationBtn) {
      toCelebrationBtn.addEventListener("click", () => {
        AudioEngine.playSfx("pop");
        goToPage(6);
      });
    }
  }

  // ==========================================================================
  // 11. PAGE 6 — THE BIRTHDAY CELEBRATION
  // ==========================================================================

  function initPage6() {
    const celImg = document.getElementById("celebration-photo-img");
    const candles = document.querySelectorAll("#candles-row .candle");
    const cakeTapArea = document.getElementById("cake-tap-area");
    const blowBtn = document.getElementById("blow-candles-btn");
    const micBtn = document.getElementById("mic-blow-btn");
    const postBox = document.getElementById("post-candle-celebration");
    const wishPrompt = document.getElementById("make-wish-prompt");
    const toQuestionBtn = document.getElementById("to-question-btn");

    if (CFG.photos && CFG.photos.celebrationPhoto && celImg) {
      celImg.src = CFG.photos.celebrationPhoto.src;
      celImg.alt = CFG.photos.celebrationPhoto.alt || "Tanishka";
      celImg.style.objectPosition = CFG.photos.celebrationPhoto.objectPosition || "center 20%";
    }

    let blownCount = 0;
    let celebrationTriggered = false;

    function checkAllBlown() {
      if (celebrationTriggered) return;
      const remaining = document.querySelectorAll("#candles-row .candle:not(.blown)").length;
      if (remaining === 0) {
        celebrationTriggered = true;
        AudioEngine.playSfx("horn");
        setTimeout(() => AudioEngine.playSfx("tada"), 250);
        Effects.launchConfetti(110);
        Effects.launchFireworks(3);

        if (wishPrompt) wishPrompt.textContent = "Make a wish ✨ — Candles blown out!";
        if (blowBtn) blowBtn.classList.add("hidden");
        if (micBtn) micBtn.classList.add("hidden");
        if (postBox) postBox.classList.remove("hidden");
      }
    }

    function blowSingleCandle(candle) {
      if (candle.classList.contains("blown")) return;
      candle.classList.add("blown");
      blownCount += 1;
      AudioEngine.playSfx("pop");
      checkAllBlown();
    }

    function blowAllCandles() {
      candles.forEach((c) => c.classList.add("blown"));
      checkAllBlown();
    }

    candles.forEach((candle) => {
      candle.addEventListener("click", () => blowSingleCandle(candle));
    });

    if (cakeTapArea) {
      cakeTapArea.addEventListener("click", blowAllCandles);
      cakeTapArea.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          blowAllCandles();
        }
      });
    }

    if (blowBtn) {
      blowBtn.addEventListener("click", blowAllCandles);
    }

    // Optional Microphone Blowing (Only after explicit click & permission)
    if (micBtn) {
      micBtn.addEventListener("click", async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          micBtn.textContent = "Mic unavailable — tap candles instead 🎂";
          return;
        }
        try {
          micBtn.textContent = "Listening… blow gently! 🌬️";
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const Ctx = window.AudioContext || window.webkitAudioContext;
          const ctx = new Ctx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);

          let active = true;
          const stopMic = () => {
            active = false;
            stream.getTracks().forEach((t) => t.stop());
            ctx.close().catch(() => {});
          };

          const monitor = () => {
            if (!active || celebrationTriggered) {
              stopMic();
              return;
            }
            analyser.getByteFrequencyData(data);
            const avg = data.reduce((a, b) => a + b, 0) / data.length;
            if (avg > 45) {
              stopMic();
              blowAllCandles();
              return;
            }
            requestAnimationFrame(monitor);
          };
          monitor();

          setTimeout(() => {
            if (active) {
              stopMic();
              if (!celebrationTriggered) {
                micBtn.textContent = "Tap candles to blow out 🕯️";
              }
            }
          }, 8000);
        } catch (_err) {
          micBtn.textContent = "Tap candles instead 🕯️";
        }
      });
    }

    if (toQuestionBtn) {
      toQuestionBtn.addEventListener("click", () => {
        AudioEngine.playSfx("pop");
        goToPage(7);
      });
    }
  }

  // ==========================================================================
  // 12. PAGE 7 — THE SPECIAL QUESTION
  // ==========================================================================

  function initPage7() {
    const finalImg = document.getElementById("final-photo-img");
    const qIntro = document.getElementById("q-intro");
    const qMain = document.getElementById("q-main");
    const qSub = document.getElementById("q-sub");
    const qClosing = document.getElementById("q-closing");

    const yesBtn = document.getElementById("answer-yes-btn");
    const timeBtn = document.getElementById("answer-time-btn");
    const buttonsWrap = document.getElementById("proposal-buttons");

    const responseBox = document.getElementById("answer-response-box");
    const resTitle = document.getElementById("response-title");
    const resBody = document.getElementById("response-body");
    const resSignoff = document.getElementById("response-signoff");
    const waBtn = document.getElementById("whatsapp-send-btn");

    if (CFG.photos && CFG.photos.finalPhoto && finalImg) {
      finalImg.src = CFG.photos.finalPhoto.src;
      finalImg.alt = CFG.photos.finalPhoto.alt || "Tanishka";
      finalImg.style.objectPosition = CFG.photos.finalPhoto.objectPosition || "center 30%";
    }

    if (CFG.questionLines) {
      if (qIntro) qIntro.textContent = CFG.questionLines.intro;
      if (qMain) qMain.textContent = CFG.questionLines.main;
      if (qSub) qSub.textContent = CFG.questionLines.sub;
      if (qClosing) qClosing.textContent = CFG.questionLines.closing;
    }

    const yesCfg = (CFG.answerMessages && CFG.answerMessages.yes) || {};
    const timeCfg = (CFG.answerMessages && CFG.answerMessages.time) || {};

    if (yesBtn && yesCfg.buttonText) yesBtn.textContent = yesCfg.buttonText;
    if (timeBtn && timeCfg.buttonText) timeBtn.textContent = timeCfg.buttonText;

    function configureWhatsApp(messageText) {
      if (!waBtn) return;
      const cleanNumber = (CFG.whatsappNumber || "").replace(/[^\d]/g, "");
      if (!cleanNumber) {
        waBtn.classList.add("hidden");
        return;
      }
      const encoded = encodeURIComponent(messageText || "");
      waBtn.href = `https://wa.me/${cleanNumber}?text=${encoded}`;
      waBtn.classList.remove("hidden");
    }

    function sendEmailNotification(choice) {
      const web3Key = (CFG.web3formsKey || "").trim();
      const email = (CFG.notifyEmail || "").trim();
      if (!web3Key && !email) return;

      const answerText =
        choice === "yes"
          ? yesCfg.buttonText || "Yes ❤️, I’d love to"
          : timeCfg.buttonText || "Mujhe thoda time chahiye 🤍";

      const istTime = new Date().toLocaleString("en-IN", {
        timeZone: CFG.timezone || "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      });

      if (web3Key) {
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: web3Key,
            subject: `Tanishka's Birthday Reply: ${answerText}`,
            from_name: CFG.herName || "Tanishka",
            Answer: answerText,
            Time_IST: istTime,
          }),
        }).catch(() => {});
        return;
      }

      fetch(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `Tanishka's Birthday Reply: ${answerText}`,
          _template: "table",
          _captcha: "false",
          From: CFG.herName || "Tanishka",
          Answer: answerText,
          Time_IST: istTime,
        }),
      }).catch(() => {
        // Keep UI smooth and silent even if offline or blocked
      });
    }

    function showResponse(choice) {
      if (buttonsWrap) buttonsWrap.classList.add("hidden");
      if (responseBox) responseBox.classList.remove("hidden");

      sendEmailNotification(choice);

      if (choice === "yes") {
        if (resTitle) resTitle.textContent = yesCfg.title || "";
        if (resBody) resBody.textContent = yesCfg.body || "";
        if (resSignoff) resSignoff.textContent = yesCfg.signoff || "";

        AudioEngine.setTargetVolume(0.75);
        AudioEngine.playSfx("tada");
        Effects.launchConfetti(120);
        Effects.launchFireworks(4);
        Effects.startAmbient("heart-rain");
        configureWhatsApp(yesCfg.whatsappText);
      } else {
        if (resTitle) resTitle.textContent = timeCfg.title || "";
        if (resBody) resBody.textContent = timeCfg.body || "";
        if (resSignoff) resSignoff.textContent = timeCfg.signoff || "";

        configureWhatsApp(timeCfg.whatsappText);
      }
    }

    if (yesBtn) yesBtn.addEventListener("click", () => showResponse("yes"));
    if (timeBtn) timeBtn.addEventListener("click", () => showResponse("time"));
  }

  // ==========================================================================
  // ASSET PRELOADER (Eagerly cache & decode all photos so zero render delay)
  // ==========================================================================

  function preloadAllPhotos() {
    if (!CFG.photos) return;
    const urls = new Set();
    ["storyMine", "storyHers", "notePhoto", "celebrationPhoto", "finalPhoto"].forEach((key) => {
      if (CFG.photos[key] && CFG.photos[key].src) {
        urls.add(CFG.photos[key].src);
      }
    });
    if (Array.isArray(CFG.photos.gallery)) {
      CFG.photos.gallery.forEach((p) => {
        if (p && p.src) urls.add(p.src);
      });
    }
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
  }

  // ==========================================================================
  // BOOTSTRAP
  // ==========================================================================

  document.addEventListener("DOMContentLoaded", () => {
    AudioEngine.preload();
    preloadAllPhotos();
    initCountdown();
    initBackButton();
    initEasterEgg();
    initPage1();
    initPage2();
    initPage3();
    initPage4();
    initPage5();
    initPage6();
    initPage7();
  });
})();
