import React, { useRef, useState } from "react";
import PageHeader from "../page_header";
import useIsMobile from "../../utils/useIsMobile";

const MISSIONS = [
  {
    id: "SWD-001",
    role: "Software Developer-I",
    company: "THB c/o Sekhmet Technologies",
    location: "Bengaluru",
    url: "https://thb.group/",
    duration: "Oct 2024 — Present",
    status: "ACTIVE",
    stack: [
      "Java", "Spring Boot", "Microservices", "Apache Kafka", "API Gateway", "REST APIs",
      "React", "TypeScript", "PWA", "Redis", "AWS (EC2, S3)", "Jenkins",
      "Prometheus", "Grafana", "ELK", "JWT / OAuth 2.0", "Claude API", "WebRTC",
    ],
    log: [
      { type: "ok",   text: "Built Java + Spring Boot microservices for patient management, appointment booking, profile & cost estimation — healthcare platform serving 10 hospital branches" },
      { type: "ok",   text: "Shipped features across independently deployed services: database-per-service, API Gateway, async inter-service communication over Apache Kafka" },
      { type: "ok",   text: "Fault-tolerant event processing with retry mechanisms + dead-letter queues (DLQ)" },
      { type: "ok",   text: "Designed RESTful APIs with input validation, error handling & optimistic concurrency control" },
      { type: "ok",   text: "JWT / OAuth 2.0 auth + RBAC for patients and hospital staff" },
      { type: "ok",   text: "Integrated Razorpay pay-now/pay-later and 100ms real-time video consultations (WebRTC)" },
      { type: "ok",   text: "Deployed on AWS (EC2, S3) via Jenkins CI/CD · observability with Prometheus, Grafana & ELK" },
      { type: "ok",   text: "Performance: SQL query/index tuning, Redis caching, API pagination, lazy loading" },
      { type: "ok",   text: "Integrated the Anthropic Claude API with RAG (contextual retrieval, structured outputs)" },
      { type: "ok",   text: "Five-mode cost-estimation workflow + CRM modules — cut operational task time by 50%" },
      { type: "info", text: "Owned core patient flows (auth, appointments, profile) end to end — backend APIs to React + TypeScript PWA" },
    ],
  },
  {
    id: "SDE-002",
    role: "Software Development Engineer Intern",
    company: "Modgenics Technology Pvt. Ltd",
    location: "Hyderabad",
    url: "https://www.modgenics.co",
    duration: "Jul 2023 — Jun 2024",
    status: "COMPLETED",
    stack: ["JavaScript", "Node.js", "Express.js", "REST APIs", "SQL", "EJS"],
    log: [
      { type: "ok",   text: "Built and integrated 80+ REST endpoints on Node.js / Express.js for DueDash" },
      { type: "ok",   text: "Powered 10+ investor dashboards for the startup-investor platform" },
      { type: "ok",   text: "Led code reviews that caught 10+ pre-merge regressions" },
      { type: "info", text: "Standardized API validation and error handling" },
    ],
  },
  {
    id: "DEV-003",
    role: "Developer Intern",
    company: "CCBUL India",
    location: "Bengaluru",
    url: "https://ccbul.com",
    duration: "Jul 2022 — Sep 2022",
    status: "COMPLETED",
    stack: ["Java", "Node.js", "MVC", "HTML", "CSS"],
    log: [
      { type: "ok",   text: "Developed MVC-based web modules using Java & Node.js" },
      { type: "ok",   text: "Built responsive webpages and UI logic for internal tools" },
      { type: "info", text: "Assisted in debugging and performance improvements" },
    ],
  },
];

const LogLine = ({ type, text }) => {
  const prefix = { ok: "✓", info: "·", warn: "!", err: "✗" };
  const colors  = { ok: "#00FF88", info: "#8892B0", warn: "#F6C90E", err: "#FF4444" };
  return (
    <div style={{ fontSize: "0.7rem", lineHeight: 1.75, display: "flex", gap: "0.5rem", color: colors[type] || "#8892B0" }}>
      <span>{prefix[type] || "·"}</span>
      <span>{text}</span>
    </div>
  );
};

const Experiencepage = () => {
  const isMobile  = useIsMobile();
  const [active, setActive] = useState(0);
  const detailRef = useRef(null);
  const mission   = MISSIONS[active];

  const handleSelect = (i) => {
    setActive(i);
    if (isMobile && detailRef.current) {
      setTimeout(() => detailRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  return (
    <PageHeader heading="Where I've Worked" headingId="02">
      <div
        style={{
          display: isMobile ? "flex" : "grid",
          flexDirection: "column",
          gridTemplateColumns: "minmax(0,1fr) minmax(0,1.4fr)",
          gap: isMobile ? "1rem" : "1.5rem",
          alignItems: "start",
        }}
      >
        {/* selector */}
        <div>
          {MISSIONS.map((m, i) => (
            <div
              key={m.id}
              onClick={() => handleSelect(i)}
              style={{
                border: `1px solid ${active === i ? "rgba(0,212,255,0.4)" : "rgba(0,212,255,0.1)"}`,
                borderRadius: "5px",
                padding: isMobile ? "0.65rem 0.85rem" : "0.75rem 1rem",
                cursor: "pointer",
                background: active === i ? "rgba(0,212,255,0.04)" : "rgba(6,15,30,0.6)",
                transition: "all 0.2s",
                marginBottom: "0.5rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.25rem" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: "0.58rem", color: "#3D5166", letterSpacing: "0.1em" }}>[{m.id}]</span>
                  <div style={{ fontSize: isMobile ? "0.78rem" : "0.82rem", color: active === i ? "#00D4FF" : "#C8D8E8", fontWeight: 600, marginTop: "0.12rem" }}>
                    {m.role}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#8892B0" }}>
                    <a href={m.url} target="_blank" rel="noreferrer" style={{ color: "#00D4FF" }}>{m.company}</a>
                    {" "}— {m.location}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem", flexShrink: 0 }}>
                  <span style={{
                    fontSize: "0.56rem", letterSpacing: "0.08em",
                    color: m.status === "ACTIVE" ? "#00FF88" : "#3D5166",
                    border: `1px solid ${m.status === "ACTIVE" ? "rgba(0,255,136,0.3)" : "rgba(61,81,102,0.4)"}`,
                    padding: "0.12rem 0.4rem", borderRadius: "2px",
                    display: "inline-flex", alignItems: "center", gap: "0.3rem",
                  }}>
                    {m.status === "ACTIVE" && <span className="status-dot" style={{ width: 5, height: 5 }} />}
                    {m.status}
                  </span>
                  <span style={{ fontSize: "0.62rem", color: "#3D5166", whiteSpace: "nowrap" }}>{m.duration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* detail */}
        <div
          ref={detailRef}
          className="term-window"
          style={{ position: isMobile ? "static" : "sticky", top: "100px" }}
        >
          <div className="term-titlebar">
            <span className="term-dot" style={{ background: "#FF4444" }} />
            <span className="term-dot" style={{ background: "#F6C90E" }} />
            <span className="term-dot" style={{ background: "#00FF88" }} />
            <span style={{ marginLeft: "0.5rem" }}>mission/{mission.id.toLowerCase()}.log</span>
          </div>
          <div className="term-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ fontSize: "0.68rem", color: "#3D5166" }}>
              $ cat mission/{mission.id.toLowerCase()}.log
            </div>
            <div>
              <div style={{ color: "#00D4FF", fontSize: "0.86rem", fontWeight: 600 }}>{mission.role}</div>
              <div style={{ fontSize: "0.7rem", color: "#8892B0", marginTop: "0.15rem" }}>
                {mission.company} · {mission.location}
              </div>
              <div style={{ fontSize: "0.63rem", color: "#3D5166", marginTop: "0.12rem" }}>{mission.duration}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.65rem", color: "#3D5166", marginBottom: "0.4rem" }}>── deployment log ──</div>
              {mission.log.map((l, i) => <LogLine key={i} type={l.type} text={l.text} />)}
            </div>
            <div>
              <div style={{ fontSize: "0.65rem", color: "#3D5166", marginBottom: "0.5rem" }}>── tech stack ──</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                {mission.stack.map(t => <span key={t} className="tech-tag">{t}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageHeader>
  );
};

export default Experiencepage;
