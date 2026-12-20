import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LABS, LAB_BY_SLUG } from "@/lib/labs";
import Aperture from "@/components/labs/Aperture";
import Monolith from "@/components/labs/Monolith";
import Atlas from "@/components/labs/Atlas";
import Ledger from "@/components/labs/Ledger";
import Prism from "@/components/labs/Prism";
import Solstice from "@/components/labs/Solstice";
import Tempo from "@/components/labs/Tempo";
import Forge from "@/components/labs/Forge";
import Canvas from "@/components/labs/Canvas";
import Pulse from "@/components/labs/Pulse";

const VIEWS: Record<string, React.ComponentType> = {
  aperture: Aperture,
  monolith: Monolith,
  atlas: Atlas,
  ledger: Ledger,
  prism: Prism,
  solstice: Solstice,
  tempo: Tempo,
  forge: Forge,
  canvas: Canvas,
  pulse: Pulse,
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
