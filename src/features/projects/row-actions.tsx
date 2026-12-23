import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { iconButton } from "@/components/styles";

type Props = { name: string; deleteLabel: string; onRename: () => void; onDelete: () => void };

/**
 * Renaming and deleting, at the end of a row with the class `group/row`. They appear when the mouse is over the row or
 * the keyboard has come to it. Where there is no mouse, they are always there.
 * Until then they only have no width: elements that are not displayed cannot get the focus.
 */
export function RowActions({ name, deleteLabel, onRename, onDelete }: Props) {
  const t = useTranslations("projects");
  const actions = [
    { icon: "edit", label: t("rename"), onClick: onRename },
    { icon: "trash", label: deleteLabel, onClick: onDelete },
  ] as const;

  return (
    <div className="flex w-0 shrink-0 overflow-hidden group-hover/row:w-auto group-has-focus-visible/row:w-auto [@media(hover:none)]:w-auto">
      {actions.map(({ icon, label, onClick }) => (
        <button
          key={icon}
          type="button"
          onClick={onClick}
          aria-label={`${label}: ${name}`}
          title={label}
          className={`${iconButton} size-8!`}
        >
          <Icon name={icon} className="size-4" />
        </button>
      ))}
    </div>
  );
}
