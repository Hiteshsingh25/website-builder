'use client';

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
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
            Create a new website
          </h1>
        </div>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
          Step {step} of 4
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((num) => (
          <div
            key={num}
            className={`h-1.5 rounded-full transition ${
              num <= step ? 'bg-zinc-900' : 'bg-zinc-200'
            }`}
          />
        ))}
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        {step === 1 ? (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">
                What is your business or website called?
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                You can rename your website and customize its URL anytime.
              </p>
            </div>
            <div>
              <label
                htmlFor="wizard-name"
                className="block text-sm font-medium text-zinc-700"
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
                className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-3 text-base outline-none focus:border-zinc-900"
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={name.trim().length < 2}
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-40"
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
              <h2 className="text-lg font-semibold text-zinc-950">
                Choose your business category
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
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
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      active
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    <span>{cat}</span>
                    {active ? <Check className="h-4 w-4" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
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
              <h2 className="text-lg font-semibold text-zinc-950">
                Optional business details
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Add a short summary and location now, or skip and fill them in
                inside the editor.
              </p>
            </div>

            <div>
              <label
                htmlFor="wizard-desc"
                className="block text-sm font-medium text-zinc-700"
              >
                Short description (optional)
              </label>
              <textarea
                id="wizard-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What do you offer and who do you serve?"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="wizard-location"
                className="block text-sm font-medium text-zinc-700"
              >
                Location (optional)
              </label>
              <input
                id="wizard-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Seattle, WA"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Back
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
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
                <h2 className="text-lg font-semibold text-zinc-950">
                  Select a template for {name}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Showing {showAllCategories ? 'all' : category} templates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="text-xs font-medium text-zinc-700 underline"
              >
                {showAllCategories
                  ? `Show only ${category}`
                  : 'Browse all categories'}
              </button>
            </div>

            {templatesLoading ? (
              <div className="py-12 text-center text-sm text-zinc-500">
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
                      className={`overflow-hidden rounded-xl border text-left transition ${
                        selected
                          ? 'border-zinc-900 ring-2 ring-zinc-900/20'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="relative h-36 bg-zinc-100">
                        {tpl.previewImages[0] ? (
                          <img
                            src={tpl.previewImages[0]}
                            alt={tpl.name}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                        {selected ? (
                          <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : null}
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-medium text-zinc-500">
                          {tpl.category}
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-zinc-950">
                          {tpl.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
                          {tpl.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {errorMessage ? (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMessage}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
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
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Start Blank
                </button>
                <button
                  type="button"
                  disabled={!selectedTemplateId || isSubmitting}
                  onClick={() => void handleFinish()}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-40"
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
