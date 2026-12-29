import { hasLocale } from "next-intl";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { LEGAL_ONLY_LANGUAGES, LEGAL_PATHS } from "./lib/legal";
import { USE_CASES } from "./lib/use-cases";

const handle = createMiddleware(routing);

/** What may stand behind each of these pages. */
const SUBPAGES: Record<string, readonly string[]> = {
  "/use-cases": USE_CASES,
  ...Object.fromEntries(Object.values(LEGAL_PATHS).map((path) => [path, Object.keys(LEGAL_ONLY_LANGUAGES)])),
};

/** The page itself finds out too late that it does not exist: its answer has already begun with "200 OK". */
export default function proxy(request: NextRequest) {
  const [, prefix, parent, name] = /^(?:\/([^/]+))?(\/[^/]+)\/([^/]+)\/?$/.exec(request.nextUrl.pathname) ?? [];
  const locale = prefix ?? routing.defaultLocale;
  const known = SUBPAGES[parent];
  if (!known || known.includes(name) || !hasLocale(routing.locales, locale)) return handle(request);
  return NextResponse.rewrite(new URL(`/${locale}/missing`, request.url));
}

export const config = {
  matcher: "/((?!api|_next|.*\\..*).*)",
};
