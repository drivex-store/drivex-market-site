// Variable Mapping: f -> formatEuro, e -> amount

// NOTE: module id: 664466
export function formatEuro(amount) {
  return Number.isInteger(amount) ? `€${amount.toLocaleString('en-US')}` : `€${amount.toFixed(2)}`;
}
