import { notFound } from "next/navigation";
import { getPreviewSignedIn } from "@/components/preview/get-signed-in";
import { PREVIEW_VARIANTS, getPreviewVariant } from "@/components/preview/variants/shared";
import { ManifestoDownload } from "@/components/preview/variants/manifesto";
import { AuroraDownload } from "@/components/preview/variants/aurora";
import { MonolithDownload } from "@/components/preview/variants/monolith";
import { SwissDownload } from "@/components/preview/variants/swiss";
import { PlaygroundDownload } from "@/components/preview/variants/playground";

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
    case "manifesto":
      return <ManifestoDownload signedIn={signedIn} />;
    case "aurora":
      return <AuroraDownload signedIn={signedIn} />;
    case "monolith":
      return <MonolithDownload signedIn={signedIn} />;
    case "swiss":
      return <SwissDownload signedIn={signedIn} />;
    case "playground":
      return <PlaygroundDownload signedIn={signedIn} />;
  }
}
