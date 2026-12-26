import { useQueries } from "@tanstack/react-query";
import { useSession } from "@/features/session/session";
import type { Project, SavedText } from "@/lib/models";
import { useDataQueries } from "@/lib/client-services";

/** The texts of the given projects, by project. A project is missing until its texts are loaded. */
export function useTexts(projects: Project[]) {
  const { textsQuery } = useDataQueries();
  const { isSignedIn } = useSession();
  return useQueries({
    queries: projects.map((project) => ({ ...textsQuery(project), enabled: isSignedIn })),
    combine: (results) => ({
      texts: Object.fromEntries(results.map(({ data }, index) => [projects[index].id, data])) as Partial<
        Record<string, SavedText[]>
      >,
      error: results.find(({ error }) => error)?.error,
    }),
  });
}
