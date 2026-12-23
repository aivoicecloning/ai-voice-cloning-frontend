import type content from "../../messages/en/content.json";
import type legal from "../../messages/en/legal.json";
import type projects from "../../messages/en/projects.json";
import type ui from "../../messages/en/ui.json";
import type { Locale } from "./routing";

type Errors = { errors: (typeof ui)["errors"] & (typeof projects)["projectErrors"] };

export type Messages = typeof ui & typeof content & typeof legal & Pick<typeof projects, "projects"> & Errors;

export async function loadMessages(locale: Locale): Promise<Messages> {
  const [ui, content, legal, { default: projects }] = await Promise.all([
    import(`../../messages/${locale}/ui.json`),
    import(`../../messages/${locale}/content.json`),
    import(`../../messages/${locale}/legal.json`),
    import(`../../messages/${locale}/projects.json`),
  ]);
  return {
    ...ui.default,
    ...content.default,
    ...legal.default,
    projects: projects.projects,
    errors: { ...ui.default.errors, ...projects.projectErrors },
  };
}
