'use client';

// Printable A4 QR poster (Section 6.5). Generates a large QR code linking to
// /report, with a bilingual heading and a print button. CSS @media print
// (in globals.css) hides the controls for clean output.

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useLanguage } from '@/components/LanguageProvider';

export default function PosterPage() {
  const { tr } = useLanguage();
  const [qr, setQr] = useState<string>('');
  const [reportUrl, setReportUrl] = useState<string>('/report');

  useEffect(() => {
    const url = `${window.location.origin}/report`;
    setReportUrl(url);
    QRCode.toDataURL(url, {
      width: 1024,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: { dark: '#1A2B4A', light: '#FFFFFF' },
    })
      .then(setQr)
      .catch(() => setQr(''));
  }, []);

  return (
    <div className="px-4 py-6">
      <div className="no-print mb-4 flex justify-end">
        <button onClick={() => window.print()} className="btn-primary">
          🖨️ {tr('posterPrint')}
        </button>
      </div>

      {/* A4-ish poster sheet */}
      <div className="poster-sheet mx-auto flex max-w-[210mm] flex-col items-center rounded-2xl bg-white p-10 text-center shadow ring-1 ring-lightblue">
        <div className="text-2xl font-bold text-accent">🚆 {tr('appName')}</div>

        <h1 className="mt-6 text-4xl font-extrabold leading-tight text-navy">
          {tr('posterHeadingBn')}
        </h1>
        <h2 className="mt-2 text-2xl font-bold text-accent">
          {tr('posterHeadingEn')}
        </h2>

        <p className="mt-4 max-w-md text-lg text-gray-700">
          {tr('posterInstruction')}
        </p>

        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qr}
            alt="QR code"
            className="mt-8 h-64 w-64 sm:h-80 sm:w-80"
          />
        ) : (
          <div className="mt-8 h-64 w-64 animate-pulse rounded-xl bg-lightblue" />
        )}

        <p className="mt-6 text-sm text-gray-500">{tr('posterUrlLabel')}</p>
        <p className="break-all text-base font-semibold text-navy">{reportUrl}</p>

        <div className="mt-8 rounded-xl bg-alert/10 px-6 py-3 text-alert">
          <span className="text-3xl font-extrabold">30s</span>
        </div>
      </div>
    </div>
  );
}
