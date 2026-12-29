import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Dropdown } from "./dropdown";
import { Icon } from "./icons";

const item =
  "flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-[15px] transition-colors hover:bg-accent-soft focus-within:outline-2 focus-within:outline-accent";

/** Three dots with the actions of a card. */
export function CardMenu({ className = "", children }: { className?: string; children: ReactNode }) {
  const t = useTranslations("nav");
  return (
    <Dropdown
      label={t("menu")}
      className={className}
      triggerClassName="flex h-10 w-4 items-center justify-center text-muted transition-colors hover:text-ink sm:w-5"
      panelClassName="end-1.5 top-10 z-10 mt-0! w-max max-w-[70vw] p-1.5"
      trigger={<Icon name="more" className="size-6 stroke-[3.5]" />}
    >
      {children}
    </Dropdown>
  );
}

type UploadProps = { label: string; accept: string; onChoose: (file: File) => void };

/** Opens the list of files at once. */
export function CardMenuUpload({ label, accept, onChoose }: UploadProps) {
  return (
    <label data-closes className={item}>
      <Icon name="upload" className="size-4" />
      {label}
      <input
        type="file"
        accept={accept}
        aria-label={label}
        onChange={({ target }) => {
          const file = target.files?.[0];
          // The same file can be chosen again after it has been changed.
          target.value = "";
          if (file) onChoose(file);
        }}
        className="sr-only"
      />
    </label>
  );
}
