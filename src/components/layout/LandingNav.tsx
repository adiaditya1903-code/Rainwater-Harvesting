"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, Menu, X } from "lucide-react";
import { RainWiseLogo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#benefits", label: "Benefits", match: null },
  { href: "/#how-it-works", label: "How It Works", match: null },
  { href: "/#explore-map", label: "Map", match: null },
  { href: "/#solutions", label: "Solutions", match: null },
  { href: "/gis", label: "Village GIS", match: "/gis" },
  { href: "/dashboard", label: "Dashboard", match: "/dashboard" },
  { href: "/awareness", label: "Awareness", match: "/awareness" },
  { href: "/about", label: "About", match: "/about" },
];

export function LandingNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE8E6] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-[#102B35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]">
          <RainWiseLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = link.match ? pathname === link.match : false;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#E6FBF6] text-[#0F766E]"
                    : "text-[#334155] hover:bg-[#F5F9F8] hover:text-[#102B35]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href="/calculator"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Calculate Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="landing-mobile-nav"
          className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#102B35] hover:bg-[#E6FBF6] transition-colors cursor-pointer"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav
          id="landing-mobile-nav"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#DCE8E6] bg-white px-4 py-4 space-y-1 shadow-lg animate-fade-up"
        >
          {NAV_LINKS.map((link) => {
            const isActive = link.match ? pathname === link.match : false;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#E6FBF6] text-[#0F766E]"
                    : "text-[#102B35] hover:bg-[#F5F9F8]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-[#E8F0EE]">
            <Link
              href="/calculator"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F766E] transition-colors"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Calculate Now
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
