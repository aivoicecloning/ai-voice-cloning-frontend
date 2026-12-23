import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { container } from "@/components/styles";
import { ProjectsApp } from "@/features/projects/projects-app";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("projects");
  return { title: t("title"), robots: { index: false } };
}

export default function AppPage() {
  return (
    <div className={`${container} min-h-[70dvh] py-10`}>
      <Suspense>
        <ProjectsApp />
      </Suspense>
    </div>
  );
}
