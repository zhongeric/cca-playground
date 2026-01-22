"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "react-feather";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "What are the advantages of continuous clearing auctions?",
    answer:
      "Continuous clearing auctions provide MEV protection, fair pricing through uniform clearing, reduced slippage, and improved capital efficiency compared to traditional AMM pools.",
  },
  {
    question: "How often do auctions clear?",
    answer:
      "Auctions clear at regular intervals, typically every few seconds to minutes, balancing between transaction frequency and batch efficiency.",
  },
  {
    question: "Can I cancel my order before clearing?",
    answer:
      "Yes, orders can be cancelled any time before the auction clears. Once clearing begins, matched orders are executed on-chain.",
  },
  {
    question: "How is the clearing price determined?",
    answer:
      "The clearing price is calculated algorithmically to maximize trading volume while ensuring all executed trades occur at a uniform price point.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-16">
      <div className="space-y-12">
        <div className="space-y-4">
          <h2 className="heading-2-mobile sm:heading-2 text-light-neutral-1 dark:text-dark-neutral-1">
            Frequently Asked Questions
          </h2>
          <p className="body-2 text-light-neutral-2 dark:text-dark-neutral-2 max-w-3xl">
            Common questions about continuous clearing auctions and their
            implementation.
          </p>
        </div>

        <div className="space-y-4 max-w-3xl">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-light-surface-3 dark:border-dark-surface-3 rounded-medium overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-padding-large py-padding-medium flex items-center justify-between bg-light-surface-2 dark:bg-dark-surface-2 hover:bg-light-surface-2-hovered dark:hover:bg-dark-surface-2-hovered transition-colors"
              >
                <span className="subheading-2 text-left text-light-neutral-1 dark:text-dark-neutral-1">
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-light-neutral-2 dark:text-dark-neutral-2 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-light-neutral-2 dark:text-dark-neutral-2 flex-shrink-0" />
                )}
              </button>
              <div
                className={cn(
                  "transition-all duration-300 overflow-hidden",
                  openIndex === index ? "max-h-96" : "max-h-0",
                )}
              >
                <div className="px-padding-large py-padding-medium bg-light-surface-1 dark:bg-dark-surface-1">
                  <p className="body-3 text-light-neutral-2 dark:text-dark-neutral-2">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
