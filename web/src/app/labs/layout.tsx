import type { Metadata } from "next";
import { Silkscreen } from "next/font/google";
import { LABS } from "@/lib/labs";
import "./labs.css";

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Labs",
  description: `${LABS.length} dashboard directions for Kairos.`,
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`lab-root ${silkscreen.variable}`}>{children}</div>;
}
