import { SITEMAP_STYLES } from "@/lib/sitemap-styles";

export const GET = () => new Response(SITEMAP_STYLES, { headers: { "Content-Type": "text/css; charset=utf-8" } });
