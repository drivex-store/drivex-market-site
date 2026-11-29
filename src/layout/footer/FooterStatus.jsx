// Variable Mapping: e -> latest, r -> relativeTime, n -> title, o -> slug
import NavLink from '@/components/navigations/NavLink'; // NOTE: module id: 520237
import { BrandPulse } from '@/components/ui/BrandPulse'; // NOTE: module id: 400545
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { formatFooterRelativeTime } from '@/lib/marketing/formatFooterRelativeTime'; // NOTE: module id: 297428

// NOTE: module id: 297428
export function FooterStatus({ latest }) {
  const relativeTime = formatFooterRelativeTime(latest?.published_at);
  const title = latest?.title;
  const slug = latest?.slug;

  return (
    <div className="text-mono-sm flex flex-wrap items-center gap-x-12 gap-y-4 text-foreground-muted">
      <BrandPulse className="size-12" />
      {title && slug ? (
        <>
          <span>{translate('common.footer.status.justShipped')}</span>
          <NavLink href={`/animations/${slug}`} variant="nav" className="text-mono-sm -mx-12 -my-6 text-foreground">
            {title}
          </NavLink>
          {relativeTime ? (
            <>
              <span className="opacity-40">·</span>
              <span>{relativeTime}</span>
            </>
          ) : null}
        </>
      ) : <span>{translate('common.footer.status.default')}</span>}
    </div>
  );
}
