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

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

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
      <div
        className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between"
        style={{ borderColor: 'var(--line-light)' }}
      >
        <div>
          <h1
            className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
            style={{ color: 'var(--ink)' }}
          >
            Your Websites
          </h1>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--muted-light)' }}>
            Create, customize, preview, and publish websites from one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/templates"
            className="focus-light ease-atelier inline-flex items-center justify-center gap-2 rounded-[4px] border bg-white px-4 py-2.5 text-sm font-semibold transition-colors duration-200 hover:border-[var(--forest)]"
            style={{
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          >
            <Sparkles className="h-4 w-4" />
            Browse Templates
          </Link>
          <Link
            href="/websites/new"
            className="focus-light ease-atelier inline-flex items-center justify-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)]"
          >
            <Plus className="h-4 w-4" />
            Create Website
          </Link>
        </div>
      </div>

      {actionError && !showCreateModal && !editingWebsite ? (
        <div className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-4 py-3 text-sm text-[#8B1E20]">
          {actionError}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-[6px] border bg-white"
              style={{ borderColor: 'var(--line-light)' }}
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-[6px] border border-[#9E2A2B]/30 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#8B1E20]">
            Failed to load your websites. Please refresh the page.
          </p>
        </div>
      ) : websites.length === 0 ? (
        <div
          className="rounded-[6px] border border-dashed bg-white px-6 py-16 text-center"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-[6px]"
            style={{
              backgroundColor: 'var(--forest)',
              color: 'var(--lime)',
            }}
          >
            <Globe className="h-6 w-6" />
          </div>
          <h2
            className="mt-4 text-lg font-semibold"
            style={{ color: 'var(--ink)' }}
          >
            Create your first website
          </h2>
          <p
            className="mx-auto mt-2 max-w-md text-sm leading-relaxed"
            style={{ color: 'var(--muted-light)' }}
          >
            Start with your business name and category, customize any section in
            the visual editor, and publish directly to your platform URL.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="focus-light ease-atelier mt-6 inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--lime-hover)]"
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
              className="flex flex-col overflow-hidden rounded-[6px] border bg-white transition-colors hover:border-[var(--forest)]"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <div
                className="relative flex h-40 flex-col justify-between border-b p-5"
                style={{
                  borderColor: 'var(--line-light)',
                  backgroundColor:
                    site.theme?.colors?.secondary ?? '#d8e3cf',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-[4px] border bg-white px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      borderColor: 'var(--line-light)',
                      color: 'var(--ink)',
                    }}
                  >
                    {site.category}
                  </span>
                  <span
                    className="rounded-[4px] border px-2.5 py-0.5 text-xs font-semibold capitalize"
                    style={
                      site.status === 'published'
                        ? {
                            backgroundColor: 'var(--lime)',
                            borderColor: 'var(--forest)',
                            color: 'var(--ink)',
                          }
                        : {
                            backgroundColor: 'var(--paper)',
                            borderColor: 'var(--line-light)',
                            color: 'var(--muted-light)',
                          }
                    }
                  >
                    {site.status}
                  </span>
                </div>

                <div>
                  <div
                    className="h-2.5 w-24 rounded-[2px]"
                    style={{ backgroundColor: 'rgba(16, 38, 28, 0.28)' }}
                  />
                  <div
                    className="mt-2 h-2 w-40 rounded-[2px]"
                    style={{ backgroundColor: 'rgba(16, 38, 28, 0.14)' }}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2
                    className="text-base font-semibold"
                    style={{ color: 'var(--ink)' }}
                  >
                    {site.name}
                  </h2>
                  <p
                    className="mt-1 flex items-center gap-1.5 font-mono text-xs"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    <span>/site/{site.slug}</span>
                  </p>
                  <p
                    className="mt-2 text-xs"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    Updated {new Date(site.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div
                  className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <a
                    href={`/editor/${site.id}`}
                    className="focus-light inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--forest)] px-3 py-1.5 text-xs font-semibold text-[var(--paper)] transition-colors hover:bg-[var(--forest-2)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </a>
                  <a
                    href={`/preview/${site.id}`}
                    className="focus-light inline-flex items-center gap-1.5 rounded-[4px] border bg-white px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--paper)]"
                    style={{
                      borderColor: 'var(--line-light)',
                      color: 'var(--ink)',
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </a>
                  {site.status === 'published' ? (
                    <a
                      href={`/site/${site.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="focus-light inline-flex items-center gap-1.5 rounded-[4px] border bg-white px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--paper)]"
                      style={{
                        borderColor: 'var(--line-light)',
                        color: 'var(--ink)',
                      }}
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
                      className="focus-light rounded-[4px] p-1.5 text-[var(--muted-light)] transition-colors hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Website settings"
                      aria-label={`Settings for ${site.name}`}
                      onClick={() => openSettings(site)}
                      className="focus-light rounded-[4px] p-1.5 text-[var(--muted-light)] transition-colors hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete website"
                      aria-label={`Delete ${site.name}`}
                      onClick={() => void handleDelete(site)}
                      className="focus-light rounded-[4px] p-1.5 text-[var(--muted-light)] transition-colors hover:bg-[#FDF2F2] hover:text-[#8B1E20]"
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
        >
          <div
            className="w-full max-w-lg rounded-[6px] border bg-white p-6"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <div
              className="flex items-center justify-between border-b pb-4"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Create a new website
              </h2>
              <button
                type="button"
                aria-label="Close create website dialog"
                onClick={() => setShowCreateModal(false)}
                className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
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
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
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
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="site-category"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Business category
                </label>
                <select
                  id="site-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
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
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Short description{' '}
                  <span
                    className="font-normal"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    (optional)
                  </span>
                </label>
                <textarea
                  id="site-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell visitors what makes your business unique."
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="site-location"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Location{' '}
                  <span
                    className="font-normal"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    (optional)
                  </span>
                </label>
                <input
                  id="site-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Austin, TX"
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              {actionError ? (
                <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-sm text-[#8B1E20]">
                  {actionError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createWebsite.isPending}
                  className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)] disabled:opacity-60"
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(16, 38, 28, 0.65)' }}
        >
          <div
            className="w-full max-w-lg rounded-[6px] border bg-white p-6"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <div
              className="flex items-center justify-between border-b pb-4"
              style={{ borderColor: 'var(--line-light)' }}
            >
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--ink)' }}
              >
                Website Settings
              </h2>
              <button
                type="button"
                aria-label="Close settings dialog"
                onClick={() => setEditingWebsite(null)}
                className="focus-light rounded-[4px] p-1 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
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
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Website name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-slug"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Platform slug
                </label>
                <div
                  className="mt-1.5 flex items-center rounded-[4px] border focus-within:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <span
                    className="border-r px-3 py-2 text-xs font-medium"
                    style={{
                      borderColor: 'var(--line-light)',
                      backgroundColor: 'var(--paper)',
                      color: 'var(--muted-light)',
                    }}
                  >
                    /site/
                  </span>
                  <input
                    id="edit-slug"
                    type="text"
                    required
                    value={settingsSlug}
                    onChange={(e) => setSettingsSlug(e.target.value)}
                    className="w-full rounded-r-[4px] px-3 py-2 font-mono text-sm outline-none"
                    style={{ color: 'var(--ink)' }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Category
                </label>
                <select
                  id="edit-category"
                  value={settingsCategory}
                  onChange={(e) => setSettingsCategory(e.target.value)}
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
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
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--ink)' }}
                >
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={2}
                  value={settingsDescription}
                  onChange={(e) => setSettingsDescription(e.target.value)}
                  className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-3 py-2 text-sm outline-none focus:border-[var(--forest)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              {actionError ? (
                <p className="rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-sm text-[#8B1E20]">
                  {actionError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWebsite(null)}
                  className="focus-light rounded-[4px] border bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--paper)]"
                  style={{
                    borderColor: 'var(--line-light)',
                    color: 'var(--ink)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateWebsite.isPending}
                  className="focus-light inline-flex items-center gap-2 rounded-[4px] bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--lime-hover)] disabled:opacity-60"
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
