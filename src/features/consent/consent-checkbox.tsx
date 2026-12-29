"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type Props = {
  name: string;
  /** What the browser says when the box is not ticked, in the language of the page. */
  error: string;
  children: ReactNode;
};

/** The person has to tick it: it is never ticked in advance. */
export function ConsentCheckbox({ name, error, children }: Props) {
  return (
    <label className="flex gap-3 text-start text-[15px]">
      <input
        name={name}
        type="checkbox"
        required
        onInvalid={({ currentTarget }) => currentTarget.setCustomValidity(error)}
        onChange={({ currentTarget }) => currentTarget.setCustomValidity("")}
        className="mt-1 size-4 shrink-0 accent-accent"
      />
      <span>{children}</span>
    </label>
  );
}

/** Opens the document in a new tab, so that the form stays filled in. */
const to = (href: string) =>
  function DocumentLink(text: ReactNode) {
    return (
      <Link href={href} target="_blank" prefetch={false} className="text-accent underline underline-offset-2">
        {text}
      </Link>
    );
  };

/** The documents that the texts of the checkboxes name. */
export const documentLinks = {
  terms: to("/terms"),
  use: to("/acceptable-use"),
  refund: to("/refund"),
  privacy: to("/privacy"),
};
