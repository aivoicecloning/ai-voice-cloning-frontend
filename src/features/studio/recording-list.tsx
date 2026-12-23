import { useTranslations } from "next-intl";
import { secondaryButton } from "@/components/styles";
import type { Recording } from "@/lib/api";
import { RecordingItem } from "./recording-item";

type Props = {
  recordings: Recording[];
  emptyText: string;
  /** Missing when everything is shown. */
  onShowMore: (() => void) | undefined;
  onDelete: (id: string) => void;
};

export function RecordingList({ recordings, emptyText, onShowMore, onDelete }: Props) {
  const t = useTranslations("studio");
  if (recordings.length === 0) return <p className="mt-2 text-muted">{emptyText}</p>;

  return (
    <>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {recordings.map((recording) => (
          <RecordingItem key={recording.id} recording={recording} onDelete={onDelete} />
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
