import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LABS, LAB_BY_SLUG } from "@/lib/labs";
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
import { Botanical2, Midcentury2, Noir2, Blueprint2, Deco2 } from "@/components/labs/RedoA";
import { Railway2, Zen2, Chalk2, Brutalist2, Chrome2 } from "@/components/labs/RedoB";
import Pulse from "@/components/labs/Pulse";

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
  botanical: Botanical2,
  midcentury: Midcentury2,
  noir: Noir2,
  blueprint: Blueprint2,
  deco: Deco2,
  railway: Railway2,
  zen: Zen2,
  chalk: Chalk2,
  brutalist: Brutalist2,
  chrome: Chrome2,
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
  const View = VIEWS[slug];
  if (!View) notFound();
  return <View />;
}
