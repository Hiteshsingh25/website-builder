'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { TEMPLATE_CATEGORIES } from '@website-builder/template-data';
import { useCreateWebsite } from '@/features/dashboard/use-websites';
import {
  useTemplates,
  useUseTemplate,
} from '@/features/templates/use-templates';
import { ApiError } from '@/lib/api-client';

export default function NewWebsiteWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(TEMPLATE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: templateData, isLoading: templatesLoading } = useTemplates(
    showAllCategories ? 'All' : category,
  );
  const useTemplateMutation = useUseTemplate();
  const createBlankWebsite = useCreateWebsite();

  const templates = templateData?.items ?? [];

  const handleFinish = async () => {
    setErrorMessage(null);
    try {
      if (selectedTemplateId) {
        const result = await useTemplateMutation.mutateAsync({
          templateId: selectedTemplateId,
          data: {
            name: name.trim(),
            category,
            description: description.trim() || undefined,
            location: location.trim() || undefined,
          },
        });
        const home =
          result.pages.find((p) => p.isHomePage) ?? result.pages[0];
        if (home) {
          router.push(`/editor/${result.website.id}/${home.id}`);
          return;
        }
        router.push('/dashboard');
        return;
      }

      const site = await createBlankWebsite.mutateAsync({
        name: name.trim(),
        category,
        description: description.trim() || undefined,
        location: location.trim() || undefined,
      });
      router.push(`/editor/${site.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Could not create your website.',
      );
    }
  };

  const isSubmitting =
    useTemplateMutation.isPending || createBlankWebsite.isPending;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="focus-light inline-flex items-center gap-1.5 rounded-[4px] text-xs font-semibold"
            style={{ color: 'var(--muted-light)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dashboard
          </Link>
          <h1
            className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
            style={{ color: 'var(--ink)' }}
          >
            Create a new website
          </h1>
        </div>
        <span
          className="rounded-[4px] border bg-white px-3 py-1 text-xs font-semibold"
          style={{
            borderColor: 'var(--line-light)',
            color: 'var(--ink)',
          }}
        >
          Step {step} of 4
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((num) => (
          <div
            key={num}
            className="h-1.5 rounded-[2px] transition-colors"
            style={{
              backgroundColor:
                num <= step ? 'var(--forest)' : 'rgba(16, 38, 28, 0.16)',
            }}
          />
        ))}
      </div>

      <section
        className="rounded-[6px] border bg-white p-6 sm:p-8"
        style={{ borderColor: 'var(--line-light)' }}
      >
        {step === 1 ? (
          <div className="space-y-5">
            <div>
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                What is your business or website called?
              </h2>
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--muted-light)' }}
              >
                You can rename your website and customize its URL anytime.
              </p>
            </div>
            <div>
              <label
                htmlFor="wizard-name"
                className="block text-sm font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Website / Business Name
              </label>
              <input
                id="wizard-name"
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Harbor Street Bistro"
                className="focus-light mt-2 w-full rounded-[4px] border bg-white px-4 py-3 text-base outline-none focus:border-[var(--forest)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={name.trim().length < 2}
                onClick={() => setStep(2)}
                className="focus-light ease-atelier inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)] disabled:opacity-40"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <div>
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Choose your business category
              </h2>
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--muted-light)' }}
              >
                We will recommend tailored templates with relevant sections and
                copy.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {TEMPLATE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`focus-light flex items-center justify-between rounded-[4px] border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                      active
                        ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--paper)]'
                        : 'border-[var(--line-light)] bg-white text-[var(--ink)] hover:border-[var(--forest)]'
                    }`}
                  >
                    <span>{cat}</span>
                    {active ? (
                      <Check
                        className="h-4 w-4 shrink-0"
                        style={{ color: 'var(--lime)' }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <div>
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Optional business details
              </h2>
              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--muted-light)' }}
              >
                Add a short summary and location now, or skip and fill them in
                inside the editor.
              </p>
            </div>

            <div>
              <label
                htmlFor="wizard-desc"
                className="block text-sm font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Short description (optional)
              </label>
              <textarea
                id="wizard-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What do you offer and who do you serve?"
                className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--forest)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="wizard-location"
                className="block text-sm font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Location (optional)
              </label>
              <input
                id="wizard-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Seattle, WA"
                className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[var(--forest)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              >
                Back
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="focus-light rounded-[4px] px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)]"
                >
                  Choose Template
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  className="text-lg font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Select a template for {name}
                </h2>
                <p
                  className="mt-1 text-sm"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Showing {showAllCategories ? 'all' : category} templates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="focus-light self-start rounded-[4px] text-xs font-semibold underline underline-offset-4 sm:self-auto"
                style={{ color: 'var(--ink)' }}
              >
                {showAllCategories
                  ? `Show only ${category}`
                  : 'Browse all categories'}
              </button>
            </div>

            {templatesLoading ? (
              <div
                className="py-12 text-center text-sm"
                style={{ color: 'var(--muted-light)' }}
              >
                Loading templates...
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {templates.map((tpl) => {
                  const selected = selectedTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`focus-light overflow-hidden rounded-[6px] border text-left transition-colors ${
                        selected
                          ? 'border-[var(--forest)] ring-2 ring-[var(--lime)]'
                          : 'border-[var(--line-light)] hover:border-[var(--forest)]'
                      }`}
                    >
                      <div
                        className="relative h-36 border-b"
                        style={{
                          backgroundColor: 'var(--forest)',
                          borderColor: 'var(--line-light)',
                        }}
                      >
                        {tpl.previewImages[0] ? (
                          <Image
                            src={tpl.previewImages[0]}
                            alt={tpl.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover"
                          />
                        ) : null}
                        {selected ? (
                          <span
                            className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-[4px] border"
                            style={{
                              backgroundColor: 'var(--lime)',
                              borderColor: 'var(--forest)',
                              color: 'var(--ink)',
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : null}
                      </div>
                      <div className="p-4">
                        <p
                          className="text-xs font-semibold uppercase tracking-[0.04em]"
                          style={{ color: 'var(--muted-light)' }}
                        >
                          {tpl.category}
                        </p>
                        <h3
                          className="mt-0.5 text-sm font-semibold"
                          style={{ color: 'var(--ink)' }}
                        >
                          {tpl.name}
                        </h3>
                        <p
                          className="mt-1 line-clamp-2 text-xs"
                          style={{ color: 'var(--muted-light)' }}
                        >
                          {tpl.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {errorMessage ? (
              <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-sm text-[#8B1E20]">
                {errorMessage}
              </p>
            ) : null}

            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <button
                type="button"
                onClick={() => setStep(3)}
                className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                style={{
                  borderColor: 'var(--line-light)',
                  color: 'var(--ink)',
                }}
              >
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setSelectedTemplateId(null);
                    void handleFinish();
                  }}
                  className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                >
                  Start Blank
                </button>
                <button
                  type="button"
                  disabled={!selectedTemplateId || isSubmitting}
                  onClick={() => void handleFinish()}
                  className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)] disabled:opacity-40"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Create &amp; Open Editor
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
