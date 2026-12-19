import { notFound } from "next/navigation";
import { getPreviewSignedIn } from "@/components/preview/get-signed-in";
import { PREVIEW_VARIANTS, getPreviewVariant } from "@/components/preview/variants/shared";
import { LinearLanding } from "@/components/preview/variants/linear";
import { PastelLanding } from "@/components/preview/variants/pastel";
import { GlassLanding } from "@/components/preview/variants/glass";
import { EditorialLanding } from "@/components/preview/variants/editorial";
import { TechnicalLanding } from "@/components/preview/variants/technical";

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
    case "linear":
      return <LinearLanding signedIn={signedIn} />;
    case "pastel":
      return <PastelLanding signedIn={signedIn} />;
    case "glass":
      return <GlassLanding signedIn={signedIn} />;
    case "editorial":
      return <EditorialLanding signedIn={signedIn} />;
    case "technical":
      return <TechnicalLanding signedIn={signedIn} />;
  }
}
