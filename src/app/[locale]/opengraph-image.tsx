import { routing } from "@/i18n/routing";
import { drawPreview, loadLogo, loadPreviewMessages, PREVIEW_SIZE } from "@/lib/preview-image";
import { site } from "@/lib/site";

export const size = PREVIEW_SIZE;
export const contentType = "image/png";
export const alt = site.name;

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { home } = await loadPreviewMessages((await params).locale);
  return drawPreview({
    title: home.title,
    titleSize: 76,
    // eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page
    children: <img src={await loadLogo()} alt="" width={400} height={400} />,
  });
}
