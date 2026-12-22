import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LABS, LAB_BY_SLUG } from "@/lib/labs";
import { V_BY_SLUG } from "@/lib/variations";
import { VariationDashboard } from "@/components/labs/VariationLab";
import Aperture from "@/components/labs/Aperture";
import Monolith from "@/components/labs/Monolith";
import Meridian from "@/components/labs/Meridian";
import Ledger from "@/components/labs/Ledger";
import Prism from "@/components/labs/Prism";
import Halide from "@/components/labs/Halide";
import Carbon from "@/components/labs/Carbon";
import Forge from "@/components/labs/Forge";
import Gazette from "@/components/labs/Gazette";
import Neon from "@/components/labs/Neon";
import Observatory from "@/components/labs/Observatory";
import { Noir2 } from "@/components/labs/RedoA";
import { Fieldnotes, Dayline, Werkstatt, Planner } from "@/components/labs/NewMix";
import Pulse from "@/components/labs/Pulse";
import Timecheck from "@/components/labs/Timecheck";
import PixelQuest from "@/components/labs/PixelQuest";

const VIEWS: Record<string, React.ComponentType> = {
  aperture: Aperture,
  monolith: Monolith,
  meridian: Meridian,
  ledger: Ledger,
  prism: Prism,
  halide: Halide,
  carbon: Carbon,
  forge: Forge,
  gazette: Gazette,
  neon: Neon,
  observatory: Observatory,
  pulse: Pulse,
  noir: Noir2,
  fieldnotes: Fieldnotes,
  dayline: Dayline,
  werkstatt: Werkstatt,
  planner: Planner,
  timecheck: Timecheck,
  pixelquest: PixelQuest,
};

export function generateStaticParams() {
  return LABS.map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lab = LAB_BY_SLUG[slug];
  if (!lab) return {};
  return { title: `${lab.name} — Dashboard lab` };
}

export default async function LabViewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const variation = V_BY_SLUG[slug];
  if (variation) return <VariationDashboard spec={variation} />;
  const View = VIEWS[slug];
  if (!View) notFound();
  return <View />;
}
