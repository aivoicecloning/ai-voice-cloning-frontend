import { hasLocale } from "next-intl";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { USE_CASES } from "./lib/use-cases";

const handle = createMiddleware(routing);

/** The page itself finds out too late that there is no such use case: its answer has already begun with "200 OK". */
export default function proxy(request: NextRequest) {
  const [, prefix, slug] = /^(?:\/([^/]+))?\/use-cases\/([^/]+)\/?$/.exec(request.nextUrl.pathname) ?? [];
  const locale = prefix ?? routing.defaultLocale;
  if (!slug || USE_CASES.some((known) => known === slug) || !hasLocale(routing.locales, locale)) return handle(request);
  return NextResponse.rewrite(new URL(`/${locale}/missing`, request.url));
}

export const config = {
  matcher: "/((?!api|_next|.*\\..*).*)",
};
