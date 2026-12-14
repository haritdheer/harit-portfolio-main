import { LuHome, LuUser, LuBriefcase, LuGraduationCap, LuCpu, LuFolderGit2, LuMail } from "react-icons/lu";

// Single source of truth for site navigation (navbar, mobile tab bar, next-page links)
export const NAV_LINKS = [
  { label: "HOME",       short: "Home",     path: "/",           icon: LuHome },
  { label: "ABOUT",      short: "About",    path: "/about",      icon: LuUser },
  { label: "EXPERIENCE", short: "Work",     path: "/experience", icon: LuBriefcase },
  { label: "EDUCATION",  short: "Edu",      path: "/education",  icon: LuGraduationCap },
  { label: "SKILLS",     short: "Skills",   path: "/skills",     icon: LuCpu },
  { label: "PROJECTS",   short: "Projects", path: "/projects",   icon: LuFolderGit2 },
  { label: "CONTACT",    short: "Contact",  path: "/contact",    icon: LuMail },
];

// "/home" is also routed to the home page
export const isActivePath = (pathname, path) =>
  pathname === path || (path === "/" && pathname === "/home");
