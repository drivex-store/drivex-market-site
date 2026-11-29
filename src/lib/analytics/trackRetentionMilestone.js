// Variable Mapping: e -> userId, t -> createdAt, r -> daysSinceSignup
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348

// NOTE: module id: 943348
export function trackRetentionMilestone(userId, createdAt) {
  const daysSinceSignup = Math.floor((new Date() - new Date(createdAt)) / 86400000);
  if (daysSinceSignup === 7) {
    logger.track('week_1_retention', { user_id: userId, days_since_signup: daysSinceSignup });
  } else if (daysSinceSignup === 14) {
    logger.track('week_2_retention', { user_id: userId, days_since_signup: daysSinceSignup });
  } else if (daysSinceSignup === 30) {
    logger.track('month_1_retention', { user_id: userId, days_since_signup: daysSinceSignup });
  }
}
