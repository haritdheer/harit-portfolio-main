import React, { useEffect, useRef } from "react";

/* ─── Endless strike animation ──────────────────────────────────────
   A three-jet formation (2× Rafale, 1× Su-30MKI) holds position while the
   ground scrolls past. Camps are laid out along an infinite world axis and
   each jet in turn strikes every third camp. Everything is a pure function
   of the global frame `t`, so the animation never resets or repeats.      */

const SCROLL  = 0.8;   // world px the ground moves per frame
const SPACING = 96;    // world px between camps
const MISSILE = 52;    // frames from release to impact
const LEAD    = 80;    // camp must be this far ahead of its jet at release
const LOCK    = 38;    // frames of lock-on before release
const SCALE   = 2;     // draw at 2× for crisp lines on every screen

// enemy air traffic
const E_START = 150;   // frame the first enemy appears
const E_EVERY = 260;   // frames between enemies
const E_SPEED = 1.0;   // screen px per frame, flying left
const AAM     = 45;    // air-to-air missile flight, frames
const A_LOCK  = 32;    // frames of lock-on before launch
const WRECK   = 75;    // frames a wreck stays visible

const BLUE  = "0,212,255";
const RED   = "255,68,68";
const GREEN = "0,255,136";
const FOE   = "90,235,110";   // hostile aircraft
const AMBER = "255,170,60";

const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const StrikeCanvas = ({ width = 340, height = 230 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = width;
    const H = height;
    const START = W + 30; // world x of camp #0 (just off-screen right)

    /* ── world ── */
    const groundY = (wx) => H - 46 + Math.sin(wx * 0.03) * 6 + Math.sin(wx * 0.083 + 1.3) * 3;
    const ridgeY  = (wx) => H - 86 + Math.sin(wx * 0.019 + 0.6) * 15 + Math.sin(wx * 0.057) * 7;

    const JETS = [
      // kept below y≈48 so the jets never overlap the HUD text
      { type: "rafale", label: "RAFALE",   x: W * 0.62, y: 56, phase: 0.0 },
      { type: "su30",   label: "SU-30MKI", x: W * 0.42, y: 88, phase: 1.9 },
      { type: "rafale", label: "RAFALE",   x: W * 0.20, y: 64, phase: 3.4 },
    ];
    const jetY = (j, t) => j.y + Math.sin(t * 0.045 + j.phase) * 3;

    // every 4th ground target is an S-300 air-defence site, the rest are building compounds
    const isSam = (k) => k % 4 === 3;
    const camp = (k) => {
      const wx = START + k * SPACING;
      const jet = JETS[k % JETS.length];
      const release = (wx - jet.x - LEAD) / SCROLL;
      return { k, wx, wy: groundY(wx) - 2, jet, release, impact: release + MISSILE, sam: isSam(k) };
    };

    // world-space missile path from the jet (at release) to the camp
    const missileAt = (c, u) => {
      const camR = c.release * SCROLL;
      const p0x = c.jet.x + camR + 4, p0y = jetY(c.jet, c.release) + 7;
      const cx  = p0x + 55,           cy  = p0y + 8;
      const k = 1 - u;
      return {
        x: k * k * p0x + 2 * k * u * cx + u * u * c.wx,
        y: k * k * p0y + 2 * k * u * cy + u * u * (c.wy - 3),
      };
    };

    /* ── hostile aircraft: enter from the right, shot down before reaching us ── */
    const FIRE_X = W - 20;                       // enemy screen x at missile launch
    const enemy = (e) => {
      const spawn  = E_START + e * E_EVERY;
      const fire   = spawn + (W + 40 - FIRE_X) / E_SPEED;
      const kill   = fire + AAM;
      return {
        e, spawn, fire, kill,
        type:  e % 2 ? "j10" : "f16",
        label: e % 2 ? "J-10" : "F-16",
        baseY: 58 + rand(e * 13 + 1) * 40,   // stays clear of the HUD counters
        shooter: JETS[e % 2],           // the two forward jets take air shots
      };
    };
    const enemyX = (en, t) => W + 40 - (t - en.spawn) * E_SPEED;
    const enemyY = (en, t) => en.baseY + Math.sin(t * 0.05 + en.e) * 2;

    const aamAt = (en, u) => {
      const s = en.shooter;
      const p0x = s.x + 16, p0y = jetY(s, en.fire);
      const p2x = enemyX(en, en.kill), p2y = enemyY(en, en.kill);
      const cx = (p0x + p2x) / 2, cy = Math.min(p0y, p2y) - 22;
      const k = 1 - u;
      return {
        x: k * k * p0x + 2 * k * u * cx + u * u * p2x,
        y: k * k * p0y + 2 * k * u * cy + u * u * p2y,
      };
    };

    const airKills = (t) => {
      const n = Math.floor((t - E_START - (W + 40 - FIRE_X) / E_SPEED - AAM) / E_EVERY) + 1;
      return Math.max(0, n);
    };

    // ground targets destroyed so far, split into camps and S-300 sites
    // (closed form, so it stays cheap forever). Jet j hits targets k = 3m + j.
    const destroyedCount = (t) => {
      let total = 0, sams = 0;
      JETS.forEach((jet, j) => {
        const thr = SCROLL * (t - MISSILE) + jet.x + LEAD;
        const m = Math.floor((thr - START - j * SPACING) / (SPACING * JETS.length));
        if (m < 0) return;
        const hits = m + 1;
        total += hits;
        // (3m + j) % 4 repeats every 4 values of m
        for (let r = 0; r < 4; r++) {
          if (isSam(3 * r + j)) sams += Math.floor(hits / 4) + (r < hits % 4 ? 1 : 0);
        }
      });
      return { camps: total - sams, sams };
    };

    /* ── drawing ── */
    const drawTerrain = (cam) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 3) ctx.lineTo(x, ridgeY(x + cam * 0.45));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = "rgba(0,45,80,0.35)";
      ctx.fill();
      ctx.strokeStyle = `rgba(${BLUE},0.22)`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) ctx.lineTo(x, groundY(x + cam));
      ctx.lineTo(W, H);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, H - 64, 0, H);
      g.addColorStop(0, "rgba(4,24,44,0.97)");
      g.addColorStop(1, "rgba(2,10,22,1)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = `rgba(${BLUE},0.7)`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // ground grid ticks scrolling with the world
      ctx.strokeStyle = `rgba(${BLUE},0.12)`;
      ctx.lineWidth = 0.6;
      const off = cam % 24;
      for (let x = -off; x < W; x += 24) {
        const gy = groundY(x + cam);
        ctx.beginPath();
        ctx.moveTo(x, gy + 6);
        ctx.lineTo(x - 10, H);
        ctx.stroke();
      }
    };

    const groundStyle = (destroyed) => {
      ctx.fillStyle   = destroyed ? "rgba(28,16,14,0.97)" : "rgba(12,36,58,0.97)";
      ctx.strokeStyle = destroyed ? "rgba(150,75,40,0.75)" : `rgba(${BLUE},0.9)`;
      ctx.lineWidth = 1;
    };

    // compound of 3 flat-roofed buildings; collapses into jagged rubble when hit
    const drawBuildings = (sx, sy, destroyed, seed) => {
      const base = sy + 3;
      const blocks = [
        { dx: -17, w: 10, h: 11 + rand(seed + 1) * 4 },
        { dx:  -5, w: 11, h: 17 + rand(seed + 2) * 4 },
        { dx:   8, w:  9, h:  9 + rand(seed + 3) * 4 },
      ];
      blocks.forEach((b, i) => {
        const x0 = sx + b.dx, x1 = x0 + b.w;
        groundStyle(destroyed);
        ctx.beginPath();
        if (destroyed) {
          // broken stumps with a jagged top
          const h = b.h * 0.4;
          ctx.moveTo(x0, base);
          ctx.lineTo(x0, base - h * (0.6 + rand(seed * 5 + i) * 0.5));
          ctx.lineTo(x0 + b.w * 0.3, base - h * 1.1);
          ctx.lineTo(x0 + b.w * 0.55, base - h * 0.5);
          ctx.lineTo(x0 + b.w * 0.8, base - h * (0.8 + rand(seed * 9 + i) * 0.4));
          ctx.lineTo(x1, base - h * 0.4);
          ctx.lineTo(x1, base);
        } else {
          ctx.rect(x0, base - b.h, b.w, b.h);
        }
        ctx.fill();
        ctx.stroke();
        if (destroyed) return;
        // lit windows
        for (let wy = base - b.h + 3; wy < base - 3; wy += 4) {
          for (let wx = x0 + 2; wx < x1 - 2; wx += 3.5) {
            const on = rand(seed * 13 + wx * 3 + wy) > 0.35;
            ctx.fillStyle = on ? "rgba(255,200,110,0.75)" : "rgba(0,212,255,0.18)";
            ctx.fillRect(wx, wy, 1.6, 1.6);
          }
        }
      });
      if (destroyed) {
        // rubble at the foot of the compound
        ctx.fillStyle = "rgba(120,80,60,0.7)";
        for (let i = 0; i < 10; i++) {
          ctx.fillRect(sx - 18 + rand(seed * 3 + i) * 36, base - rand(seed * 7 + i) * 3, 1.6, 1.4);
        }
      } else {
        // antenna on the tallest block
        const tall = blocks[1];
        ctx.strokeStyle = `rgba(${BLUE},0.8)`;
        ctx.beginPath();
        ctx.moveTo(sx + tall.dx + tall.w * 0.7, base - tall.h);
        ctx.lineTo(sx + tall.dx + tall.w * 0.7, base - tall.h - 6);
        ctx.stroke();
      }
    };

    // S-300 site: launcher truck with 4 raised missile canisters + rotating search radar
    const drawSam = (sx, sy, destroyed, t, seed) => {
      const base = sy + 2;
      groundStyle(destroyed);

      // launcher truck (cab on the left)
      ctx.beginPath();
      ctx.rect(sx - 15, base - 6, 20, 4);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - 15, base - 6);
      ctx.lineTo(sx - 15, base - 10);
      ctx.lineTo(sx - 10, base - 10);
      ctx.lineTo(sx - 8, base - 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      [-12, -7, -1, 3].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(sx + wx, base - 1, 1.6, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });

      // canister pack: raised ~65° when live, knocked flat and askew when destroyed
      ctx.save();
      ctx.translate(sx + 4, base - 6);
      ctx.rotate(destroyed ? 0.25 : 1.13);   // canisters extend toward -x, so +angle tilts them up
      groundStyle(destroyed);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.rect(-1, -2 - i * 2.4, -19, 2.2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // search radar on a mast; the panel's width oscillates to fake rotation
      const rx = sx + 14;
      groundStyle(destroyed);
      ctx.beginPath();
      ctx.moveTo(rx, base);
      ctx.lineTo(rx, base - (destroyed ? 5 : 13));
      ctx.stroke();
      if (!destroyed) {
        const half = 1 + Math.abs(Math.cos(t * 0.09 + seed)) * 5;
        ctx.beginPath();
        ctx.rect(rx - half, base - 18, half * 2, 5);
        ctx.fill(); ctx.stroke();
        // radar sweep pulse
        const p = (t * 0.02 + seed) % 1;
        ctx.beginPath();
        ctx.arc(rx, base - 16, 4 + p * 16, -Math.PI * 0.9, -Math.PI * 0.1);
        ctx.strokeStyle = `rgba(${RED},${0.5 * (1 - p)})`;
        ctx.stroke();
      }
    };

    const drawCamp = (c, sx, destroyed, t) => {
      const sy = c.wy, seed = c.k;
      if (c.sam) drawSam(sx, sy, destroyed, t, seed);
      else drawBuildings(sx, sy, destroyed, seed);
      if (!destroyed) return;
      for (let i = 0; i < 3; i++) {
        const fx = sx - 9 + i * 9;
        const flick = 0.6 + 0.4 * Math.sin(t * 0.38 + i * 2 + seed);
        const fr = 3.5 + flick * 3;
        const fg = ctx.createRadialGradient(fx, sy - 4, 0, fx, sy - 4, fr * 2);
        fg.addColorStop(0, `rgba(255,210,90,${0.85 * flick})`);
        fg.addColorStop(0.5, `rgba(255,110,20,${0.55 * flick})`);
        fg.addColorStop(1, "rgba(255,60,0,0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, sy - 4, fr * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawBracket = (c, sx, t, state) => {
      const s = 18, l = 6, by = c.wy - 8;
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      if (state === "done") {
        ctx.fillStyle = `rgba(${GREEN},0.9)`;
        ctx.fillText(c.sam ? "S-300 DESTROYED" : "NEUTRALISED", sx, by - s - 5);
        return;
      }
      const a = state === "locked" ? (Math.floor(t / 4) % 2 ? 1 : 0.35) : 0.6 + 0.25 * Math.sin(t * 0.15);
      ctx.strokeStyle = `rgba(${RED},${a})`;
      ctx.lineWidth = 1.2;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => {
        const cx = sx + dx * s, cy = by + dy * s;
        ctx.beginPath();
        ctx.moveTo(cx - dx * l, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy - dy * l);
        ctx.stroke();
      });
      ctx.fillStyle = `rgba(${RED},${a})`;
      const name = c.sam ? "SAM S-300" : `TGT-${String(c.k + 1).padStart(3, "0")}`;
      ctx.fillText(state === "locked" ? "◎ LOCK" : name, sx, by - s - 5);
    };

    const flame = (x, y, len, half) => {
      const g = ctx.createLinearGradient(x, 0, x - len, 0);
      g.addColorStop(0, "rgba(255,230,160,1)");
      g.addColorStop(0.35, "rgba(255,130,40,0.8)");
      g.addColorStop(1, "rgba(255,60,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - half);
      ctx.lineTo(x - len, y);
      ctx.lineTo(x, y + half);
      ctx.closePath();
      ctx.fill();
    };

    const jetStyle = () => {
      ctx.fillStyle   = "rgba(8,32,56,0.97)";
      ctx.strokeStyle = `rgba(${BLUE},1)`;
      ctx.lineWidth = 0.9;
      ctx.shadowColor = `rgba(${BLUE},0.9)`;
      ctx.shadowBlur = 7;
    };
    const poly = (pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // Dassault Rafale — delta wing, close-coupled canards, single tail
    const drawRafale = (t) => {
      flame(-22, 0, 8 + Math.sin(t * 1.7) * 2.5 + rand(t) * 2, 2);
      jetStyle();
      poly([[4, 1], [-19, 7.5], [-21, 1.5]]);                       // delta wing
      ctx.beginPath();                                              // fuselage
      ctx.moveTo(23, 0.5);
      ctx.lineTo(14, -1.8);
      ctx.lineTo(6, -3);
      ctx.quadraticCurveTo(2, -6.6, -4, -3.6);
      ctx.lineTo(-18, -3);
      ctx.lineTo(-22, -2);
      ctx.lineTo(-22, 2);
      ctx.lineTo(-6, 2.6);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      poly([[-11, -3.2], [-19, -13.5], [-22.5, -13.5], [-21, -2.6]]); // tail
      poly([[10, -0.5], [5.5, 2.6], [7.5, -0.5]]);                    // canard
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(5, -3.2);
      ctx.quadraticCurveTo(2, -5.9, -2, -3.8);
      ctx.strokeStyle = "rgba(210,245,255,0.95)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    };

    // Sukhoi Su-30MKI — long nose, tandem two-seat canopy, canards,
    // swept wing, twin tails and twin afterburners
    const drawSu30 = (t) => {
      const fl = 8 + Math.sin(t * 1.5 + 1) * 2.5 + rand(t + 5) * 2;
      flame(-27, -1.3, fl, 1.6);
      flame(-27, 1.7, fl * 0.9, 1.6);
      jetStyle();
      ctx.globalAlpha = 0.55;
      poly([[-10, -3.4], [-18, -13], [-21.5, -13], [-20.5, -3]]);     // far tail
      ctx.globalAlpha = 1;
      poly([[6, 1.2], [-11, 8.5], [-20, 8.5], [-17, 1.5]]);           // swept wing
      ctx.beginPath();                                                // fuselage
      ctx.moveTo(29, 0.6);
      ctx.lineTo(19, -1.6);
      ctx.lineTo(12, -3);
      ctx.quadraticCurveTo(8, -8, 2, -6.2);
      ctx.quadraticCurveTo(-3, -6.8, -7, -4.4);
      ctx.lineTo(-21, -3.6);
      ctx.lineTo(-27, -2.6);
      ctx.lineTo(-27, 3);
      ctx.lineTo(-10, 3.6);
      ctx.lineTo(17, 2.3);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      poly([[-13, -3.6], [-21.5, -15.5], [-25.5, -15.5], [-24.5, -3.2]]); // near tail
      poly([[15, -0.8], [10.5, 2.4], [12.5, -0.8]]);                      // canard
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(210,245,255,0.95)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();                                                // two canopy glints
      ctx.moveTo(10.5, -3.6);
      ctx.quadraticCurveTo(7.5, -7, 3.5, -5.8);
      ctx.moveTo(2, -5.6);
      ctx.quadraticCurveTo(-1.5, -6.4, -4.5, -4.6);
      ctx.stroke();
    };

    const foeStyle = () => {
      ctx.fillStyle   = "rgba(10,40,20,0.97)";
      ctx.strokeStyle = `rgba(${FOE},1)`;
      ctx.lineWidth = 0.9;
      ctx.shadowColor = `rgba(${FOE},0.85)`;
      ctx.shadowBlur = 6;
    };

    // General Dynamics F-16 — bubble canopy, chin intake, cropped-delta wing, no canards
    const drawF16 = (t) => {
      flame(-22, 0, 7 + Math.sin(t * 1.6) * 2 + rand(t + 3) * 2, 1.8);
      foeStyle();
      poly([[-1, 1], [-14, 6.5], [-19, 6.5], [-17, 1.5]]);           // wing
      ctx.beginPath();                                               // fuselage + chin intake
      ctx.moveTo(24, 0.3);
      ctx.lineTo(15, -1.6);
      ctx.lineTo(10, -2.6);
      ctx.quadraticCurveTo(5, -7, -1, -3.2);
      ctx.lineTo(-18, -2.6);
      ctx.lineTo(-22, -1.6);
      ctx.lineTo(-22, 2);
      ctx.lineTo(-3, 2.6);
      ctx.lineTo(5, 2.6);
      ctx.lineTo(7, 5);
      ctx.lineTo(12, 5);
      ctx.lineTo(13, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      poly([[-11, -2.6], [-18.5, -12.5], [-21.5, -12.5], [-20.5, -2.2]]); // tail
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(9.5, -2.8);
      ctx.quadraticCurveTo(5, -6.4, 0.5, -3.4);
      ctx.strokeStyle = "rgba(220,255,225,0.9)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    };

    // Chengdu J-10 — delta wing, canards, big chin intake, tall single tail
    const drawJ10 = (t) => {
      flame(-22, 0, 7 + Math.sin(t * 1.8 + 2) * 2 + rand(t + 7) * 2, 1.9);
      foeStyle();
      poly([[3, 1], [-18, 7.5], [-21, 1.5]]);                         // delta wing
      ctx.beginPath();                                               // fuselage + intake
      ctx.moveTo(23, 0.4);
      ctx.lineTo(14, -1.7);
      ctx.lineTo(8, -2.8);
      ctx.quadraticCurveTo(4, -6.6, -2, -3.4);
      ctx.lineTo(-18, -2.8);
      ctx.lineTo(-22, -1.8);
      ctx.lineTo(-22, 2);
      ctx.lineTo(-2, 2.6);
      ctx.lineTo(1, 5.4);
      ctx.lineTo(10, 5.4);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      poly([[-10, -2.8], [-18, -14.5], [-21.5, -14.5], [-20.5, -2.4]]); // tall tail
      poly([[4, -1.2], [-0.5, 1.8], [1.5, -1.2]]);                       // canard
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(7.5, -3);
      ctx.quadraticCurveTo(4, -6, 0, -3.6);
      ctx.strokeStyle = "rgba(220,255,225,0.9)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    };

    const drawEnemy = (en, t) => {
      const alive = t < en.kill;
      let x, y, rot = 0, alpha = 1;
      if (alive) {
        x = enemyX(en, t);
        y = enemyY(en, t);
      } else {
        // wreck: keeps some momentum, falls, tumbles and fades
        const a = t - en.kill;
        x = enemyX(en, en.kill) - a * 0.5;
        y = enemyY(en, en.kill) + 0.04 * a * a;
        rot = -a * 0.06;
        alpha = Math.max(0, 1 - a / WRECK);
        if (y > groundY(x + t * SCROLL) - 4) alpha = 0;
        // smoke trail from the wreck
        for (let k = 1; k <= 16; k++) {
          const b = a - k * 3;
          if (b < 0) break;
          const wx = enemyX(en, en.kill) - b * 0.5;
          const wy = enemyY(en, en.kill) + 0.04 * b * b;
          ctx.beginPath();
          ctx.arc(wx + k * 1.2, wy, 2 + k * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(90,95,100,${0.3 * (1 - k / 17) * alpha})`;
          ctx.fill();
        }
      }
      if (alpha <= 0) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(-1.15, 1.15);            // nose points left, toward the formation
      en.type === "j10" ? drawJ10(t) : drawF16(t);
      ctx.restore();

      if (!alive) {
        // fire on the wreck
        const fg = ctx.createRadialGradient(x, y, 0, x, y, 7);
        fg.addColorStop(0, `rgba(255,200,80,${0.8 * alpha})`);
        fg.addColorStop(1, "rgba(255,80,0,0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.font = "6.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(${FOE},0.85)`;
      ctx.fillText(en.label, x + 4, y - 20);

      // lock-on diamond while the shooter is locking / missile in flight
      if (t > en.fire - A_LOCK) {
        const r = 13 + (t < en.fire ? Math.sin(t * 0.5) * 2 : 0);
        const a = t < en.fire ? (Math.floor(t / 4) % 2 ? 1 : 0.4) : 0.9;
        ctx.strokeStyle = `rgba(${RED},${a})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = `rgba(${RED},${a})`;
        ctx.fillText("◎ LOCK", x + 4, y + r + 9);
      }
    };

    const drawAam = (en, t) => {
      const u = (t - en.fire) / AAM;
      for (let k = 14; k >= 1; k--) {
        const uu = u - k * 0.022;
        if (uu < 0) continue;
        const p = aamAt(en, uu);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.3 + k * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210,225,235,${0.3 * (1 - k / 15)})`;
        ctx.fill();
      }
      const p = aamAt(en, u);
      const q = aamAt(en, Math.max(0, u - 0.03));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.y - q.y, p.x - q.x));
      const mg = ctx.createRadialGradient(-5, 0, 0, -5, 0, 5);
      mg.addColorStop(0, "rgba(255,230,140,1)");
      mg.addColorStop(1, "rgba(255,110,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(-5, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-4, -0.8, 8, 1.6);
      ctx.restore();
    };

    const drawAirBurst = (en, t) => {
      const age = t - en.kill;
      const x = enemyX(en, en.kill), y = enemyY(en, en.kill);
      if (age < 24) {
        const r = 7 + age * 1.6;
        const a = 1 - age / 24;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255,255,230,${a})`);
        g.addColorStop(0.35, `rgba(255,170,50,${a * 0.9})`);
        g.addColorStop(1, "rgba(255,60,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (age < 36) {
        ctx.beginPath();
        ctx.arc(x, y, age * 1.2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,200,120,${0.65 * (1 - age / 36)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      if (age < 60) {
        for (let i = 0; i < 14; i++) {
          const ang = rand(en.e * 41 + i) * Math.PI * 2;
          const v = 0.6 + rand(en.e * 23 + i) * 1.4;
          ctx.fillStyle = `rgba(255,${150 + i * 6},70,${1 - age / 60})`;
          ctx.fillRect(x + Math.cos(ang) * v * age - age * 0.3, y + Math.sin(ang) * v * age + 0.02 * age * age, 1.7, 1.7);
        }
      }
      if (age < 70) {
        ctx.font = "bold 8px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(${AMBER},${age < 50 ? 1 : 1 - (age - 50) / 20})`;
        ctx.fillText(`SPLASH ${en.label}`, x, y - 18 - age * 0.15);
      }
    };

    const drawJet = (j, t) => {
      const y = jetY(j, t);
      // contrail: past positions stream left as the world scrolls
      const tail = j.type === "su30" ? 27 : 22;
      for (let k = 1; k < 44; k++) {
        ctx.beginPath();
        ctx.arc(j.x - tail - 4 - k * 2.4, jetY(j, t - k * 3), 1.1 + k * 0.05, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,230,255,${0.2 * (1 - k / 44)})`;
        ctx.fill();
      }
      ctx.save();
      ctx.translate(j.x, y);
      ctx.scale(1.25, 1.25);
      j.type === "su30" ? drawSu30(t) : drawRafale(t);
      ctx.restore();

      ctx.font = "6.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(${BLUE},0.7)`;
      ctx.fillText(j.label, j.x - 4, y - 22);
    };

    const drawMissile = (c, t, cam) => {
      const u = (t - c.release) / MISSILE;
      for (let k = 16; k >= 1; k--) {
        const uu = u - k * 0.02;
        if (uu < 0) continue;
        const p = missileAt(c, uu);
        ctx.beginPath();
        ctx.arc(p.x - cam, p.y, 1.7 + k * 0.13, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190,210,225,${0.32 * (1 - k / 17)})`;
        ctx.fill();
      }
      const p = missileAt(c, u);
      const q = missileAt(c, Math.max(0, u - 0.03));
      ctx.save();
      ctx.translate(p.x - cam, p.y);
      ctx.rotate(Math.atan2(p.y - q.y, p.x - q.x));
      const mg = ctx.createRadialGradient(-5, 0, 0, -5, 0, 5);
      mg.addColorStop(0, "rgba(255,210,100,1)");
      mg.addColorStop(1, "rgba(255,90,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(-5, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F0FAFF";
      ctx.fillRect(-4.5, -1, 9, 2);
      ctx.restore();
    };

    const drawExplosion = (sx, sy, age, seed) => {
      if (age < 22) {
        const r = 8 + age * 1.9;
        const a = 1 - age / 22;
        const g = ctx.createRadialGradient(sx, sy - 5, 0, sx, sy - 5, r);
        g.addColorStop(0, `rgba(255,255,230,${a})`);
        g.addColorStop(0.3, `rgba(255,180,60,${a * 0.95})`);
        g.addColorStop(1, "rgba(255,60,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy - 5, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (age < 42) {
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, age * 1.4, age * 0.5, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,200,120,${0.7 * (1 - age / 42)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      if (age < 55) {
        for (let i = 0; i < 14; i++) {
          const ang = -Math.PI * (0.1 + 0.8 * rand(seed * 31 + i));
          const v   = 1.2 + rand(seed * 17 + i) * 2;
          const dx  = Math.cos(ang) * v * age;
          const dy  = Math.sin(ang) * v * age + 0.055 * age * age;
          if (dy > 4) continue;
          ctx.fillStyle = `rgba(255,${140 + i * 6},60,${1 - age / 55})`;
          ctx.fillRect(sx + dx, sy - 5 + dy, 1.8, 1.8);
        }
      }
      for (let i = 0; i < 6; i++) {
        const sa = age - i * 9;
        if (sa < 0) continue;
        const life = Math.min(1, sa / 170);
        ctx.beginPath();
        ctx.arc(
          sx + (rand(seed * 7 + i) - 0.5) * 12 - sa * 0.15,
          sy - 8 - sa * 0.24,
          3.5 + sa * 0.08, 0, Math.PI * 2
        );
        ctx.fillStyle = `rgba(100,110,120,${0.38 * (1 - life)})`;
        ctx.fill();
      }
    };

    const drawHud = (t) => {
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = `rgba(${BLUE},0.9)`;
      ctx.fillText("OP_SINDOOR // STRIKE PACKAGE", 12, 17);
      ctx.font = "6.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = `rgba(${BLUE},0.5)`;
      ctx.fillText("RAFALE ×2 · SU-30MKI ×1", 12, 27);

      ctx.textAlign = "right";
      ctx.font = "bold 7.5px 'JetBrains Mono', monospace";
      const pad = (n) => String(n).padStart(3, "0");
      const { camps: campHits, sams } = destroyedCount(t);
      ctx.fillStyle = `rgba(${GREEN},0.95)`;
      ctx.fillText(`CAMPS ${pad(campHits)}`, W - 12, 17);
      ctx.fillStyle = `rgba(${RED},0.95)`;
      ctx.fillText(`S-300 ${pad(sams)}`, W - 12, 27);
      ctx.fillStyle = `rgba(${AMBER},0.95)`;
      ctx.fillText(`AIR KILLS ${pad(airKills(t))}`, W - 12, 37);
      ctx.font = "6.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = `rgba(${RED},${Math.floor(t / 30) % 2 ? 0.95 : 0.4})`;
      ctx.fillText("● LIVE", W - 12, H - 12);

      const b = 12, p = 6;
      ctx.strokeStyle = `rgba(${BLUE},0.35)`;
      ctx.lineWidth = 1;
      [[p, p], [W - p, p], [p, H - p], [W - p, H - p]].forEach(([bx, by]) => {
        const sx = bx < W / 2 ? 1 : -1;
        const sy = by < H / 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(bx + sx * b, by);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx, by + sy * b);
        ctx.stroke();
      });
    };

    // `t` is measured in 60fps-frames of real elapsed time, not frames drawn,
    // so the speed is the same on 60/120/144Hz screens and on slow devices.
    const FRAME_MS = 1000 / 60;
    let start = null, t = 0, raf = 0, visible = true;
    const draw = (now = performance.now()) => {
      if (start === null) start = now;
      t = (now - start) / FRAME_MS;
      const cam = t * SCROLL;
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // camps currently on screen (plus margin)
      const k0 = Math.max(0, Math.floor((cam - 60 - START) / SPACING));
      const k1 = Math.ceil((cam + W + 60 - START) / SPACING);
      const camps = [];
      for (let k = k0; k <= k1; k++) camps.push(camp(k));

      const lastKill = E_START + (W + 40 - FIRE_X) / E_SPEED + AAM + Math.floor((t - E_START) / E_EVERY) * E_EVERY;
      const since = Math.min(
        t >= lastKill ? t - lastKill : Infinity,
        ...camps.map((c) => (t >= c.impact ? t - c.impact : Infinity))
      );
      const shake = since < 10 ? (10 - since) * 0.4 : 0;
      ctx.save();
      if (shake) ctx.translate((rand(t) - 0.5) * shake * 2, (rand(t + 9) - 0.5) * shake * 2);

      ctx.strokeStyle = `rgba(${BLUE},0.05)`;
      ctx.lineWidth = 0.5;
      for (let gx = 0; gx < W; gx += 20) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 20) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      drawTerrain(cam);

      camps.forEach((c) => drawCamp(c, c.wx - cam, t >= c.impact, t));

      camps.forEach((c) => {
        if (t > c.release - LOCK && t < c.release) {
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = `rgba(${RED},0.65)`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(c.jet.x + 6, jetY(c.jet, t) + 6);
          ctx.lineTo(c.wx - cam, c.wy - 7);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      camps.forEach((c) => {
        const sx = c.wx - cam;
        if (t >= c.release && t < c.impact) drawMissile(c, t, cam);
        if (t >= c.impact) {
          drawExplosion(sx, c.wy, t - c.impact, c.k);
          // S-300 missile stock cooks off: two delayed secondary blasts
          if (c.sam) {
            if (t >= c.impact + 12) drawExplosion(sx - 9, c.wy, t - c.impact - 12, c.k + 101);
            if (t >= c.impact + 24) drawExplosion(sx + 11, c.wy, t - c.impact - 24, c.k + 202);
          }
        }
        const state = t >= c.impact + 18 ? "done" : t > c.release - LOCK ? "locked" : "idle";
        drawBracket(c, sx, t, state);
      });

      // hostiles that could be on screen now (alive or falling wreck)
      const e1 = Math.floor((t - E_START) / E_EVERY);
      const foes = [];
      for (let e = Math.max(0, e1 - 2); e <= e1; e++) {
        const en = enemy(e);
        if (t >= en.spawn && t < en.kill + WRECK) foes.push(en);
      }
      foes.forEach((en) => drawEnemy(en, t));

      // launch line from shooter to hostile during lock-on
      foes.forEach((en) => {
        if (t > en.fire - A_LOCK && t < en.fire) {
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = `rgba(${RED},0.5)`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(en.shooter.x + 16, jetY(en.shooter, t));
          ctx.lineTo(enemyX(en, t), enemyY(en, t));
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      JETS.forEach((j) => drawJet(j, t));

      foes.forEach((en) => {
        if (t >= en.fire && t < en.kill) drawAam(en, t);
        if (t >= en.kill) drawAirBurst(en, t);
      });

      ctx.restore();
      drawHud(t);

      raf = visible ? requestAnimationFrame(draw) : 0;
    };

    // stop drawing while the panel is scrolled out of view; resume on return
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    draw();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width * SCALE}
      height={height * SCALE}
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  );
};

export default StrikeCanvas;
