// Variable Mapping: e -> code, r -> size, n -> className, a -> region, l -> height
import { getCountryName } from '@/lib/pricing/getCountryName'; // NOTE: module id: 245647

// NOTE: module id: 245647
export function CountryFlag({ code, size = 20, className = '' }) {
  const region = typeof code === 'string' && /^[A-Za-z]{2}$/.test(code) ? code.toLowerCase() : null;
  if (!region) return null;
  const height = Math.round(0.75 * size);

  return (
    <img
      src={`https://flagcdn.com/w40/${region}.png`}
      srcSet={`https://flagcdn.com/w80/${region}.png 2x`}
      width={size}
      height={height}
      alt={getCountryName(region.toUpperCase()) || region.toUpperCase()}
      loading="lazy"
      decoding="async"
      style={{ width: size, height }}
      className={`inline-block shrink-0 border border-foreground/10 object-cover align-middle ${className}`}
    />
  );
}
