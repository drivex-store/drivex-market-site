import { AffiliateEarnings } from '@/components/affiliate/AffiliateEarnings'; // NOTE: module id: 664466
import GroundBackground from '@/components/affiliate/GroundBackground'; // NOTE: module id: 578275

// NOTE: module id: 634401
export function AffiliateDialogMedia() {
  return (
    <div className="relative flex h-full min-h-[300px] items-center justify-center px-24 pt-72 pb-32 md:p-32 md:pt-72">
      <GroundBackground tone="dusk" />
      <AffiliateEarnings className="relative" />
    </div>
  );
}
