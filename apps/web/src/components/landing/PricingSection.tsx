import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import {
  PRICING_COMPARISON_ROWS,
  PRICING_PLANS,
} from '@/config/pricing';

function CellValue({
  value,
  badge,
}: {
  value: string | boolean;
  badge?: string;
}) {
  if (typeof value === 'string') {
    return (
      <span className="text-sm font-semibold text-[var(--ink)]">{value}</span>
    );
  }
  if (!value) {
    return (
      <span className="inline-flex items-center text-[var(--muted-light)]" aria-label="Not included">
        <Minus className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Check className="h-4 w-4 text-[var(--ink)]" aria-label="Included" />
      {badge ? (
        <span
          className="rounded-[4px] border px-2 py-0.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--lime)',
            color: 'var(--ink)',
            borderColor: 'var(--line-light)',
          }}
        >
          {badge}
        </span>
      ) : null}
    </span>
  );
}

export function PricingSection() {
  const { starter, pro } = PRICING_PLANS;

  return (
    <section
      id="pricing"
      className="landing-section border-b"
      style={{
        backgroundColor: 'var(--paper)',
        color: 'var(--ink)',
        borderColor: 'var(--line-light)',
      }}
    >
      <div className="landing-container">
        <div className="max-w-3xl text-left">
          <h2 className="landing-h2 text-[var(--ink)]">
            Clear pricing, with everything you need to launch today.
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-light)]">
            Start building and publishing for free on a platform address, and
            scale into custom domains when you are ready.
          </p>
        </div>

        {/* Clean two-column comparison table */}
        <div
          className="mt-12 w-full min-w-0 max-w-full overflow-x-auto rounded-[6px] border bg-white"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <table className="w-full min-w-[580px] border-collapse text-left">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <th
                  scope="col"
                  className="w-[46%] px-6 py-6 align-top text-sm font-semibold uppercase tracking-wider text-[var(--muted-light)]"
                >
                  Compare plans
                </th>
                <th
                  scope="col"
                  className="w-[27%] border-l px-6 py-6 align-top"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <div className="text-lg font-semibold text-[var(--ink)]">
                    {starter.name}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold text-[var(--ink)]">
                      {starter.price}
                    </span>
                    <span className="text-sm font-normal text-[var(--muted-light)]">
                      / {starter.period}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-normal text-[var(--muted-light)]">
                    {starter.summary}
                  </p>
                  <div className="mt-5">
                    <Link
                      href={starter.ctaHref}
                      className="focus-light inline-block rounded-[4px] bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors duration-150 ease-atelier hover:bg-[var(--lime-hover)]"
                    >
                      {starter.ctaLabel}
                    </Link>
                  </div>
                </th>
                <th
                  scope="col"
                  className="w-[27%] border-l px-6 py-6 align-top"
                  style={{
                    backgroundColor: '#F5F9F0',
                    borderColor: 'var(--line-light)',
                  }}
                >
                  <div className="text-lg font-semibold text-[var(--ink)]">
                    {pro.name}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold text-[var(--ink)]">
                      {pro.price}
                    </span>
                    <span className="text-sm font-normal text-[var(--muted-light)]">
                      / {pro.period}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-normal text-[var(--muted-light)]">
                    {pro.summary}
                  </p>
                  <div className="mt-5">
                    <Link
                      href={pro.ctaHref}
                      className="focus-light inline-block rounded-[4px] bg-[var(--forest)] px-4 py-2 text-sm font-semibold text-[var(--paper)] transition-colors duration-150 ease-atelier hover:bg-[var(--forest-2)]"
                    >
                      {pro.ctaLabel}
                    </Link>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {PRICING_COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="border-t"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <th
                    scope="row"
                    className="px-6 py-4 text-[15px] font-normal text-[var(--ink)]"
                  >
                    {row.feature}
                  </th>
                  <td
                    className="border-l px-6 py-4"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <CellValue value={row.starter} />
                  </td>
                  <td
                    className="border-l px-6 py-4"
                    style={{
                      backgroundColor: '#F5F9F0',
                      borderColor: 'var(--line-light)',
                    }}
                  >
                    <CellValue value={row.pro} badge={row.proBadge} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
