'use client';

// Variable Mapping: e -> open, l -> onOpenChange, r -> onAction
import { affiliateSignupUrl } from '@/lib/config/affiliate.config'; // NOTE: module id: 664294
import { AffiliateDialogMedia } from '@/components/affiliate/AffiliateDialogMedia'; // NOTE: module id: 634401
import { PromoDialog } from '@/components/affiliate/PromoDialog'; // NOTE: module id: 634401

// NOTE: module id: 634401
export default function AffiliateDialog({ open, onOpenChange, onAction }) {
  return (
    <PromoDialog
      open={open}
      onOpenChange={onOpenChange}
      onAction={onAction}
      media={<AffiliateDialogMedia />}
      title="Recommend Annnimate. Keep 25% of every payment."
      facts={[
        { label: 'Cookie', value: '30 days' },
        { label: 'Payouts', value: 'Monthly' },
      ]}
      primary={{ label: 'Get your link', href: affiliateSignupUrl, external: true }}
      secondary={{ label: 'How it works', href: '/affiliate' }}
    >
      Our affiliate program is open. When someone buys the Library or a Kit through your link, a quarter of everything they pay goes to you, for as long as they stay, renewals included.
    </PromoDialog>
  );
}
