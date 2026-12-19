'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { WebsiteItem } from '@/features/dashboard/api';
import {
  useCreateWebsite,
  useDeleteWebsite,
  useDuplicateWebsite,
  useUpdateWebsite,
  useWebsites,
} from '@/features/dashboard/use-websites';
import { ApiError } from '@/lib/api-client';

const BUSINESS_CATEGORIES = [
  'Restaurant & Cafe',
  'Beauty & Salon',
  'Real Estate',
  'Healthcare & Clinic',
  'Agency & Consulting',
  'Fitness & Wellness',
  'Portfolio & Creator',
  'Local Services',
  'General Business',
] as const;

export default function DashboardPage() {
  const { data, isLoading, isError } = useWebsites();
  const createWebsite = useCreateWebsite();
  const updateWebsite = useUpdateWebsite();
  const deleteWebsite = useDeleteWebsite();
  const duplicateWebsite = useDuplicateWebsite();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState<WebsiteItem | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  // Settings form state
  const [settingsName, setSettingsName] = useState('');
  const [settingsSlug, setSettingsSlug] = useState('');
  const [settingsCategory, setSettingsCategory] = useState('');
  const [settingsDescription, setSettingsDescription] = useState('');

  const websites = data?.items ?? [];

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setActionError(null);
    try {
      await createWebsite.mutateAsync({
        name,
        category,
        description: description || undefined,
        location: location || undefined,
      });
      setName('');
      setDescription('');
      setLocation('');
      setShowCreateModal(false);
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.message : 'Could not create website.',
      );
    }
  };

  const openSettings = (site: WebsiteItem) => {
    setActionError(null);
    setEditingWebsite(site);
    setSettingsName(site.name);
    setSettingsSlug(site.slug);
    setSettingsCategory(site.category);
    setSettingsDescription(site.description ?? '');
  };

  const handleSaveSettings = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingWebsite) return;
    setActionError(null);
    try {
      await updateWebsite.mutateAsync({
        websiteId: editingWebsite.id,
        data: {
          name: settingsName,
          slug: settingsSlug,
          category: settingsCategory,
          description: settingsDescription,
        },
      });
      setEditingWebsite(null);
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.message : 'Could not save settings.',
      );
    }
  };

  const handleDuplicate = async (websiteId: string) => {
    setActionError(null);
    try {
      await duplicateWebsite.mutateAsync(websiteId);
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : 'Could not duplicate website.',
      );
    }
  };

  const handleDelete = async (site: WebsiteItem) => {
    if (!window.confirm(`Delete "${site.name}"? This action cannot be undone.`)) {
      return;
    }
    setActionError(null);
    try {
      await deleteWebsite.mutateAsync(site.id);
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.message : 'Could not delete website.',
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            Your Websites
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Create, customize, preview, and publish websites from one workspace.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/templates"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
          >
            <Sparkles className="h-4 w-4" />
            Browse Templates
          </Link>
          <Link
            href="/websites/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Create Website
          </Link>
        </div>
      </div>

      {actionError && !showCreateModal && !editingWebsite ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-red-700">
            Failed to load your websites. Please refresh the page.
          </p>
        </div>
      ) : websites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700">
            <Globe className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-950">
            Create your first website
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
            Start with your business name and category, customize any section in
            the visual editor, and publish directly to your platform URL.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Create your first website
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {websites.map((site) => (
            <article
              key={site.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300"
            >
              <div
                className="relative flex h-40 flex-col justify-between border-b border-zinc-100 p-5"
                style={{
                  backgroundColor:
                    site.theme?.colors?.secondary ?? '#f4f4f5',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-zinc-700 shadow-sm">
                    {site.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      site.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {site.status}
                  </span>
                </div>

                <div>
                  <div className="h-2.5 w-24 rounded bg-zinc-900/20" />
                  <div className="mt-2 h-2 w-40 rounded bg-zinc-900/10" />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-base font-semibold text-zinc-950">
                    {site.name}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-zinc-500">
                    <span>/site/{site.slug}</span>
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">
                    Updated {new Date(site.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4">
                  <a
                    href={`/editor/${site.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </a>
                  <a
                    href={`/preview/${site.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </a>
                  {site.status === 'published' ? (
                    <a
                      href={`/site/${site.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live
                    </a>
                  ) : null}

                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      title="Duplicate website"
                      aria-label={`Duplicate ${site.name}`}
                      onClick={() => void handleDuplicate(site.id)}
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Website settings"
                      aria-label={`Settings for ${site.name}`}
                      onClick={() => openSettings(site)}
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete website"
                      aria-label={`Delete ${site.name}`}
                      onClick={() => void handleDelete(site)}
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showCreateModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-lg font-semibold text-zinc-950">
                Create a new website
              </h2>
              <button
                type="button"
                aria-label="Close create website dialog"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleCreate(e)}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="site-name"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Business or website name
                </label>
                <input
                  id="site-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Harbor Bistro"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="site-category"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Business category
                </label>
                <select
                  id="site-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="site-description"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Short description{' '}
                  <span className="font-normal text-zinc-400">(optional)</span>
                </label>
                <textarea
                  id="site-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell visitors what makes your business unique."
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="site-location"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Location{' '}
                  <span className="font-normal text-zinc-400">(optional)</span>
                </label>
                <input
                  id="site-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Austin, TX"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              {actionError ? (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {actionError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createWebsite.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {createWebsite.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Create Website
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editingWebsite ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-lg font-semibold text-zinc-950">
                Website Settings
              </h2>
              <button
                type="button"
                aria-label="Close settings dialog"
                onClick={() => setEditingWebsite(null)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSaveSettings(e)}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Website name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-slug"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Platform slug
                </label>
                <div className="mt-1.5 flex items-center rounded-lg border border-zinc-300 focus-within:border-zinc-900">
                  <span className="border-r border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500">
                    /site/
                  </span>
                  <input
                    id="edit-slug"
                    type="text"
                    required
                    value={settingsSlug}
                    onChange={(e) => setSettingsSlug(e.target.value)}
                    className="w-full rounded-r-lg px-3 py-2 font-mono text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Category
                </label>
                <select
                  id="edit-category"
                  value={settingsCategory}
                  onChange={(e) => setSettingsCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="block text-sm font-medium text-zinc-700"
                >
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={2}
                  value={settingsDescription}
                  onChange={(e) => setSettingsDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
              </div>

              {actionError ? (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {actionError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWebsite(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateWebsite.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {updateWebsite.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
