'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LayoutGrid, LogOut, Sparkles } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { useCurrentUser, useLogout } from '@/features/auth/use-auth';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading, isError } = useCurrentUser();
  const logoutMutation = useLogout();

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      router.replace('/login');
    }
  }, [isLoading, isError, user, router]);

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: 'var(--paper)', color: 'var(--muted-light)' }}
      >
        <div className="text-sm font-medium">Loading your workspace...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.push('/login');
  };

  const navItems = [
    {
      href: '/dashboard',
      label: 'Websites',
      icon: LayoutGrid,
      active: pathname === '/dashboard' || pathname?.startsWith('/websites'),
    },
    {
      href: '/templates',
      label: 'Templates',
      icon: Sparkles,
      active: pathname?.startsWith('/templates'),
    },
  ];

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
    >
      <header
        className="sticky top-0 z-20 border-b"
        style={{
          backgroundColor: 'var(--forest)',
          borderColor: 'var(--line-dark)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 md:px-10">
          <div className="flex items-center gap-8">
            <BrandMark href="/dashboard" variant="dark" />

            <nav aria-label="Workspace navigation" className="hidden items-center gap-2 sm:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`focus-dark ease-atelier inline-flex items-center gap-2 rounded-[4px] border px-3 py-1.5 text-sm font-semibold transition-colors duration-200 ${
                      item.active
                        ? 'border-[var(--line-dark)] bg-[var(--forest-2)] text-[var(--lime)]'
                        : 'border-transparent text-[var(--muted-dark)] hover:text-[var(--paper)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p
                className="text-sm font-semibold leading-tight"
                style={{ color: 'var(--paper)' }}
              >
                {user.name}
              </p>
              <p
                className="text-xs leading-tight"
                style={{ color: 'var(--muted-dark)' }}
              >
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={logoutMutation.isPending}
              className="focus-dark ease-atelier inline-flex items-center gap-2 rounded-[4px] border px-3 py-1.5 text-sm font-semibold transition-colors duration-200 hover:border-[var(--lime)] disabled:opacity-60"
              style={{
                borderColor: 'var(--line-dark)',
                backgroundColor: 'var(--forest-2)',
                color: 'var(--paper)',
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile workspace navigation"
          className="flex border-t px-5 py-2 sm:hidden"
          style={{ borderColor: 'var(--line-dark)' }}
        >
          <div className="flex w-full gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`focus-dark inline-flex flex-1 items-center justify-center gap-2 rounded-[4px] border px-3 py-1.5 text-xs font-semibold ${
                    item.active
                      ? 'border-[var(--line-dark)] bg-[var(--forest-2)] text-[var(--lime)]'
                      : 'border-transparent text-[var(--muted-dark)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 py-8 md:px-10 md:py-10">
        {children}
      </main>
    </div>
  );
}
