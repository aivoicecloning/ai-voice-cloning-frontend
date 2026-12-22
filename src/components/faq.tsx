import { JsonLd } from "./json-ld";

type Question = { question: string; answer: string };

export function Faq({ items }: { items: Question[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      <JsonLd
        data={{
          "@type": "FAQPage",
          mainEntity: items.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
            <h3>{question}</h3>
            <span aria-hidden className="text-2xl font-light text-muted transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="max-w-3xl pb-6 leading-relaxed text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
