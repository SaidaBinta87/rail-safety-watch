'use client';

// Big tappable severity selector (Section 6.1) — four buttons, not a dropdown.
// Each is ≥56px tall, distinguishable by label (not colour alone), keyboard
// focusable, and announces its selected state.

import { SEVERITIES, Severity } from '@/lib/types';
import { StringKey } from '@/lib/i18n';
import { useLanguage } from '@/components/LanguageProvider';

const META: Record<
  Severity,
  { labelKey: StringKey; descKey: StringKey; ring: string; bg: string; icon: string }
> = {
  near_miss: {
    labelKey: 'sev_near_miss',
    descKey: 'sev_near_miss_desc',
    ring: 'ring-safe',
    bg: 'bg-safe',
    icon: '✓',
  },
  minor_injury: {
    labelKey: 'sev_minor_injury',
    descKey: 'sev_minor_injury_desc',
    ring: 'ring-warning',
    bg: 'bg-warning',
    icon: '!',
  },
  serious_injury: {
    labelKey: 'sev_serious_injury',
    descKey: 'sev_serious_injury_desc',
    ring: 'ring-alert',
    bg: 'bg-alert',
    icon: '⚠',
  },
  death: {
    labelKey: 'sev_death',
    descKey: 'sev_death_desc',
    ring: 'ring-[#7B1E12]',
    bg: 'bg-[#7B1E12]',
    icon: '✕',
  },
};

export default function SeverityButtons({
  value,
  onChange,
}: {
  value: Severity | null;
  onChange: (s: Severity) => void;
}) {
  const { tr } = useLanguage();

  return (
    <div
      role="radiogroup"
      aria-label={tr('fieldSeverity')}
      className="grid grid-cols-2 gap-3"
    >
      {SEVERITIES.map((s) => {
        const m = META[s];
        const selected = value === s;
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(s)}
            className={`flex min-h-[72px] flex-col items-start justify-center rounded-xl border-2 px-4 py-3 text-left transition-all ${
              selected
                ? `${m.bg} border-transparent text-white shadow-md`
                : `bg-white ${m.ring} ring-1 border-gray-200 text-navy hover:ring-2`
            }`}
          >
            <span className="flex items-center gap-2 text-lg font-bold leading-tight">
              <span aria-hidden>{m.icon}</span>
              {tr(m.labelKey)}
            </span>
            <span
              className={`text-xs ${selected ? 'text-white/85' : 'text-gray-500'}`}
            >
              {tr(m.descKey)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
