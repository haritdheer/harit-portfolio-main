import React, { useEffect, useState } from "react";

/* ─── Real visitor counter (CounterAPI v2 — public counter, CORS-open) ── */
const WORKSPACE = "haritdheer";
const KEY       = "harit-portfolio-visits";
const BASE_URL  = `https://api.counterapi.dev/v2/${WORKSPACE}/${KEY}`;

// Visits recorded on the old v1 counter before the v2 migration; the v2
// counter started from 0, so the displayed total is v1 total + v2 count.
const V1_VISITS = 741;

// v2-era cache key — the old "hd_vc_real" key held raw v1 counts and is ignored
const CACHE_KEY = "hd_vc_v2";
const readCache = () => {
  try { return parseInt(localStorage.getItem(CACHE_KEY) || "0", 10) || 0; } catch { return 0; }
};
const writeCache = (n) => {
  try { localStorage.setItem(CACHE_KEY, String(n)); } catch { /* storage blocked */ }
};

const animateTo = (target, setter) => {
  const cached = readCache();
  const start  = cached || Math.max(0, target - 30);
  let cur = start;
  if (cur >= target) { setter(target); return; }
  const steps = target - cur;
  const id = setInterval(() => {
    cur = Math.min(cur + 1, target);
    setter(cur);
    if (cur >= target) clearInterval(id);
  }, Math.max(16, 500 / steps));
};

export const useVisitorCount = () => {
  const [display, setDisplay] = useState(() => readCache() || null);
  const [status, setStatus] = useState("loading"); // loading | live | offline

  useEffect(() => {
    const isNewSession = !sessionStorage.getItem("hd_vs");
    const endpoint = isNewSession ? `${BASE_URL}/up` : BASE_URL;

    fetch(endpoint)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        const raw = data?.data?.up_count;
        if (typeof raw !== "number") throw new Error("no count");
        // v2 buffers increments, so /up returns the pre-increment value — count this visit ourselves
        const live  = V1_VISITS + (isNewSession ? raw + 1 : raw);
        const count = Math.max(live, readCache());
        if (isNewSession) sessionStorage.setItem("hd_vs", "1");
        animateTo(count, setDisplay);
        writeCache(count);
        setStatus("live");
      })
      .catch(() => {
        setStatus("offline");
        // keep a cached real count if there is one; otherwise show the known v1 total
        if (!readCache()) animateTo(V1_VISITS, setDisplay);
      });
  }, []);

  return { display, status };
};

/* ─── Shared signal bars ─────────────────────────────────────────── */
export const SignalBars = ({ strength = 4, max = 5 }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
    {Array.from({ length: max }, (_, i) => (
      <div
        key={i}
        style={{
          width: 4,
          height: 4 + i * 3,
          borderRadius: 1,
          background: i < strength ? "#00D4FF" : "rgba(0,212,255,0.15)",
          boxShadow: i < strength ? "0 0 4px rgba(0,212,255,0.5)" : "none",
          transition: "background 0.3s",
        }}
      />
    ))}
  </div>
);
