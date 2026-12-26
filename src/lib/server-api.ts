import "server-only";
import { catalogData } from "./decode";
import { cacheLife } from "next/cache";
import type { TokenPackage } from "./models";

/** The caller waits for a request first, because the backend is not available while the site is being built. */
export async function getPackages(): Promise<TokenPackage[]> {
  "use cache";
  cacheLife("minutes");
  const response = await fetch(`${process.env.API_URL ?? "http://localhost:5080"}/api/billing/packages`);
  if (!response.ok) throw new Error(`Packages did not load: ${response.status}`);
  return catalogData(await response.json());
}
