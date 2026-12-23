"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/insightos", label: "InsightOS" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <Link href="/" className="nav-name">Sourasish Paul</Link>
      <nav aria-label="Main">
        {items.map((i) => (
          <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : path.startsWith(i.href + "/") ? "true" : undefined}>
            {i.label}
          </Link>
        ))}
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}
