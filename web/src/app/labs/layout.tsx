import type { Metadata } from "next";
import { LABS } from "@/lib/labs";
import "./labs.css";

export const metadata: Metadata = {
  title: "Labs",
  description: `${LABS.length} dashboard directions for Kairos.`,
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return <div className="lab-root">{children}</div>;
}
