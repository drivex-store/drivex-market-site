// Variable Mapping: u -> starterPromptDismissedKey, d -> dismissStarterPrompt

// NOTE: module id: 927627
export const starterPromptDismissedKey = 'anm_starter_prompt_dismissed_v1';

// NOTE: module id: 927627
export function dismissStarterPrompt() {
  try {
    window.localStorage.setItem(starterPromptDismissedKey, String(Date.now()));
  } catch {}
}
