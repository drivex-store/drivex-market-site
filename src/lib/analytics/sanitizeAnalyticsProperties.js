// Variable Mapping: SENSITIVE_RE -> sensitiveQueryValues, sanitize -> sanitizeAnalyticsProperties
const sensitiveQueryValues = /([?&])(token_hash|token|code|access_token|refresh_token)=[^&#]*/g;

// NOTE: module id: 837558
export function sanitizeAnalyticsProperties(properties) {
  for (const key in properties) {
    if (typeof properties[key] === 'string' && properties[key].includes('=')) {
      properties[key] = properties[key].replace(sensitiveQueryValues, '$1$2=REDACTED');
    }
  }
  return properties;
}
