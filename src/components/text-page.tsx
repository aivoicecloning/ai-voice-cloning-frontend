import type { ReactNode } from "react";
import { container } from "./styles";

type Props = { title: string; sections: { title: string; text: string }[]; children?: ReactNode };

export function TextPage({ title, sections, children }: Props) {
  return (
    <article className={`${container} max-w-3xl py-14 sm:py-20`}>
      <h1 className="text-3xl font-semibold sm:text-5xl">{title}</h1>
      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="text-2xl font-semibold">{section.title}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted">{section.text}</p>
        </section>
      ))}
      {children}
    </article>
  );
}
