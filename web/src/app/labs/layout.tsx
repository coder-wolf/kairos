import type { Metadata } from "next";
import "./labs.css";

export const metadata: Metadata = {
  title: "Labs",
  description: "Ten new directions for the Kairos dashboard.",
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return <div className="lab-root">{children}</div>;
}
