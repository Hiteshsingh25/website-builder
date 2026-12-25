'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'customize-elements',
    question: 'Can I customize individual elements?',
    answer:
      'Yes: typography, spacing, layout, colors and responsive overrides. Select any heading, section, button, image, or video block directly on the canvas or layer tree to adjust it without writing code.',
  },
  {
    id: 'mobile-edits',
    question: 'Do mobile edits overwrite desktop?',
    answer:
      'No. Tablet and mobile overrides are stored separately and can be reset back to inherited desktop defaults at any time.',
  },
  {
    id: 'live-site',
    question: 'What happens to my live site while I edit?',
    answer:
      'Visitors see the published version until you publish again. Drafts autosave independently, and every release creates an immutable snapshot you can roll back to.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0]!.id);

  return (
    <section
      id="faq"
      className="landing-section"
      style={{
        backgroundColor: 'var(--paper)',
        color: 'var(--ink)',
      }}
    >
      <div className="landing-container">
        <div className="grid min-w-0 gap-12 lg:grid-cols-12">
          <div className="min-w-0 text-left lg:col-span-5">
            <h2 className="landing-h2 text-[var(--ink)]">
              Questions, answered clearly.
            </h2>
            <p className="mt-4 text-[var(--muted-light)]">
              How editing, responsive breakpoints, and live snapshots behave as
              you build.
            </p>
          </div>

          <div
            className="min-w-0 border-t lg:col-span-7"
            style={{ borderColor: 'var(--line-light)' }}
          >
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const btnId = `faq-trigger-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="border-b"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenId((current) =>
                          current === item.id ? '' : item.id,
                        )
                      }
                      className="focus-light flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-semibold text-[var(--ink)] transition-colors duration-150 ease-atelier"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform duration-200 ease-atelier motion-reduce:transition-none ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-atelier motion-reduce:transition-none ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-8 text-[var(--muted-light)]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
