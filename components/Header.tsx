'use client';

// Shared top bar + navigation with the language toggle. Mobile-first: nav wraps
// and stays tappable on a 360px screen.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageToggle from '@/components/LanguageToggle';
import { LogoMark } from '@/components/Logo';
import { StringKey } from '@/lib/i18n';

const NAV: { href: string; key: StringKey }[] = [
  { href: '/', key: 'navMap' },
  { href: '/report', key: 'navReport' },
  { href: '/stats', key: 'navStats' },
  { href: '/poster', key: 'navPoster' },
  { href: '/admin', key: 'navAdmin' },
];

export default function Header() {
  const { tr } = useLanguage();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-[1000] bg-navy text-white shadow-md">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <LogoMark size={30} className="shrink-0" />
          <span className="text-lg font-semibold leading-tight tracking-tight">
            {tr('appName')}
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto sm:order-2 sm:mx-0 sm:w-auto sm:flex-1"
        >
          {NAV.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'bg-white/20' : 'hover:bg-white/10'
                }`}
              >
                {tr(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="order-2 ml-auto sm:order-3">
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
