// Variable Mapping: e -> profile, a -> defaultInvite

// NOTE: module id: 768947
export function getDiscordInvite(profile) {
  const defaultInvite = 'https://discord.gg/sAPGDmzacw';
  if (!profile) return defaultInvite;
  if (profile.is_legacy_user) return 'https://discord.gg/FbBvVkuY8j';
  if (profile.plan_name?.toLowerCase().includes('team')) return 'https://discord.gg/ynkZTZyyeJ';
  return defaultInvite;
}
