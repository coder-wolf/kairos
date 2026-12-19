import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kairos landing & download concepts",
  description: "Five full landing page and downloads page design directions for Kairos.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
