// Variable Mapping: t -> EXPERIMENTS, r -> STORAGE_KEY

const EXPERIMENTS = {
  hero: ['grid', 'slider'],
  headline: ['award', 'client'],
};

export const EXP_STORAGE_KEY = 'anm_exp';

// NOTE: module id: 499046
export const IS_EXP_ENABLED = false;

export function formatExperimentProps(experiment, isEnabled = false) {
  const result = {};

  if (!isEnabled || !experiment || typeof experiment !== 'object') {
    return result;
  }

  for (const [key, allowedValues] of Object.entries(EXPERIMENTS)) {
    if (allowedValues.includes(experiment[key])) {
      result[`exp_${key}`] = experiment[key];
    }
  }

  return result;
}

export function getStoredExperiment() {
  try {
    return JSON.parse(window.sessionStorage.getItem(EXP_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}
