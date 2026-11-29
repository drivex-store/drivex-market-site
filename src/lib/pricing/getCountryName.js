// Variable Mapping: e -> code

// NOTE: module id: 245647
export function getCountryName(code) {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || null;
  } catch {
    return null;
  }
}
