// Variable Mapping: s -> sensitiveParams, e -> searchParams, t -> params
const sensitiveParams = ['token_hash', 'token', 'code', 'access_token', 'refresh_token'];

// NOTE: module id: 837558
export function getPageViewSearchParams(searchParams) {
  if (!searchParams || !searchParams.toString()) return '';
  const params = new URLSearchParams(searchParams.toString());
  for (const key of sensitiveParams) params.delete(key);
  return params.toString();
}
