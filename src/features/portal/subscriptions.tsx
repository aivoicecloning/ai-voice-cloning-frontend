"use client";

import { useTranslations } from "next-intl";
import { card } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { Subscription } from "@/features/session/subscription";
import { Purchases } from "./purchases";

export function Subscriptions() {
  const t = useTranslations("portal");
  const { session } = useSession();

  return (
    <>
      <h1 className="text-3xl font-semibold">{t("subscriptionsTitle")}</h1>
      <div className={`${card} mt-6 p-6`}>
        {session?.subscription ? (
          <Subscription {...session.subscription} canCancel />
        ) : (
          <div className="mx-auto max-w-sm py-6 text-center">
            <p className="text-lg font-semibold">{t("none")}</p>
            <p className="mt-2 text-muted">{t("noneText")}</p>
          </div>
        )}
      </div>
      <Purchases />
    </>
  );
}
