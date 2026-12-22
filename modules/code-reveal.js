// Code background — hidden code text behind the whole page, laid out in
// full-width rows so a revealed patch reads as continuous code rather than
// stripes. Wherever the pointer hovers, letters near it flicker through random
// characters, settle into blue, then fade out behind it. A click sends out a
// burst. Off for reduced motion.

export function initCodeReveal() {
  if (!document.body || document.querySelector(".hackfx") || !window.requestAnimationFrame) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // The code hidden down the page — grfn's world: Rust, C++, homebrew, mods.
  const SRC = [
    'use grfn::{ps5, quest, rust, cpp};',
    'use std::fs::{self, File};',
    '',
    '// prosperoblox — native android on ps5',
    'let loader = hydroid::boot("PPSA90001")?;',
    'let apk = android::mount(&loader)?;',
    'loader.launch(apk)?;',
    '',
    '// vivify-quest — pc mods on standalone vr',
    'unsafe fn hook_vivify(quest: &mut Quest) {',
    '    quest.enable_feature("replay");',
    '    quest.enable_feature("custom_sabers");',
    '}',
    '',
    '// freesabers — beat saber quest 1.40.8',
    'impl Saber for CustomSaber {',
    '    fn color(&self) -> Color { self.rgb }',
    '    fn trail(&self) -> Trail { Trail::neon() }',
    '}',
    '',
    'let repos = Library::fetch("donoigabriel6-a11y")?;',
    'for repo in repos.pinned().take(5) {',
    '    println!("{} ★ {}", repo.name, repo.stars);',
    '}',
    '',
    '// offline launcher — rust, work in progress',
    'async fn launch(args: &Args) -> Result<()> {',
    '    let profile = Profile::offline(args.user)?;',
    '    Launcher::new(profile).run().await',
    '}',
    '',
    '// accessibility tooling — remap every input',
    'let input = Input::remap(Controller::DualSense);',
    'if input.needs_labels() { ui::label_everything(); }',
    '',
    'const stack = ["rust", "c++", "typescript", "python"];',
    'const focus = stack.map(s => `build with ${s}`);',
    '',
    'echo "31 repos · 480 contributions · always building"',
    'git push origin main && cargo build --release',
    '',
    '0x5053 0x35 0x5155 0x4553 0x54 :: homebrew',
    '',
  ];

  const NOISE = "01<>{}[]()/\\|=+-*_;:.$#&%!?~^abcdefxyz0123456789ABCDEF";
  const FONT = 13;
  const FONT_SPEC = `400 ${FONT}px "JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace`;
  const ROW = 18;
  const RADIUS = 115;
  const FADE_MS = 450;
  const RING = 512; // row ring buffer: lit rows above the viewport are recycled
  const COLOR_BRIGHT = "#60a5fa";
  const COLOR_BASE = "#3b82f6";

  const canvas = document.createElement("canvas");
  canvas.className = "hackfx";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  let W = 0;
  let H = 0;
  let cw = 9;
  let cols = 0;
  let rows = 0;
  let lit = new Float32Array(0);
  let litAt = new Float64Array(0);
  let flick = new Uint8Array(0);
  let noise = new Uint8Array(0);
  const owner = new Int32Array(RING).fill(-1);

  // Each source line repeats across the full viewport width, and non-empty
  // lines cycle down every row, so any revealed patch is filled with code
  // instead of leaving blank column gaps.
  let rowText = [];
  const LINES = SRC.map((line) => line.replace(/\s+$/, "")).filter((line) => line.length > 0);

  // Pointer / touch state
  let mx = 0;
  let my = 0;
  let lx = 0;
  let ly = 0;
  let over = false;
  let hasLast = false;
  const bursts = [];

  function buildRows() {
    rowText = LINES.map((line) => {
      let s = line;
      while (s.length < cols) s += "  " + line;
      return s.slice(0, cols);
    });
  }

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = FONT_SPEC;
    ctx.textBaseline = "top";

    cw = Math.ceil(ctx.measureText("0").width) + 1;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ROW) + 1;

    lit = new Float32Array(cols * RING);
    litAt = new Float64Array(cols * RING);
    flick = new Uint8Array(cols * RING);
    noise = new Uint8Array(cols * RING);
    owner.fill(-1);

    buildRows();
  }

  // The character of the hidden code at column c, page row.
  function codeAt(c, row) {
    const line = rowText[row % rowText.length] || "";
    return line.charAt(c);
  }

  function heatOf(i, t) {
    const h = lit[i];
    return h ? h * Math.exp(-(t - litAt[i]) / FADE_MS) : 0;
  }

  function slotFor(row) {
    const s = row % RING;
    if (owner[s] !== row) {
      owner[s] = row;
      lit.fill(0, s * cols, (s + 1) * cols);
      flick.fill(0, s * cols, (s + 1) * cols);
    }
    return s;
  }

  // Light every cell within `radius` of (x, y), scaled by power.
  function brush(x, y, radius, power, t) {
    const cc = Math.floor(x / cw);
    const cr = Math.floor(y / ROW);
    const rc = Math.ceil(radius / cw);
    const rr = Math.ceil(radius / ROW);

    for (let r = Math.max(0, cr - rr); r <= cr + rr; r++) {
      let s = -1;
      const c1 = Math.min(cols - 1, cc + rc);
      for (let c = Math.max(0, cc - rc); c <= c1; c++) {
        const dx = (c + 0.5) * cw - x;
        const dy = (r + 0.5) * ROW - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist >= radius) continue;

        if (s < 0) s = slotFor(r);
        const f = 1 - dist / radius;
        const h = f * f * power;
        const i = s * cols + c;
        const prev = heatOf(i, t);

        // Freshly lit letters scramble for a few frames before settling.
        if (prev < 0.1 && h >= 0.3) {
          flick[i] = 4 + ((Math.random() * 5) | 0);
          noise[i] = (Math.random() * NOISE.length) | 0;
        }
        if (h > prev) {
          lit[i] = h;
          litAt[i] = t;
        }
      }
    }
  }

  // Stamp the brush along a segment so fast movement leaves an unbroken trail.
  function stroke(x0, y0, x1, y1, radius, power, t) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    if (dist > 1200) {
      brush(x1, y1, radius, power, t);
      return;
    }
    const steps = Math.max(1, Math.ceil(dist / (radius / 3)));
    for (let s = 1; s <= steps; s++) {
      brush(
        x0 + ((x1 - x0) * s) / steps,
        y0 + ((y1 - y0) * s) / steps,
        radius,
        power,
        t
      );
    }
  }

  function frame(t) {
    const sy = window.scrollY || window.pageYOffset || 0;

    if (over) {
      const y = my + sy;
      if (hasLast) stroke(lx, ly, mx, y, RADIUS, 1, t);
      else brush(mx, y, RADIUS, 1, t);
      lx = mx;
      ly = y;
      hasLast = true;
    } else {
      hasLast = false;
    }

    while (bursts.length) {
      const p = bursts.pop();
      brush(p[0], p[1] + sy, RADIUS * 1.7, 1, t);
    }

    ctx.clearRect(0, 0, W, H);

    const first = Math.floor(sy / ROW);
    const shift = first * ROW - sy;

    for (let r = 0; r < rows; r++) {
      const row = first + r;
      if (row < 0) continue;
      const s = row % RING;
      if (owner[s] !== row) continue;

      const y = r * ROW + shift + 2;
      for (let c = 0; c < cols; c++) {
        const i = s * cols + c;
        const h = heatOf(i, t);
        if (h < 0.02) {
          if (lit[i]) lit[i] = 0;
          continue;
        }

        let ch;
        const scrambling = flick[i] > 0;
        if (scrambling) {
          // New random character every few frames: reads as decoding, not strobing.
          if (--flick[i] % 4 === 0) {
            noise[i] = (Math.random() * NOISE.length) | 0;
          }
          ch = NOISE[noise[i]];
        } else {
          ch = codeAt(c, row);
        }
        if (ch === " ") continue;

        ctx.globalAlpha = Math.min(1, h * 1.15) * (scrambling ? 0.55 : 0.75);
        ctx.fillStyle = h > 0.72 ? COLOR_BRIGHT : COLOR_BASE;
        ctx.fillText(ch, c * cw, y);
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  // Pointer events
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      over = true;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      bursts.push([e.clientX, e.clientY]);
      if (e.pointerType !== "touch") {
        mx = e.clientX;
        my = e.clientY;
        over = true;
      }
    },
    { passive: true }
  );

  document.documentElement.addEventListener("mouseleave", () => {
    over = false;
    hasLast = false;
  });

  // Phones: a finger leaves a trail as it scrolls and for a moment after.
  window.addEventListener(
    "touchstart",
    (e) => {
      const t = e.touches[0];
      if (t) {
        hasLast = false;
        mx = t.clientX;
        my = t.clientY;
        over = true;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      const t = e.touches[0];
      if (t) {
        mx = t.clientX;
        my = t.clientY;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    () => {
      over = false;
      hasLast = false;
    },
    { passive: true }
  );

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 150);
  });

  layout();
  // Measure again once the code font has loaded (its letters are wider/narrower).
  if (document.fonts && document.fonts.load) {
    document.fonts.load(`${FONT}px "JetBrains Mono"`).then(layout, () => {});
  }
  requestAnimationFrame(frame);
}
