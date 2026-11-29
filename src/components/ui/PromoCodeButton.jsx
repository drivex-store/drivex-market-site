'use client';

// Variable Mapping: e -> code, n -> copied, l -> setCopied, r -> copyCode
import { useState } from 'react';
// UNRESOLVED: Icon names are inferred from the clipboard button's branches.
import { CheckIcon } from '@/shared/icons'; // NOTE: module id: 499839
import { CopyIcon } from '@/shared/icons'; // NOTE: module id: 999723
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682

// NOTE: module id: 724083
export function PromoCodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={copyCode}
      aria-label={translate('common.header.blackFridayStrip.copy')}
      className="text-mono-sm inline-flex items-center gap-8 bg-foreground/10 px-10 py-4 transition-colors duration-(--duration-quick) hover:bg-foreground/20"
    >
      {code}
      {copied ? <CheckIcon size={14} aria-hidden="true" /> : <CopyIcon size={14} aria-hidden="true" />}
      <span aria-live="polite" className="sr-only">
        {copied ? translate('common.header.blackFridayStrip.copied') : ''}
      </span>
    </button>
  );
}
