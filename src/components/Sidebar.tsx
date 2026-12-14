"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/quiz", label: "Quiz", icon: "❓" },
  { href: "/emoji", label: "Emoji Puzzle", icon: "🧩" },
  { href: "/animal", label: "Animal Slot", icon: "🎰" },
  { href: "/lucky", label: "Lucky Member", icon: "🎁" },
  { href: "/admin", label: "Admin", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <button
        className="collapse-btn"
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? "Show menu" : "Hide menu"}
        aria-label="Toggle menu"
      >
        {collapsed ? "»" : "«"}
      </button>

      <div className="brand">
        {/* Put your SAY logo at public/logo.png */}
        <img
          src="/logo.png"
          alt="SAY"
          className="brand-logo"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        {!collapsed && (
          <div>
            <div className="brand-title">SAY</div>
            <div className="brand-sub">Zonuam Corps</div>
          </div>
        )}
      </div>

      <nav>
        {LINKS.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={`nav-link ${active ? "active" : ""}`} title={l.label}>
              <span className="nav-icon">{l.icon}</span>
              {!collapsed && <span>{l.label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && <div className="sidebar-foot">Berampu Night ✨</div>}
    </aside>
  );
}
