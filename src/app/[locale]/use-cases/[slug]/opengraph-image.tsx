import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { drawPreview, loadLogo, loadPreviewMessages, PREVIEW_SIZE } from "@/lib/preview-image";
import { site } from "@/lib/site";
import { USE_CASES } from "@/lib/use-cases";

export const size = PREVIEW_SIZE;
export const contentType = "image/png";
export const alt = site.name;

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => USE_CASES.map((slug) => ({ locale, slug })));

export default async function UseCaseImage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const useCase = USE_CASES.find((known) => known === slug) ?? notFound();
  const { title, scene } = (await loadPreviewMessages(locale)).useCases.items[useCase];

  return drawPreview({
    title,
    titleSize: 60,
    logo: await loadLogo(),
    children: (
      <div style={{ display: "flex", flexDirection: "column", width: 420 }}>
        {scene.map(([label, line], index) => (
          <div
            key={label}
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: index === 0 ? 0 : 20,
              padding: "20px 28px",
              borderRadius: 24,
              background: "#ffffff",
              color: "#14201b",
            }}
          >
            <div style={{ fontSize: 22, color: "#0b6b4b" }}>{label}</div>
            <div style={{ fontSize: 30, lineHeight: 1.2, marginTop: 4 }}>{line}</div>
          </div>
        ))}
      </div>
    ),
  });
}
