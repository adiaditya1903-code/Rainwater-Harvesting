import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { RainWiseProvider } from "@/lib/context/RainWiseContext";

export const metadata: Metadata = {
  title: "RainWise – Rainwater Harvesting Feasibility & Awareness Tool",
  description:
    "Estimate your rooftop rainwater harvesting potential, analyze historical rainfall, size storage tanks or recharge pits, and make informed water conservation decisions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F5F9F8] text-[#102B35] antialiased font-sans">
        <ToastProvider>
          <RainWiseProvider>{children}</RainWiseProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
