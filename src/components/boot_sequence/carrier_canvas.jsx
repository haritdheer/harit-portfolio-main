import React, { useEffect, useRef } from "react";

/* ─── Full-screen boot background: INS Vikrant (R11) ski-jump launches ──
   MiG-29K and Rafale-M alternate: taxi up, hold on afterburner behind the
   raised blast deflector, roll down the deck, leave the ski-jump, climb out.
   Launch i is a pure function of elapsed time, so it repeats endlessly.   */

const PERIOD = 1150;   // ms between launches
const TAXI   = 350;    // ms taxi into launch position
const HOLD   = 220;    // ms full-afterburner hold
const ROLL   = 900;    // ms deck run to the end of the ski-jump
const FLY    = 1500;   // ms of climb-out drawn after leaving the deck
const LEAD   = TAXI + HOLD - 200; // first roll starts ~200ms after load

const BLUE = "0,212,255";

const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ── jets, side profile, nose +x, roughly 52 units long ── */
const jetStyle = (ctx) => {
  ctx.fillStyle   = "rgba(8,32,56,0.97)";
  ctx.strokeStyle = `rgba(${BLUE},1)`;
  ctx.lineWidth = 0.9;
  ctx.shadowColor = `rgba(${BLUE},0.9)`;
  ctx.shadowBlur = 8;
};
const poly = (ctx, pts) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
};
const flame = (ctx, x, y, len, half) => {
  if (len <= 0) return;
  const g = ctx.createLinearGradient(x, 0, x - len, 0);
  g.addColorStop(0, "rgba(255,235,170,1)");
  g.addColorStop(0.3, "rgba(255,140,40,0.85)");
  g.addColorStop(1, "rgba(255,60,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - half);
  ctx.lineTo(x - len, y);
  ctx.lineTo(x, y + half);
  ctx.closePath();
  ctx.fill();
};

// Dassault Rafale-M — delta wing, canards, single tail
const drawRafale = (ctx, ab, f) => {
  flame(ctx, -22, 0, ab * (11 + Math.sin(f * 0.09) * 3 + rand(f) * 3), 2.2);
  jetStyle(ctx);
  poly(ctx, [[4, 1], [-19, 7.5], [-21, 1.5]]);
  ctx.beginPath();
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
  poly(ctx, [[-11, -3.2], [-19, -13.5], [-22.5, -13.5], [-21, -2.6]]);
  poly(ctx, [[10, -0.5], [5.5, 2.6], [7.5, -0.5]]);
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(5, -3.2);
  ctx.quadraticCurveTo(2, -5.9, -2, -3.8);
  ctx.strokeStyle = "rgba(210,245,255,0.95)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
};

// Mikoyan MiG-29K — refuelling probe, bubble canopy, chin intakes,
// swept wing, twin tails and twin afterburners
const drawMig29 = (ctx, ab, f) => {
  const len = ab * (10 + Math.sin(f * 0.08 + 1) * 3 + rand(f + 5) * 3);
  flame(ctx, -25, -0.9, len, 1.7);
  flame(ctx, -25, 1.9, len * 0.9, 1.7);
  jetStyle(ctx);
  ctx.globalAlpha = 0.55;
  poly(ctx, [[-12, -3.2], [-19, -13], [-22.5, -13], [-21.5, -3]]);   // far tail
  ctx.globalAlpha = 1;
  poly(ctx, [[5, 1.6], [-12, 8], [-19, 8], [-16, 1.6]]);              // wing
  ctx.beginPath();                                                     // fuselage
  ctx.moveTo(27, 0.2);
  ctx.lineTo(17, -1.5);
  ctx.lineTo(10, -2.8);
  ctx.quadraticCurveTo(5, -7.6, -1, -3.8);
  ctx.lineTo(-20, -3.2);
  ctx.lineTo(-25, -2.4);
  ctx.lineTo(-25, 3);
  ctx.lineTo(-6, 3.4);
  ctx.lineTo(2, 3.4);
  ctx.lineTo(4, 5.4);
  ctx.lineTo(10, 5.4);
  ctx.lineTo(11, 2.2);
  ctx.lineTo(17, 1.8);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  poly(ctx, [[-14, -3.2], [-21.5, -14.5], [-25, -14.5], [-24, -3]]);  // near tail
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(210,245,255,0.95)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(9.5, -3);
  ctx.quadraticCurveTo(5, -6.9, 0, -4);
  ctx.moveTo(27, 0.2);                                                 // probe
  ctx.lineTo(21, -1.6);
  ctx.stroke();
};

const CarrierCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width  = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 140 }, (_, i) => ({
      x: rand(i * 3 + 1), y: rand(i * 7 + 2) * 0.55,
      r: rand(i * 11 + 3) * 1.1 + 0.3, ph: rand(i * 13 + 4) * 6.28,
    }));

    const start = performance.now();
    let raf;

    const draw = (now) => {
      const T = now - start;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* ── layout (recomputed so resize just works) ── */
      // Carrier sits low, under the boot text and gauges. In portrait the stern
      // runs off-screen left so the deck run and ski-jump fill the width.
      // The bow stops ~80% across so there is open sky for the climb-out.
      const portrait = h > w;
      const L   = w * (portrait ? 1.4 : 0.8);             // carrier length
      const x1  = w * (portrait ? 0.78 : 0.8);            // bow tip
      const x0  = x1 - L;                                 // stern
      const hullH  = L * 0.05;
      const deckY  = h * (portrait ? 0.875 : 0.76);
      const waterY = deckY + hullH;
      const horizon = waterY - h * (portrait ? 0.045 : 0.07);
      const rampX  = x1 - L * 0.12;
      const rampH  = L * 0.032;
      const deckAt = (x) => {
        if (x <= rampX) return deckY;
        const u = Math.min(1, (x - rampX) / (x1 - rampX));
        return deckY - rampH * u * u;
      };
      const slopeAt = (x) => {
        if (x <= rampX) return 0;
        const u = Math.min(1, (x - rampX) / (x1 - rampX));
        return (-2 * rampH * u) / (x1 - rampX);
      };
      const js = (L * (portrait ? 0.075 : 0.085)) / 52;   // jet scale
      const launchX = x0 + L * (portrait ? 0.5 : 0.46);
      const taxiX   = x0 + L * (portrait ? 0.36 : 0.30);

      // airborne path, `dt` ms after leaving the ski-jump
      const th0 = Math.atan(-slopeAt(x1));                // ramp exit angle
      const vExit = (2 * (x1 - launchX)) / ROLL;          // px/ms at the ramp end
      // Slowed on screen and shrinking, so the jet reads as climbing away into
      // the distance rather than vanishing off the edge in a few frames.
      const airPos = (dt) => {
        const dx = vExit * dt * 0.42;
        return {
          x: x1 + dx,
          y: deckAt(x1) - js * 6 - dx * Math.tan(th0) * 0.85 - (dx * dx) / (L * 2.4),
          ang: -(th0 * 0.85 + Math.min(0.22, dx / (L * 1.2))),
          s: Math.max(0.55, 1 - dt / 2200),
        };
      };

      /* ── sky ── */
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#020A18");
      sky.addColorStop(0.6, "#06203D");
      sky.addColorStop(1, "#123A60");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizon);
      const dawn = ctx.createRadialGradient(w * 0.85, horizon, 0, w * 0.85, horizon, Math.max(w, h) * 0.6);
      dawn.addColorStop(0, "rgba(255,160,80,0.55)");
      dawn.addColorStop(0.35, "rgba(255,110,60,0.18)");
      dawn.addColorStop(1, "rgba(255,90,40,0)");
      ctx.fillStyle = dawn;
      ctx.fillRect(0, 0, w, horizon);
      stars.forEach((s) => {
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(T * 0.002 + s.ph));
        ctx.fillStyle = `rgba(200,230,255,${a})`;
        ctx.fillRect(s.x * w, s.y * h, s.r, s.r);
      });

      /* ── sea ── */
      const sea = ctx.createLinearGradient(0, horizon, 0, h);
      sea.addColorStop(0, "#0A2038");
      sea.addColorStop(1, "#020A16");
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizon, w, h - horizon);
      ctx.strokeStyle = `rgba(${BLUE},0.55)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(w, horizon);
      ctx.stroke();
      // wave dashes: closer rows are lower, longer and faster
      for (let r = 0; r < 14; r++) {
        const depth = (r + 1) / 14;
        const y = horizon + (h - horizon) * depth * depth;
        const len = 8 + depth * 40;
        const gap = 40 + depth * 90;
        const off = (T * (0.01 + depth * 0.06) + r * 37) % gap;
        ctx.strokeStyle = `rgba(${BLUE},${0.06 + depth * 0.14})`;
        ctx.lineWidth = 0.6 + depth;
        ctx.beginPath();
        for (let x = -gap + off; x < w; x += gap) {
          ctx.moveTo(x, y);
          ctx.lineTo(x + len, y);
        }
        ctx.stroke();
      }
      // dawn reflection on the water: a soft, flattened glow (no hard edges)
      ctx.save();
      ctx.translate(w * 0.85, horizon);
      ctx.scale(1, 0.3);
      const rr = Math.max(w, h) * 0.45;
      const refl = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
      refl.addColorStop(0, "rgba(255,150,80,0.28)");
      refl.addColorStop(1, "rgba(255,150,80,0)");
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI);
      ctx.fill();
      ctx.restore();

      /* ── island superstructure (drawn behind the deck edge) ── */
      const ix = x0 + L * 0.6, iw = L * 0.085, ih = hullH * 2.1;
      ctx.fillStyle = "#0B1C2E";
      ctx.strokeStyle = `rgba(${BLUE},0.8)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ix, deckY);
      ctx.lineTo(ix, deckY - ih * 0.55);
      ctx.lineTo(ix + iw * 0.12, deckY - ih * 0.55);
      ctx.lineTo(ix + iw * 0.12, deckY - ih * 0.85);
      ctx.lineTo(ix + iw * 0.62, deckY - ih * 0.85);
      ctx.lineTo(ix + iw * 0.72, deckY - ih * 0.55);
      ctx.lineTo(ix + iw, deckY - ih * 0.45);
      ctx.lineTo(ix + iw, deckY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // bridge windows
      ctx.fillStyle = "rgba(255,200,110,0.75)";
      for (let k = 0; k < 7; k++) ctx.fillRect(ix + iw * (0.16 + k * 0.065), deckY - ih * 0.78, iw * 0.04, ih * 0.06);
      for (let k = 0; k < 9; k++) ctx.fillRect(ix + iw * (0.06 + k * 0.1), deckY - ih * 0.42, iw * 0.04, ih * 0.05);
      // mast + rotating radar
      const mx = ix + iw * 0.38, mTop = deckY - ih * 1.35;
      ctx.beginPath();
      ctx.moveTo(mx, deckY - ih * 0.85);
      ctx.lineTo(mx, mTop);
      ctx.stroke();
      const rw = iw * 0.22 * Math.abs(Math.cos(T * 0.004));
      ctx.fillStyle = "#0B1C2E";
      ctx.fillRect(mx - rw, mTop + ih * 0.12, rw * 2, ih * 0.07);
      ctx.strokeRect(mx - rw, mTop + ih * 0.12, rw * 2, ih * 0.07);
      ctx.fillStyle = Math.floor(T / 500) % 2 ? "rgba(255,60,60,1)" : "rgba(255,60,60,0.25)";
      ctx.beginPath();
      ctx.arc(mx, mTop, 2, 0, Math.PI * 2);
      ctx.fill();

      /* ── hull with ski-jump bow ── */
      ctx.beginPath();
      ctx.moveTo(x0, deckY);
      ctx.lineTo(rampX, deckY);
      for (let x = rampX; x <= x1; x += 4) ctx.lineTo(x, deckAt(x));
      ctx.lineTo(x1, deckAt(x1));
      ctx.lineTo(x1 - L * 0.07, waterY);
      ctx.lineTo(x0 + L * 0.02, waterY);
      ctx.lineTo(x0, deckY + hullH * 0.4);
      ctx.closePath();
      const hull = ctx.createLinearGradient(0, deckY, 0, waterY);
      hull.addColorStop(0, "#1D3A58");
      hull.addColorStop(1, "#0A1828");
      ctx.fillStyle = hull;
      ctx.fill();
      ctx.strokeStyle = `rgba(${BLUE},0.9)`;
      ctx.lineWidth = 1.2;
      ctx.shadowColor = `rgba(${BLUE},0.6)`;
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
      // hangar line with portholes
      ctx.strokeStyle = `rgba(${BLUE},0.3)`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x0 + L * 0.01, deckY + hullH * 0.38);
      ctx.lineTo(x1 - L * 0.06, deckY + hullH * 0.38);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,200,110,0.5)";
      for (let x = x0 + L * 0.04; x < x1 - L * 0.1; x += L * 0.022) {
        ctx.fillRect(x, deckY + hullH * 0.55, 1.6, 1.6);
      }
      // pennant number + name
      ctx.fillStyle = "rgba(235,245,255,0.9)";
      ctx.font = `bold ${Math.max(12, hullH * 0.42)}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.fillText("R11", x1 - L * 0.13, deckY + hullH * 0.72);
      ctx.font = `${Math.max(8, hullH * 0.2)}px 'JetBrains Mono', monospace`;
      ctx.fillStyle = `rgba(${BLUE},0.75)`;
      ctx.fillText("INS VIKRANT", x0 + L * 0.2, deckY + hullH * 0.78);
      // deck edge lights
      for (let x = x0 + 6, k = 0; x < x1; x += L * 0.03, k++) {
        const on = (Math.floor(T / 140) + k) % 6 !== 0;
        ctx.fillStyle = on ? "rgba(120,230,255,0.9)" : "rgba(120,230,255,0.2)";
        ctx.fillRect(x, deckAt(x) - 1, 1.8, 1.8);
      }
      // waterline foam + stern wake
      ctx.strokeStyle = "rgba(220,240,255,0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = x0; x < x1 - L * 0.07; x += 6) {
        const y = waterY + Math.sin(x * 0.08 + T * 0.006) * 1.2;
        x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let k = 0; k < 18; k++) {
        const p = ((T * 0.0004 + k / 18) % 1);
        const wx = x0 - p * w * 0.35;
        const wy = waterY + 2 + p * h * 0.04 + Math.sin(k * 3) * 3;
        ctx.fillStyle = `rgba(220,240,255,${0.3 * (1 - p)})`;
        ctx.fillRect(wx, wy, 6 + p * 20, 1.2);
      }

      /* ── launches ── */
      const iNow = Math.floor((T + LEAD) / PERIOD);
      for (let i = Math.max(0, iNow - 3); i <= iNow; i++) {
        const ti = T + LEAD - i * PERIOD;                 // ms since this launch began
        if (ti < 0 || ti > TAXI + HOLD + ROLL + FLY) continue;
        const mig = i % 2 === 0;
        let x, y, ang = 0, ab, s = 1;

        if (ti < TAXI) {                                  // taxi in, decelerating
          const u = ti / TAXI;
          x = taxiX + (launchX - taxiX) * (1 - (1 - u) * (1 - u));
          ab = 0.15;
        } else if (ti < TAXI + HOLD) {                    // run-up behind the deflector
          x = launchX + Math.sin(ti * 0.15) * 0.6;
          ab = 0.6 + 0.4 * ((ti - TAXI) / HOLD);
        } else if (ti < TAXI + HOLD + ROLL) {             // deck run, accelerating
          const u = (ti - TAXI - HOLD) / ROLL;
          x = launchX + (x1 - launchX) * u * u;
          ab = 1;
        }

        if (ti >= TAXI + HOLD + ROLL) {                   // airborne: off the ramp and climbing
          ({ x, y, ang, s } = airPos(ti - TAXI - HOLD - ROLL));
          ab = 1;
        } else {
          y = deckAt(x) - js * 6;
          ang = Math.atan(slopeAt(x));
        }

        // blast deflector behind the jet while it holds / begins its roll
        if (ti > TAXI * 0.6 && ti < TAXI + HOLD + ROLL * 0.5) {
          const raise = Math.min(1, (ti - TAXI * 0.6) / 150);
          const bx = launchX - js * 34;
          ctx.save();
          ctx.translate(bx, deckY);
          ctx.rotate(-raise * 1.05);
          ctx.fillStyle = "#16314C";
          ctx.strokeStyle = `rgba(${BLUE},0.85)`;
          ctx.lineWidth = 1;
          ctx.fillRect(0, -js * 1.6, js * 20, js * 3.2);
          ctx.strokeRect(0, -js * 1.6, js * 20, js * 3.2);
          ctx.restore();
          // exhaust heat hitting the deflector
          const hg = ctx.createRadialGradient(bx + js * 4, deckY - js * 7, 0, bx + js * 4, deckY - js * 7, js * 14);
          hg.addColorStop(0, `rgba(255,150,60,${0.35 * ab})`);
          hg.addColorStop(1, "rgba(255,120,40,0)");
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(bx + js * 4, deckY - js * 7, js * 14, 0, Math.PI * 2);
          ctx.fill();
        }

        if (x > w + js * 60 || y < -js * 40) continue;

        // vapour / smoke trail once airborne
        if (ti >= TAXI + HOLD + ROLL) {
          const dtNow = ti - TAXI - HOLD - ROLL;
          for (let k = 1; k <= 24; k++) {
            const dt = dtNow - k * 22;
            if (dt < 0) break;
            const p = airPos(dt);
            ctx.beginPath();
            ctx.arc(p.x - js * 24, p.y + js * 4, js * (1.2 + k * 0.12), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200,225,245,${0.16 * (1 - k / 25)})`;
            ctx.fill();
          }
        }

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(js * s, js * s);
        mig ? drawMig29(ctx, ab, T / 16 + i * 7) : drawRafale(ctx, ab, T / 16 + i * 7);
        ctx.restore();

        ctx.font = `${Math.max(9, js * 7)}px 'JetBrains Mono', monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(${BLUE},0.85)`;
        ctx.fillText(mig ? "MIG-29K" : "RAFALE-M", x - js * s * 2, y - js * s * 22);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0 }}
    />
  );
};

export default CarrierCanvas;
