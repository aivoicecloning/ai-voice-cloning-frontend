import { useTranslations } from "next-intl";
import { useState, type MouseEvent } from "react";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/spinner";
import { secondaryButton } from "@/components/styles";

type Props = {
  onCancel: () => void;
};

/**
 * Opens at the click on "Buy", over whatever the button is in. The payment system needs several seconds, and until then
 * the person can go back.
 */
export function PreparingPayment({ onCancel }: Props) {
  const t = useTranslations("pricing");
  const tDialog = useTranslations("dialog");

  /** The second half of a double click on "Buy" can land on the button to cancel. */
  const [openedAt] = useState(() => performance.now());
  const isAccidental = (event: MouseEvent) => event.detail > 1 || (event.detail > 0 && event.timeStamp - openedAt < 500);

  return (
    <Dialog isBare title={t("preparing")} onClose={onCancel} className="w-[min(26rem,calc(100vw-2rem))]">
      <div className="grid justify-items-center text-center">
        <span className="relative grid place-items-center text-accent">
          <Spinner className="size-16" strokeWidth={1.5} />
          <Icon name="card" className="absolute size-7" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-balance">{t("preparing")}</h2>
        <p className="mt-2 text-muted">{t("preparingHint")}</p>
        {/* The browser closes the window and gives the focus back to the button that was clicked. */}
        <form method="dialog" className="mt-6">
          <button
            type="submit"
            onClick={(event) => isAccidental(event) && event.preventDefault()}
            // Enter that is still held down lands here too.
            onKeyDown={(event) => event.repeat && event.preventDefault()}
            className={`${secondaryButton} min-w-40`}
          >
            {tDialog("cancel")}
          </button>
        </form>
      </div>
    </Dialog>
  );
}
