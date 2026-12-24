import type { Metadata } from "next";
import { Portal } from "@/features/portal/portal";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/[locale]/account">) {
  return <Portal>{children}</Portal>;
}
