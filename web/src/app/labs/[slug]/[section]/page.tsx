import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LABS, LAB_BY_SLUG, LAB_SECTIONS, type LabSectionSlug } from "@/lib/labs";
import { ThemeShell } from "@/components/labs/ThemeShell";

const SECTIONS = LAB_SECTIONS.map((s) => s.slug);

export function generateStaticParams() {
  return LABS.flatMap((lab) => SECTIONS.map((section) => ({ slug: lab.slug, section })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}): Promise<Metadata> {
  const { slug, section } = await params;
  const lab = LAB_BY_SLUG[slug];
  const sec = LAB_SECTIONS.find((s) => s.slug === section);
  if (!lab || !sec) return {};
  return { title: `${sec.label} — ${lab.name} lab` };
}

export default async function LabSectionPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = await params;
  if (!LAB_BY_SLUG[slug] || !SECTIONS.includes(section as LabSectionSlug)) notFound();
  return <ThemeShell slug={slug} section={section as LabSectionSlug} />;
}
