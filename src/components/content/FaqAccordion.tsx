import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type FaqItem = {
  question: string;
  answer: ReactNode;
};

type FaqAccordionProps = {
  items: FaqItem[];
  className?: string;
};

export function FaqAccordion({ items, className }: FaqAccordionProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, index) => (
        <details
          key={`${item.question}-${index}`}
          className="group rounded-lg border border-gris-fonce/15 bg-white"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-left font-heading text-base font-semibold text-noir focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-5 w-5 shrink-0 text-gris-fonce transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180"
            >
              <path
                d="M5 7.5 10 12.5 15 7.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed text-gris-fonce">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
