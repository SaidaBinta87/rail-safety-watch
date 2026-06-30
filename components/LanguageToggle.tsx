'use client';

// Toggles between Bangla (default) and English. The label shows the language
// you will switch TO. Choice is persisted by LanguageProvider.

import { useLanguage } from '@/components/LanguageProvider';

export default function LanguageToggle({
  className = '',
}: {
  className?: string;
}) {
  const { tr, toggle, lang } = useLanguage();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={tr('langLabel')}
      className={`rounded-lg border border-white/40 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 ${className}`}
    >
      {/* Show the OTHER language name */}
      {lang === 'bn' ? 'English' : 'বাংলা'}
    </button>
  );
}
