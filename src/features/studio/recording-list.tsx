import { useTranslations } from "next-intl";
import { secondaryButton } from "@/components/styles";
import type { Recording } from "@/lib/models";
import { RecordingItem } from "./recording-item";

type Props = {
  /** Missing until they are loaded. */
  recordings: Recording[] | undefined;
  emptyText: string;
  /** Missing when everything is shown. */
  onShowMore: (() => void) | undefined;
  onRename: (id: string, name: string) => Promise<unknown>;
  onDelete: (id: string) => void;
};

export function RecordingList({ recordings, emptyText, onShowMore, onRename, onDelete }: Props) {
  const t = useTranslations("studio");
  if (!recordings) return null;
  if (recordings.length === 0) return <p className="mt-2 text-muted">{emptyText}</p>;

  return (
    <>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {recordings.map((recording) => (
          <RecordingItem key={recording.id} recording={recording} onRename={onRename} onDelete={onDelete} />
        ))}
      </ul>
      {onShowMore && (
        <button type="button" onClick={onShowMore} className={`${secondaryButton} mt-4`}>
          {t("more")}
        </button>
      )}
    </>
  );
}
