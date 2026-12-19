import { notFound } from "next/navigation";
import { getPreviewSignedIn } from "@/components/preview/get-signed-in";
import { PREVIEW_VARIANTS, getPreviewVariant } from "@/components/preview/variants/shared";
import { ManifestoLanding } from "@/components/preview/variants/manifesto";
import { AuroraLanding } from "@/components/preview/variants/aurora";
import { MonolithLanding } from "@/components/preview/variants/monolith";
import { SwissLanding } from "@/components/preview/variants/swiss";
import { PlaygroundLanding } from "@/components/preview/variants/playground";

export function generateStaticParams() {
  return PREVIEW_VARIANTS.map((variant) => ({ variant: variant.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const item = getPreviewVariant(variant);
  return {
    title: item ? `${item.name} — Kairos landing concept` : "Kairos landing concept",
    robots: { index: false, follow: false },
  };
}

export default async function PreviewLandingPage({
  params,
}: {
  params: Promise<{ variant: string }>;
}) {
  const { variant } = await params;
  const item = getPreviewVariant(variant);
  if (!item) notFound();

  const signedIn = await getPreviewSignedIn();

  switch (item.id) {
    case "manifesto":
      return <ManifestoLanding signedIn={signedIn} />;
    case "aurora":
      return <AuroraLanding signedIn={signedIn} />;
    case "monolith":
      return <MonolithLanding signedIn={signedIn} />;
    case "swiss":
      return <SwissLanding signedIn={signedIn} />;
    case "playground":
      return <PlaygroundLanding signedIn={signedIn} />;
  }
}
