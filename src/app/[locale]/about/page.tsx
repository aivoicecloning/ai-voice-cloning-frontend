import type { Metadata } from "next";
import { useMessages } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { TextPage } from "@/components/text-page";
import { pageMetadata } from "@/lib/seo";
import { author } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return pageMetadata(await getLocale(), "/about", t("metaTitle"), t("metaDescription"));
}

export default function AboutPage() {
  const { about } = useMessages();
  return (
    <TextPage title={about.title} sections={about.sections}>
      <section className="mt-10">
        <h2 className="text-2xl font-semibold">{about.authorTitle}</h2>
        <p className="mt-3 text-lg leading-relaxed">
          <bdi>{author.name}</bdi>
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-lg">
          {author.links.map(({ name, url }) => (
            <li key={url}>
              <a href={url} rel="me" className="underline underline-offset-4 hover:text-accent">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </TextPage>
  );
}
