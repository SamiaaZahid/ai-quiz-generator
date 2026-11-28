"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Create" },
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full border-b border-[#D9D9D9] bg-[#FFFFFF] sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#000000] font-semibold tracking-tight text-base"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 bg-[#000000] text-[#FFFFFF] text-xs font-bold tracking-wider">
            AQ
          </span>
          <span>AI Quiz Generator</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors ${
                  isActive
                    ? "text-[#000000] font-semibold underline underline-offset-8 decoration-2"
                    : "text-[#6B6B6B] hover:text-[#000000]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href="/create" className="btn-primary px-4 py-2 text-xs uppercase tracking-wider">
            Start Quiz
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 border border-[#D9D9D9] text-[#000000] hover:border-[#000000] transition-colors"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#D9D9D9] bg-[#FFFFFF] px-4 py-4 flex flex-col gap-3"
          aria-label="Mobile"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`py-2 text-sm border-b border-[#F2F2F2] ${
                  isActive ? "text-[#000000] font-semibold" : "text-[#6B6B6B]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/create"
            onClick={() => setMobileOpen(false)}
            className="btn-primary px-4 py-2.5 text-xs uppercase tracking-wider mt-1"
          >
            Start Quiz
          </Link>
        </nav>
      )}
    </header>
  );
}
