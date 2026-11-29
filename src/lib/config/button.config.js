// Variable Mapping: s -> buttonSizes, u -> buttonThemes

// NOTE: module id: 687989
export const buttonSizes = {
  xs: {
    content: 'h-24 px-8 lg:h-28 lg:px-10',
    text: 'text-[13px] font-medium normal-case tracking-normal font-sans',
  },
  sm: {
    content: 'h-32 px-10 lg:h-40 lg:px-14',
    text: 'text-body-sm font-medium normal-case tracking-normal font-sans',
  },
  default: {
    content: 'h-40 px-14 lg:h-48 lg:px-18',
    text: 'text-body-sm lg:text-body font-medium normal-case tracking-normal font-sans',
  },
};

// NOTE: module id: 687989
export const buttonThemes = {
  light: 'bg-foreground text-background group-hover:bg-[color-mix(in_srgb,var(--foreground),#000_10%)] group-data-[active=true]:bg-[color-mix(in_srgb,var(--foreground),#000_10%)]',
  dark: 'bg-foreground text-background group-hover:bg-[color-mix(in_srgb,var(--foreground),#000_10%)] group-data-[active=true]:bg-[color-mix(in_srgb,var(--foreground),#000_10%)]',
  brand: 'bg-brand text-[#141314] group-hover:bg-[color-mix(in_srgb,var(--brand),#000_10%)] group-data-[active=true]:bg-[color-mix(in_srgb,var(--brand),#000_10%)]',
  surface: 'bg-surface text-foreground group-hover:bg-[color-mix(in_srgb,var(--surface),#000_10%)] group-data-[active=true]:bg-[color-mix(in_srgb,var(--surface),#000_10%)]',
};
