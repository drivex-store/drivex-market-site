// Variable Mapping: t -> milestoneTime, e -> now, a -> time
import { blackFridayConfig } from '@/lib/config/blackFriday.config'; // NOTE: module id: 144143

const milestoneTime = (key) => Date.parse(blackFridayConfig.milestones.find((item) => item.key === key).at);

// NOTE: module id: 144143
export function getBlackFridayPhase(now = Date.now()) {
  const time = now instanceof Date ? now.getTime() : now;
  if (time >= milestoneTime('end')) return 'ended';
  if (time >= milestoneTime('open')) return 'open';
  if (time >= milestoneTime('waitlistOffer')) return 'listOffer';
  return 'waitlist';
}
