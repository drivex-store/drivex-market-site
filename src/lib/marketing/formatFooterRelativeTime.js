// Variable Mapping: e -> publishedAt, t -> timestamp, r -> days, e (weeks) -> weeks, i -> months
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682

// NOTE: module id: 297428
export function formatFooterRelativeTime(publishedAt) {
  if (!publishedAt) return null;
  const timestamp = new Date(publishedAt).getTime();
  if (Number.isNaN(timestamp)) return null;

  const days = Math.floor((Date.now() - timestamp) / 86400000);
  if (days <= 0) return translate('common.footer.relativeTime.today');
  if (days === 1) return translate('common.footer.relativeTime.yesterday');
  if (days < 7) return translate('common.footer.relativeTime.daysAgo', { n: days });
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return weeks === 1
      ? translate('common.footer.relativeTime.weekAgo')
      : translate('common.footer.relativeTime.weeksAgo', { n: weeks });
  }
  const months = Math.floor(days / 30);
  return months === 1
    ? translate('common.footer.relativeTime.monthAgo')
    : translate('common.footer.relativeTime.monthsAgo', { n: months });
}
