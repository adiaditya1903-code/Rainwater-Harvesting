import React from "react";
import Link from "next/link";
import { RainWiseLogo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-[#102B35] text-slate-200 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2">
            <Link href="/" className="inline-block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]">
              <RainWiseLogo dark />
            </Link>
            <p className="mt-4 max-w-md text-sm text-slate-300 leading-relaxed">
              RainWise makes rooftop rainwater harvesting feasibility analysis clear,
              educational, and directly accessible for households, farmers, students,
              and institutions — no account required.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#CCFBF1] mb-3">
              Application
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/dashboard" className="text-slate-300 hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link href="/calculator" className="text-slate-300 hover:text-white transition-colors">Rainwater Calculator</Link></li>
              <li><Link href="/gis" className="text-slate-300 hover:text-white transition-colors">Karnataka Village GIS</Link></li>
              <li><Link href="/rainfall" className="text-slate-300 hover:text-white transition-colors">Rainfall Analysis</Link></li>
              <li><Link href="/storage" className="text-slate-300 hover:text-white transition-colors">Storage Sizing</Link></li>
              <li><Link href="/feasibility" className="text-slate-300 hover:text-white transition-colors">Feasibility Report</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#CCFBF1] mb-3">
              Explore & Learn
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/#explore-map" className="text-slate-300 hover:text-white transition-colors">Interactive Map</Link></li>
              <li><Link href="/#solutions" className="text-slate-300 hover:text-white transition-colors">Harvesting Solutions</Link></li>
              <li><Link href="/awareness" className="text-slate-300 hover:text-white transition-colors">Awareness Guide</Link></li>
              <li><Link href="/history" className="text-slate-300 hover:text-white transition-colors">Saved History</Link></li>
              <li><Link href="/about" className="text-slate-300 hover:text-white transition-colors">About Project</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-300">
          <p>© {new Date().getFullYear()} RainWise. Educational & Preliminary Feasibility Tool.</p>
          <p>All calculations are estimates only and not professional engineering approvals.</p>
        </div>
      </div>
    </footer>
  );
}
