import { notFound } from "next/navigation";
import { getPreviewSignedIn } from "@/components/preview/get-signed-in";
import { PREVIEW_VARIANTS, getPreviewVariant } from "@/components/preview/variants/shared";
import { LinearDownload } from "@/components/preview/variants/linear";
import { PastelDownload } from "@/components/preview/variants/pastel";
import { GlassDownload } from "@/components/preview/variants/glass";
import { EditorialDownload } from "@/components/preview/variants/editorial";
import { TechnicalDownload } from "@/components/preview/variants/technical";

export function generateStaticParams() {
  return PREVIEW_VARIANTS.map((variant) => ({ variant: variant.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const item = getPreviewVariant(variant);
  return {
    title: item ? `${item.name} — Kairos downloads concept` : "Kairos downloads concept",
    robots: { index: false, follow: false },
  };
}

export default async function PreviewDownloadPage({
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
      return <LinearDownload signedIn={signedIn} />;
    case "pastel":
      return <PastelDownload signedIn={signedIn} />;
    case "glass":
      return <GlassDownload signedIn={signedIn} />;
    case "editorial":
      return <EditorialDownload signedIn={signedIn} />;
    case "technical":
      return <TechnicalDownload signedIn={signedIn} />;
  }
}
