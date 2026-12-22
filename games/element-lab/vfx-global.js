/* Full-Viewport (100vw x 100vh) Cinema VFX Engine for Element Craft Lab
 * Composites high-resolution black-background VFX sprites via additive 'screen'
 * blending across the ENTIRE webpage, combined with live shockwave rings,
 * glass shards, radial blast cracks, thermal flashes, confetti, and whole-page shake.
 */
(() => {
  "use strict";

  const SPRITE_URLS = {
    nuke: "./assets/vfx/vfx-nuke.jpg",
    boom: "./assets/vfx/vfx-boom.jpg",
    toxic: "./assets/vfx/vfx-toxic.jpg",
    celebrate: "./assets/vfx/vfx-celebrate.jpg",
  };

  const sprites = {};
  for (const [k, url] of Object.entries(SPRITE_URLS)) {
    const img = new Image();
    img.src = url;
    sprites[k] = img;
  }

  let canvas = null;
  let ctx = null;
  let vw = 1280;
  let vh = 800;
  let dpr = 1;
  let rafId = 0;
  let lastTs = 0;

  const activeOverlays = [];
  const shockwaves = [];
  const particles = [];
  const shards = [];
  const cracks = [];
  const bolts = [];
  let flash = { alpha: 0, color: "#ffffff", decay: 1.8 };
  let vignette = { alpha: 0, color: "#22c55e", decay: 0.7 };

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.getElementById("fx-global-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "fx-global-canvas";
      document.body.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas || !ctx) return;
    vw = window.innerWidth || 1280;
    vh = window.innerHeight || 800;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerPageShake(cls, durationMs) {
    const app = document.getElementById("app") || document.body;
    app.classList.remove("fx-shake-nuke", "fx-shake-boom", "fx-shake-toxic");
    void app.offsetWidth; // force reflow so repeated blasts re-trigger
    app.classList.add(cls);
    window.setTimeout(() => app.classList.remove(cls), durationMs);
  }

  function spawnCracks(ox, oy, count) {
    cracks.length = 0;
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + rand(-0.18, 0.18);
      const pts = [{ x: ox, y: oy }];
      let cx = ox;
      let cy = oy;
      let ang = baseAngle;
      const segs = Math.floor(rand(5, 9));
      const step = Math.max(vw, vh) * rand(0.08, 0.14);
      for (let s = 0; s < segs; s++) {
        ang += rand(-0.28, 0.28);
        cx += Math.cos(ang) * step;
        cy += Math.sin(ang) * step;
        pts.push({ x: cx, y: cy });
      }
      cracks.push({ pts, life: 1.55, max: 1.55 });
    }
  }

  function trigger(kind, screenX, screenY, opts = {}) {
    ensureCanvas();
    const ox = Number.isFinite(screenX) ? screenX : vw * 0.5;
    const oy = Number.isFinite(screenY) ? screenY : vh * 0.5;
    const maxDim = Math.max(vw, vh);

    if (kind === "nuke") {
      const isH = !!opts.isH;
      triggerPageShake("fx-shake-nuke", 900);
      flash = { alpha: 0.96, color: isH ? "#e0f2fe" : "#fffbeb", decay: 1.15 };
      vignette = { alpha: 0.72, color: isH ? "#0284c7" : "#dc2626", decay: 0.36 };
      spawnCracks(ox, oy, 11);

      // Towering full-viewport cinema mushroom cloud rising from lower-center
      activeOverlays.push({
        sprite: sprites.nuke,
        x: vw * 0.5,
        y: vh * 0.54,
        startScale: 0.22,
        endScale: 1.24,
        riseY: -vh * 0.1,
        rot: 0,
        rotSpeed: 0,
        t: 0,
        dur: 2.35,
        peakAlpha: 1.0,
        tint: isH ? "rgba(56,189,248,0.22)" : null,
      });
      // Secondary fireball bloom right at blast origin
      activeOverlays.push({
        sprite: sprites.boom,
        x: ox,
        y: oy,
        startScale: 0.2,
        endScale: 1.45,
        riseY: 0,
        rot: rand(0, Math.PI * 2),
        rotSpeed: 0.35,
        t: 0,
        dur: 1.1,
        peakAlpha: 0.95,
      });

      // 3 giant Mach shockwaves sweeping past all 4 edges of the browser window
      [0, 0.12, 0.28].forEach((delay, idx) => {
        shockwaves.push({
          x: ox,
          y: oy,
          r: 20,
          maxR: maxDim * (1.15 + idx * 0.22),
          color: idx === 0 ? "#ffffff" : isH ? "#38bdf8" : "#fb923c",
          width: 18 - idx * 4,
          t: -delay,
          dur: 0.95 + idx * 0.2,
        });
      });

      // 150 embers & fireballs across the entire screen
      const cols = isH
        ? ["#ffffff", "#7dd3fc", "#38bdf8", "#fde047", "#f97316"]
        : ["#ffffff", "#fef08a", "#fb923c", "#ef4444", "#b91c1c"];
      for (let i = 0; i < 150; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(180, maxDim * 1.15);
        particles.push({
          x: ox + rand(-40, 40),
          y: oy + rand(-40, 40),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(60, 260),
          r: rand(3, 11),
          color: cols[i % cols.length],
          life: rand(1.1, 2.2),
          max: 2.2,
          gravity: 360,
          shape: i % 4 === 0 ? "spark" : "circle",
        });
      }
    } else if (kind === "boom") {
      triggerPageShake("fx-shake-boom", 580);
      flash = { alpha: 0.78, color: "#ffedd5", decay: 1.9 };
      vignette = { alpha: 0.58, color: "#ea580c", decay: 0.55 };
      spawnCracks(ox, oy, 7);

      activeOverlays.push({
        sprite: sprites.boom,
        x: ox,
        y: oy,
        startScale: 0.18,
        endScale: 1.28,
        riseY: -20,
        rot: rand(0, Math.PI * 2),
        rotSpeed: rand(-0.5, 0.5),
        t: 0,
        dur: 1.25,
        peakAlpha: 1.0,
      });

      [0, 0.1].forEach((delay, idx) => {
        shockwaves.push({
          x: ox,
          y: oy,
          r: 16,
          maxR: maxDim * (0.95 + idx * 0.2),
          color: idx === 0 ? "#fef08a" : "#f97316",
          width: 14 - idx * 4,
          t: -delay,
          dur: 0.75 + idx * 0.15,
        });
      });

      // Flying glass shards across the entire page!
      for (let i = 0; i < 34; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(240, maxDim * 0.95);
        shards.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(100, 320),
          size: rand(8, 22),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-12, 12),
          life: rand(0.9, 1.5),
          max: 1.5,
        });
      }

      const cols = ["#ffffff", "#fde047", "#f97316", "#ef4444"];
      for (let i = 0; i < 95; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(140, maxDim * 0.9);
        particles.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(40, 200),
          r: rand(2.5, 8.5),
          color: cols[i % cols.length],
          life: rand(0.75, 1.45),
          max: 1.45,
          gravity: 520,
          shape: "spark",
        });
      }
    } else if (kind === "toxic") {
      const isNuclear = !!opts.isNuclear;
      triggerPageShake("fx-shake-toxic", 520);
      flash = { alpha: 0.45, color: isNuclear ? "#38bdf8" : "#4ade80", decay: 1.4 };
      vignette = { alpha: 0.68, color: isNuclear ? "#0284c7" : "#16a34a", decay: 0.42 };

      activeOverlays.push({
        sprite: sprites.toxic,
        x: vw * 0.5,
        y: vh * 0.5,
        startScale: 0.35,
        endScale: 1.38,
        riseY: -35,
        rot: rand(0, Math.PI * 2),
        rotSpeed: 0.42,
        t: 0,
        dur: 1.85,
        peakAlpha: 0.95,
      });

      shockwaves.push({
        x: ox,
        y: oy,
        r: 20,
        maxR: maxDim * 1.0,
        color: isNuclear ? "#38bdf8" : "#4ade80",
        width: 12,
        t: 0,
        dur: 0.95,
      });

      const cols = isNuclear ? ["#38bdf8", "#bae6fd", "#0ea5e9"] : ["#4ade80", "#a3e635", "#22c55e"];
      for (let i = 0; i < 85; i++) {
        particles.push({
          x: rand(0, vw),
          y: vh + rand(10, 120),
          vx: rand(-55, 55),
          vy: -rand(160, 480),
          r: rand(6, 22),
          color: cols[i % cols.length],
          life: rand(1.1, 1.9),
          max: 1.9,
          gravity: -60,
          shape: "bubble",
        });
      }
    } else if (kind === "ice") {
      flash = { alpha: 0.52, color: "#e0f2fe", decay: 2.2 };
      vignette = { alpha: 0.52, color: "#38bdf8", decay: 0.85 };
      shockwaves.push({
        x: ox,
        y: oy,
        r: 18,
        maxR: maxDim * 0.95,
        color: "#7dd3fc",
        width: 12,
        t: 0,
        dur: 0.65,
      });
      for (let i = 0; i < 72; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(180, maxDim * 0.85);
        particles.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: rand(4, 10),
          color: i % 2 === 0 ? "#ffffff" : "#38bdf8",
          life: rand(0.65, 1.15),
          max: 1.15,
          gravity: 160,
          shape: "diamond",
        });
      }
    } else if (kind === "electric") {
      flash = { alpha: 0.48, color: "#e0e7ff", decay: 2.6 };
      vignette = { alpha: 0.45, color: "#6366f1", decay: 1.1 };
      triggerPageShake("fx-shake-toxic", 340);
      // Generate 7 branching full-screen lightning bolts radiating from flask across the viewport!
      for (let b = 0; b < 7; b++) {
        const angle = (b / 7) * Math.PI * 2 + rand(-0.25, 0.25);
        const pts = [{ x: ox, y: oy }];
        let cx = ox;
        let cy = oy;
        const segs = 7;
        const step = maxDim * 0.13;
        for (let s = 0; s < segs; s++) {
          const jitter = rand(-0.48, 0.48);
          cx += Math.cos(angle + jitter) * step;
          cy += Math.sin(angle + jitter) * step;
          pts.push({ x: cx, y: cy });
        }
        bolts.push({ pts, life: 0.42 + rand(0, 0.18), max: 0.6, color: b % 2 === 0 ? "#38bdf8" : "#c084fc" });
      }
      for (let i = 0; i < 48; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(160, maxDim * 0.8);
        particles.push({
          x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          r: rand(2.5, 6), color: i % 2 === 0 ? "#7dd3fc" : "#e879f9",
          life: rand(0.45, 0.85), max: 0.85, gravity: 80, shape: "spark",
        });
      }
    } else if (kind === "fire") {
      flash = { alpha: 0.36, color: "#ffedd5", decay: 2.0 };
      vignette = { alpha: 0.55, color: "#ea580c", decay: 0.85 };
      for (let i = 0; i < 75; i++) {
        particles.push({
          x: rand(0, vw),
          y: vh + rand(5, 80),
          vx: rand(-60, 60),
          vy: -rand(240, 620),
          r: rand(4, 14),
          color: i % 3 === 0 ? "#fef08a" : i % 3 === 1 ? "#f97316" : "#ef4444",
          life: rand(0.7, 1.3),
          max: 1.3,
          gravity: -120,
          shape: "spark",
        });
      }
    } else if (kind === "celebrate") {
      flash = { alpha: 0.42, color: "#fef9c3", decay: 2.0 };
      activeOverlays.push({
        sprite: sprites.celebrate,
        x: ox,
        y: oy,
        startScale: 0.2,
        endScale: 1.18,
        riseY: 0,
        rot: 0,
        rotSpeed: 0.55,
        t: 0,
        dur: 1.35,
        peakAlpha: 0.95,
      });
      shockwaves.push({
        x: ox,
        y: oy,
        r: 18,
        maxR: maxDim * 0.9,
        color: "#fbbf24",
        width: 10,
        t: 0,
        dur: 0.72,
      });
      const cols = ["#f59e0b", "#10b981", "#38bdf8", "#ec4899", "#facc15", "#a855f7"];
      for (let i = 0; i < 110; i++) {
        particles.push({
          x: rand(0, vw),
          y: rand(-vh * 0.25, vh * 0.2),
          vx: rand(-130, 130),
          vy: rand(180, 520),
          r: rand(5, 11),
          color: cols[i % cols.length],
          life: rand(1.1, 1.9),
          max: 1.9,
          gravity: 220,
          shape: "confetti",
          rot: rand(0, Math.PI * 2),
          vrot: rand(-9, 9),
        });
      }
    }

    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    ctx.clearRect(0, 0, vw, vh);
    const maxDim = Math.max(vw, vh);

    // 1. Full-screen edge vignette (scorch / toxic / frost)
    if (vignette.alpha > 0.005) {
      const grad = ctx.createRadialGradient(vw * 0.5, vh * 0.5, maxDim * 0.18, vw * 0.5, vh * 0.5, maxDim * 0.72);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, vignette.color);
      ctx.save();
      ctx.globalAlpha = vignette.alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
      vignette.alpha = Math.max(0, vignette.alpha - vignette.decay * dt);
    }

    // 2. Cinema-grade full-screen VFX sprites with additive 'screen' blending
    for (let i = activeOverlays.length - 1; i >= 0; i--) {
      const o = activeOverlays[i];
      o.t += dt;
      if (o.t >= o.dur) {
        activeOverlays.splice(i, 1);
        continue;
      }
      const p = o.t / o.dur;
      const easeOut = 1 - Math.pow(1 - p, 3);
      const scale = o.startScale + (o.endScale - o.startScale) * easeOut;
      const alpha = p < 0.15 ? (p / 0.15) * o.peakAlpha : (1 - (p - 0.15) / 0.85) * o.peakAlpha;
      const drawSize = maxDim * scale;

      if (o.sprite && o.sprite.complete && o.sprite.naturalWidth > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(o.x, o.y + o.riseY * easeOut);
        ctx.rotate(o.rot + o.rotSpeed * o.t);
        ctx.drawImage(o.sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
        ctx.restore();
      }
    }

    // 3. Expanding full-viewport shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.t += dt;
      if (sw.t < 0) continue;
      if (sw.t >= sw.dur) {
        shockwaves.splice(i, 1);
        continue;
      }
      const p = sw.t / sw.dur;
      const ease = 1 - Math.pow(1 - p, 2.6);
      const r = sw.r + (sw.maxR - sw.r) * ease;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.9);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, sw.width * (1 - p));
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Radial cracked-glass stress lines on heavy blasts
    for (let i = cracks.length - 1; i >= 0; i--) {
      const cr = cracks[i];
      cr.life -= dt;
      if (cr.life <= 0) {
        cracks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(0.65, (cr.life / cr.max) * 0.72);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cr.pts[0].x, cr.pts[0].y);
      for (let k = 1; k < cr.pts.length; k++) ctx.lineTo(cr.pts[k].x, cr.pts[k].y);
      ctx.stroke();
      ctx.restore();
    }

    // 4b. Full-screen branching high-voltage lightning bolts
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.life -= dt;
      if (b.life <= 0) {
        bolts.splice(i, 1);
        continue;
      }
      const a = Math.max(0, b.life / b.max);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = a;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 6;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(b.pts[0].x, b.pts[0].y);
      for (let k = 1; k < b.pts.length; k++) ctx.lineTo(b.pts[k].x, b.pts[k].y);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }

    // 5. Flying glass shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const sh = shards[i];
      sh.life -= dt;
      if (sh.life <= 0) {
        shards.splice(i, 1);
        continue;
      }
      sh.vy += 880 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.vrot * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (sh.life / sh.max) * 0.85);
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = "rgba(224, 242, 254, 0.88)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -sh.size * 0.6);
      ctx.lineTo(sh.size * 0.45, sh.size * 0.4);
      ctx.lineTo(-sh.size * 0.5, sh.size * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. Full-screen particles (embers, sparks, toxic bubbles, ice crystals, confetti)
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const a = Math.max(0, pt.life / pt.max);

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      if (pt.shape === "confetti") {
        pt.rot += pt.vrot * dt;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillRect(-pt.r * 0.7, -pt.r * 0.35, pt.r * 1.4, pt.r * 0.7);
      } else if (pt.shape === "diamond") {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-pt.r * 0.5, -pt.r * 0.5, pt.r, pt.r);
      } else if (pt.shape === "bubble") {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = a * 0.25;
        ctx.fill();
      } else if (pt.shape === "spark") {
        ctx.globalCompositeOperation = "screen";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Blinding full-viewport thermal flash
    if (flash.alpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = flash.alpha;
      ctx.fillStyle = flash.color;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
      flash.alpha = Math.max(0, flash.alpha - flash.decay * dt);
    }

    const busy =
      activeOverlays.length > 0 ||
      shockwaves.length > 0 ||
      particles.length > 0 ||
      shards.length > 0 ||
      cracks.length > 0 ||
      bolts.length > 0 ||
      flash.alpha > 0.005 ||
      vignette.alpha > 0.005;

    if (busy) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

  window.GlobalLabVFX = { trigger };
})();
