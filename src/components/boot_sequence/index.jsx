import React, { useEffect, useRef, useState } from "react";
import CarrierCanvas from "./carrier_canvas";

const LINES = [
  { text: "HARIT_OS v2.0.6  ──  MISSION CONTROL SYSTEM", type: "header" },
  { text: "POST: CPU 8-core @ 3.8GHz  RAM 16GB  OK",     type: "ok",    delay: 220  },
  { text: "Mounting React 18 fiber tree...",               type: "info",  delay: 420  },
  { text: "React fiber tree           [ READY ]",          type: "ok",    delay: 580  },
  { text: "Compiling Tailwind styles  [ READY ]",          type: "ok",    delay: 720  },
  { text: "Loading i18n engine  (EN · DE · HI)",           type: "ok",    delay: 860  },
  { text: "Syncing GitHub telemetry...",                   type: "info",  delay: 1020 },
  { text: "GitHub telemetry           [ SYNCED ]",         type: "ok",    delay: 1180 },
  { text: "Establishing secure session...",                type: "info",  delay: 1320 },
  { text: "TLS 1.3  ECDHE-RSA-AES256  [ SECURE ]",        type: "ok",    delay: 1460 },
  { text: "Deploying portfolio payload [ LIVE ]",          type: "ok",    delay: 1580 },
  { text: "All systems nominal.  Welcome, Operator.",      type: "launch",delay: 1740 },
];

/* ─── Speedometer / diagnostics panel canvas ─────────────────────── */
const SpeedometerCanvas = ({ progress, compact = false }) => {
  const canvasRef = useRef(null);
  const progRef   = useRef(progress);

  useEffect(() => { progRef.current = progress; }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    /* Responsive logical size */
    const W = compact ? 320 : 340;
    const H = compact ? 290 : 480;
    canvas.width  = W;
    canvas.height = H;

    /* Layout constants — all relative to W/H so compact mode scales cleanly */
    const mainR  = compact ? 78  : 100;
    const mainCY = compact ? Math.round(H * 0.40) : 160;
    const subR   = compact ? 26  : 36;
    const subY   = compact ? Math.round(H * 0.84) : 320;

    const FONT = "'JetBrains Mono', 'Share Tech Mono', monospace";

    let smooth = 0;
    const sub = [
      { label: "CPU_CORE",  target: 0.74, v: 0 },
      { label: "MEM_ALLOC", target: 0.61, v: 0 },
      { label: "NET_SYNC",  target: 0.88, v: 0 },
    ];

    /* Draw the big arc speedometer */
    const drawMain = (cx, cy, r, val, tick) => {
      const SA = Math.PI * 0.75;
      const SW = Math.PI * 1.5;

      ctx.beginPath();
      ctx.arc(cx, cy, r + (compact ? 10 : 14), SA, SA + SW);
      ctx.strokeStyle = "rgba(0,212,255,0.06)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, SA, SA + SW);
      ctx.strokeStyle = "rgba(0,212,255,0.10)";
      ctx.lineWidth = compact ? 9 : 12;
      ctx.lineCap = "round";
      ctx.stroke();

      if (val > 0.002) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, SA, SA + SW * val);
        ctx.strokeStyle = val < 0.5 ? "#0099BB" : "#00D4FF";
        ctx.lineWidth = compact ? 9 : 12;
        ctx.lineCap = "round";
        ctx.shadowColor = "#00D4FF";
        ctx.shadowBlur = compact ? 12 : 18;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      for (let i = 0; i <= 20; i++) {
        const a       = SA + (i / 20) * SW;
        const isMajor = i % 5 === 0;
        const inner   = r - (isMajor ? (compact ? 16 : 22) : (compact ? 9 : 12));
        const outer   = r + 4;
        const lit     = val >= (i / 20) - 0.01;

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.strokeStyle = lit
          ? `rgba(0,212,255,${isMajor ? 0.9 : 0.45})`
          : `rgba(0,212,255,${isMajor ? 0.2 : 0.08})`;
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.lineCap   = "square";
        ctx.stroke();

        if (isMajor && !compact) {
          const labelR = r - 34;
          const pct    = Math.round((i / 20) * 100);
          ctx.fillStyle = lit ? "rgba(0,212,255,0.7)" : "rgba(0,212,255,0.2)";
          ctx.font      = `8px ${FONT}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${pct}`, cx + Math.cos(a) * labelR, cy + Math.sin(a) * labelR);
        }
      }

      const na = SA + SW * val;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(na);
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(r - (compact ? 14 : 20), 0);
      ctx.strokeStyle = "#00D4FF";
      ctx.lineWidth   = 2.5;
      ctx.lineCap     = "round";
      ctx.shadowColor = "#00D4FF";
      ctx.shadowBlur  = 12;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r - (compact ? 14 : 20), 0);
      ctx.lineTo(r - (compact ? 4 : 8), -3);
      ctx.lineTo(r - (compact ? 4 : 8),  3);
      ctx.closePath();
      ctx.fillStyle = "#00D4FF";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      const hubR = compact ? 10 : 13;
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,212,255,0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const hubG = ctx.createRadialGradient(cx, cy, 0, cx, cy, hubR);
      hubG.addColorStop(0,   "rgba(0,212,255,0.9)");
      hubG.addColorStop(0.5, "rgba(0,212,255,0.5)");
      hubG.addColorStop(1,   "rgba(0,212,255,0)");
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
      ctx.fillStyle = hubG;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, compact ? 3.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = "#e0f8ff";
      ctx.fill();

      ctx.fillStyle = "#00D4FF";
      ctx.font      = `bold ${Math.round(r * (compact ? 0.24 : 0.28))}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor  = "rgba(0,212,255,0.6)";
      ctx.shadowBlur   = 10;
      ctx.fillText(`${Math.round(val * 100)}%`, cx, cy + r * 0.32);
      ctx.shadowBlur = 0;

      ctx.fillStyle = "rgba(0,212,255,0.45)";
      ctx.font      = `${compact ? 7 : 9}px ${FONT}`;
      ctx.fillText("BOOT_PROGRESS", cx, cy + r * 0.5);
    };

    const drawSubGauge = (cx, cy, r, item, tick) => {
      const pulse = 0.5 + 0.5 * Math.sin(tick * 2.5 + cx * 0.05);

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,212,255,0.08)";
      ctx.lineWidth = compact ? 4 : 5;
      ctx.stroke();

      if (item.v > 0.002) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * item.v);
        ctx.strokeStyle = `rgba(0,212,255,${0.65 + pulse * 0.35})`;
        ctx.lineWidth = compact ? 4 : 5;
        ctx.lineCap   = "round";
        ctx.shadowColor = "#00D4FF";
        ctx.shadowBlur  = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = "#00D4FF";
      ctx.font      = `bold ${Math.round(r * (compact ? 0.38 : 0.42))}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(item.v * 100)}`, cx, cy - r * 0.08);

      ctx.fillStyle = "rgba(0,212,255,0.45)";
      ctx.font      = `${Math.round(r * (compact ? 0.22 : 0.24))}px ${FONT}`;
      ctx.fillText(item.label, cx, cy + r * 0.55);
    };

    let raf;
    const frame = (now) => {
      const t = now / 1000;
      const p = progRef.current;

      smooth += (p - smooth) * 0.055;
      sub.forEach(s => {
        const tgt = p > 0.15 ? s.target * Math.min(1, (p - 0.1) / 0.75) : 0;
        s.v += (tgt - s.v) * 0.05;
      });

      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = "rgba(0,212,255,0.55)";
      ctx.font      = `${compact ? 8 : 9}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("SYS_DIAGNOSTICS", W / 2, compact ? 10 : 14);

      ctx.beginPath();
      ctx.moveTo(W * 0.12, compact ? 24 : 30);
      ctx.lineTo(W * 0.88, compact ? 24 : 30);
      ctx.strokeStyle = "rgba(0,212,255,0.15)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawMain(W / 2, mainCY, mainR, smooth, t);

      const subPositions = [W * 0.17, W / 2, W * 0.83];
      sub.forEach((s, i) => drawSubGauge(subPositions[i], subY, subR, s, t));

      ctx.beginPath();
      ctx.moveTo(W * 0.12, subY + subR + (compact ? 12 : 18));
      ctx.lineTo(W * 0.88, subY + subR + (compact ? 12 : 18));
      ctx.strokeStyle = "rgba(0,212,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const statusY   = subY + subR + (compact ? 20 : 32);
      const statusTxt = smooth > 0.98 ? "● ALL SYSTEMS NOMINAL"
        : smooth > 0.5             ? "◌ BOOT SEQUENCE RUNNING"
        : "◌ INITIALISING...";
      ctx.fillStyle = smooth > 0.98 ? "#00FF88" : "rgba(0,212,255,0.6)";
      ctx.font      = `${compact ? 7 : 8}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(statusTxt, W / 2, statusY);

      const pulseR = (compact ? 11 : 14) + (1 - (t % 1)) * (compact ? 16 : 22);
      const pulseA = Math.max(0, 0.4 * (1 - (t % 1)));
      ctx.beginPath();
      ctx.arc(W / 2, mainCY, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,212,255,${pulseA})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const bs = compact ? 10 : 14, bp = compact ? 7 : 10;
      ctx.strokeStyle = "rgba(0,212,255,0.28)";
      ctx.lineWidth = 1.5;
      [[bp, bp], [W - bp, bp], [bp, H - bp], [W - bp, H - bp]].forEach(([bx, by]) => {
        const sx = bx < W / 2 ? 1 : -1;
        const sy = by < H / 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(bx + sx * bs, by);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx, by + sy * bs);
        ctx.stroke();
      });

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [compact]);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: "block", width: "100%", maxWidth: compact ? 320 : 340, height: "auto" }}
    />
  );
};

/* ─── Boot sequence ──────────────────────────────────────────────── */
const BootSequence = ({ onComplete }) => {
  const [visible, setVisible] = useState([]);
  const [exiting, setExiting] = useState(false);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // Plays on every page load; any tap, click or key press skips straight to the site.
  useEffect(() => {
    const timers = [];
    let done = false;
    const finish = (fadeMs) => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      setExiting(true);
      timers.push(setTimeout(onComplete, fadeMs));
    };

    LINES.forEach((line, i) =>
      timers.push(setTimeout(() => {
        setVisible(prev => [...prev, line]);
        if (i === LINES.length - 1) timers.push(setTimeout(() => finish(600), 500));
      }, line.delay ?? i * 160))
    );

    const skip = () => finish(300);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [onComplete]);

  const progress = visible.length / LINES.length;

  return (
    <div
      className={`boot-screen${exiting ? " boot-exit" : ""}`}
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        padding: 0,
        overflow: "hidden",
        alignItems: "stretch",
        flexDirection: isMobile ? "column" : "row",
      }}
    >
      {/* INS Vikrant carrier launches (full-screen background) */}
      <CarrierCanvas />

      {/* dark gradient overlay */}
      <div
        style={{
          position: "absolute", inset: 0,
          // darken only behind the boot text so the carrier scene stays visible
          background: isMobile
            ? "linear-gradient(180deg, rgba(2,8,20,0.78) 0%, rgba(2,8,20,0.35) 45%, rgba(2,8,20,0) 75%)"
            : "linear-gradient(100deg, rgba(2,8,20,0.75) 0%, rgba(2,8,20,0.3) 38%, rgba(2,8,20,0) 60%)",
          zIndex: 1,
        }}
      />

      {/* TOP / LEFT — terminal text */}
      <div
        style={{
          position: "relative", zIndex: 2,
          flex: isMobile ? "0 0 auto" : "0 0 58%",
          maxWidth: isMobile ? "100%" : 720,
          padding: isMobile ? "1.25rem 1.25rem 0.75rem" : "3rem 4rem",
          display: "flex", flexDirection: "column",
        }}
      >
        <div
          className="boot-logo"
          style={{ fontSize: isMobile ? "0.9rem" : "1.3rem" }}
        >
          ▶ MISSION_CTRL.exe
        </div>

        {visible.map((line, i) => (
          <div key={i} className="boot-line">
            {line.type === "ok" && (
              <span style={{ color: "#00FF88", marginRight: "0.6rem", fontWeight: 600 }}>[ OK ]</span>
            )}
            {line.type === "launch" && (
              <span style={{ color: "#00D4FF", marginRight: "0.6rem" }}>[ ▶▶ ]</span>
            )}
            {line.type === "info" && (
              <span style={{ color: "#3D5166", marginRight: "0.6rem" }}>{" ─── "}</span>
            )}
            {line.type === "header" && (
              <span style={{ color: "#00D4FF", marginRight: "0.6rem" }}>{">>>"}</span>
            )}
            <span
              style={{
                color:
                  line.type === "header" ? "#00D4FF"
                  : line.type === "launch" ? "#C8D8E8"
                  : "#8892B0",
                fontSize: isMobile ? "0.6rem" : "0.72rem",
              }}
            >
              {line.text}
            </span>
          </div>
        ))}

        {visible.length === LINES.length && (
          <div className="boot-line" style={{ marginTop: "0.4rem" }}>
            <span className="cursor-blink" />
          </div>
        )}
      </div>

      {/* RIGHT — speedometer diagnostics panel (desktop only; on mobile the carrier scene shows instead) */}
      {!isMobile && (
        <div
          style={{
            position: "relative", zIndex: 2,
            flex: 1,
            display: "flex", alignItems: "center", justifyContent: "center",
            borderLeft: "1px solid rgba(0,212,255,0.08)",
            background: "rgba(2,8,20,0.25)",
            padding: "1rem",
          }}
        >
          <SpeedometerCanvas progress={progress} />
        </div>
      )}

      {/* skip hint */}
      {!exiting && (
        <div
          style={{
            position: "absolute", zIndex: 3,
            bottom: isMobile ? 14 : 20, left: 0, right: 0,
            textAlign: "center",
            fontSize: isMobile ? "0.58rem" : "0.62rem",
            letterSpacing: "0.18em",
            color: "#8892B0",
            animation: "skipHint 2s ease-in-out infinite",
            pointerEvents: "none",
          }}
        >
          {isMobile ? "TAP ANYWHERE TO SKIP" : "PRESS ANY KEY OR CLICK TO SKIP"}
        </div>
      )}
    </div>
  );
};

export default BootSequence;
