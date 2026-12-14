import React from "react";

const AboutPageLeft = () => {
  const techStack = [
    "Java 17", "Spring Boot", "TypeScript", "JavaScript", "SQL",
    "Node.js", "Express.js", "Fastify", "REST APIs", "GraphQL",
    "Microservices", "Apache Kafka", "API Gateway",
    "React.js", "Next.js", "Redux Toolkit", "Tailwind CSS", "PWA",
    "PostgreSQL", "MySQL", "MS SQL Server", "Redis", "DuckDB",
    "AWS (EC2, S3)", "Docker", "Kubernetes", "Jenkins", "GitHub Actions",
    "Prometheus", "Grafana", "ELK", "JWT / OAuth 2.0",
    "Claude API", "RAG",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: 720 }}>
      {/* File path prompt */}
      <div style={{ fontSize: "0.68rem", color: "#3D5166", display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <span style={{ color: "#00D4FF" }}>$</span>
        <span>cat</span>
        <span style={{ color: "#C8D8E8" }}>about/harit.md</span>
      </div>

      {/* Content terminal card */}
      <div className="term-window mc-panel-glow">
        <div className="term-titlebar">
          <span className="term-dot" style={{ background: "#FF4444" }} />
          <span className="term-dot" style={{ background: "#F6C90E" }} />
          <span className="term-dot" style={{ background: "#00FF88" }} />
          <span style={{ marginLeft: "0.5rem" }}>about/harit.md</span>
        </div>
        <div className="term-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p style={{ fontSize: "0.82rem", lineHeight: 1.85, color: "#8892B0", margin: 0 }}>
            Full Stack Software Engineer with <span style={{ color: "#00D4FF" }}>2+ years</span> of experience
            building production healthcare SaaS with Java, Spring Boot, React and TypeScript. I build REST APIs
            on a microservices, event-driven platform (Apache Kafka, API Gateway) on AWS, focused on secure,
            scalable, reliable and fault-tolerant applications, with AI/LLM integration (Claude API, RAG).
          </p>
          <p style={{ fontSize: "0.82rem", lineHeight: 1.85, color: "#8892B0", margin: 0 }}>
            Currently a Software Developer-I at{" "}
            <span style={{ color: "#00D4FF" }}>THB / Sekhmet Technologies</span>, building backend
            microservices and full-stack patient flows for a healthcare platform serving{" "}
            <span style={{ color: "#00D4FF" }}>10 hospital branches</span>. Previously built 80+ REST
            endpoints for{" "}
            <span style={{ color: "#00D4FF" }}>DueDash</span>, a startup-investor platform, at Modgenics.
          </p>
        </div>
      </div>

      {/* Tech stack */}
      <div>
        <div style={{ fontSize: "0.68rem", color: "#3D5166", marginBottom: "0.8rem" }}>
          <span style={{ color: "#00D4FF" }}>$</span> ls tech_stack/ --all
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {techStack.map((tech) => (
            <span key={tech} className="tech-tag">{tech}</span>
          ))}
        </div>
      </div>

      {/* Quick facts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))",
          gap: "0.6rem",
        }}
      >
        {[
          { key: "LOCATION",     val: "Bengaluru, Karnataka" },
          { key: "CURRENT_ROLE", val: "Software Developer-I @ THB" },
          { key: "EDUCATION",    val: "B.Tech IT — GGSIPU (GPA 9.36)" },
          { key: "AWARDS",       val: "4★ CodeChef · Academic Scholar" },
          { key: "CERTIFICATION", val: "Meta Web Developer (with AI)" },
          { key: "PHONE",        val: "+91-8302305731" },
          { key: "EMAIL",        val: "haritdheer@gmail.com" },
        ].map((f) => (
          <div
            key={f.key}
            style={{
              border: "1px solid rgba(0,212,255,0.1)",
              borderRadius: "3px",
              padding: "0.6rem 0.8rem",
              background: "rgba(6,15,30,0.6)",
            }}
          >
            <div style={{ fontSize: "0.58rem", color: "#3D5166", letterSpacing: "0.1em", marginBottom: "0.3rem" }}>
              {f.key}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#C8D8E8" }}>{f.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AboutPageLeft;
