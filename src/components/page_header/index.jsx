import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LuArrowRight } from "react-icons/lu";
import { NAV_LINKS, isActivePath } from "../../utils/navLinks";

/* Leads the visitor on to the next section (the last page wraps back to home) */
const NextPage = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const idx = NAV_LINKS.findIndex((l) => isActivePath(pathname, l.path));
  if (idx === -1) return null;
  const next = NAV_LINKS[(idx + 1) % NAV_LINKS.length];
  const NextIcon = next.icon;

  return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: "0.5rem" }}>
      <button
        className="mc-btn"
        onClick={() => navigate(next.path)}
        style={{ fontSize: "0.75rem", letterSpacing: "0.12em", display: "inline-flex", alignItems: "center", gap: "0.55rem" }}
      >
        <NextIcon size={14} />
        {next.path === "/" ? "BACK TO HOME" : `NEXT: ${next.label}`}
        <LuArrowRight size={14} />
      </button>
    </div>
  );
};

const PageHeader = ({ children, className, childrenClass, heading = "Section", headingId = "00" }) => {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: "2rem", paddingBottom: "2rem" }}
      className={className}
    >
      <div className="section-header">
        <span className="section-id">[{headingId}]</span>
        <span className="section-title">{heading}</span>
        <div className="section-line" />
      </div>
      <div className={childrenClass}>{children}</div>
      <NextPage />
    </div>
  );
};

export default PageHeader;
