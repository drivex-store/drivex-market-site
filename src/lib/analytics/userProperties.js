// Variable Mapping: i -> undefinedToNull, o -> getAnalyticsUserProperties, r -> data

const undefinedToNull = (value) => value === undefined ? null : value;

// NOTE: module id: 201220
export function getAnalyticsUserProperties(profile, authUser = null) {
  const data = profile || {};
  return {
    created_at: undefinedToNull(data.created_at || authUser?.created_at),
    has_access: !!data.has_access,
    is_paying: !!data.has_access,
    plan_name: undefinedToNull(data.plan_name),
    subscription_status: undefinedToNull(data.subscription_status),
    is_lifetime: !!data.is_lifetime,
    is_legacy_user: !!data.is_legacy_user,
    is_partner: !!data.is_partner,
    is_super_admin: !!data.is_super_admin,
    founding_member_since: undefinedToNull(data.founding_member_since),
    current_team_id: undefinedToNull(data.current_team_id),
    onboarding_completed: !!data.onboarding_completed,
    preferred_platform: undefinedToNull(data.preferred_platform),
    ft_source: undefinedToNull(data.ft_source),
    ft_medium: undefinedToNull(data.ft_medium),
    ft_campaign: undefinedToNull(data.ft_campaign),
    ft_channel: undefinedToNull(data.ft_channel),
    ft_at: undefinedToNull(data.ft_at),
  };
}
