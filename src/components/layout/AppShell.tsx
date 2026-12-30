"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calculator,
  CloudRain,
  ClipboardCheck,
  Container,
  BookOpen,
  History,
  Info,
  Menu,
  X,
  Home,
  CheckCircle2,
  Map,
} from "lucide-react";
import { RainWiseLogo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/calculator", label: "Calculator", icon: Calculator },
  { href: "/gis", label: "Village GIS Map", icon: Map },
  { href: "/rainfall", label: "Rainfall Analysis", icon: CloudRain },
  { href: "/feasibility", label: "Feasibility", icon: ClipboardCheck },
  { href: "/storage", label: "Storage Sizing", icon: Container },
  { href: "/awareness", label: "Awareness Guide", icon: BookOpen },
  { href: "/history", label: "Saved History", icon: History },
  { href: "/about", label: "About Project", icon: Info },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex bg-[#F5F9F8]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-[#102B35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#102B35] text-white z-30 border-r border-white/10"
      >
        <div className="flex h-16 items-center px-5 border-b border-white/10">
          <Link
            href="/"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
          >
            <RainWiseLogo dark />
          </Link>
        </div>

        <nav aria-label="Application sections" className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-[#CCFBF1]/70">
            Tools & Guides
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#0D9488] text-white shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#CCFBF1]"
                  />
                )}
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-slate-200">
            <p className="flex items-center gap-1.5 font-semibold text-[#CCFBF1]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Direct Open Access
            </p>
            <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
              No account needed. Your calculations save right in this browser.
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            Back to Homepage
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#102B35]/55 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        id="app-mobile-nav"
        aria-label="Mobile workspace navigation"
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#102B35] text-white flex flex-col transition-transform duration-200 lg:hidden shadow-2xl",
          mobileOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            <RainWiseLogo dark />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile application sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#0D9488] text-white"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-colors"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Homepage
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#DCE8E6] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="app-mobile-nav"
              className="lg:hidden rounded-xl p-2 text-[#102B35] hover:bg-[#E6FBF6] transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="lg:hidden shrink-0">
              <Link href="/">
                <RainWiseLogo />
              </Link>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm text-[#475569] min-w-0">
              <span className="inline-block h-2 w-2 rounded-full bg-[#0D9488] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#102B35] truncate">
                {currentItem?.label ?? "RainWise"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/calculator"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F766E] transition-colors shadow-sm"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Quick Calculator</span>
              <span className="sm:hidden">Calculate</span>
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {children}
        </main>

        <footer className="border-t border-[#DCE8E6] bg-white px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#475569] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 no-print">
          <p>
            © {new Date().getFullYear()} RainWise — Rainwater Harvesting Feasibility & Awareness Tool
          </p>
          <p>Estimates are indicative only and not professional engineering approvals.</p>
        </footer>
      </div>
    </div>
  );
}
