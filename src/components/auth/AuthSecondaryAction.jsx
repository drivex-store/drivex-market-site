// Variable Mapping: e -> as, t -> icon, n -> children, a -> props, l -> className

// NOTE: module id: 430550
export function AuthSecondaryAction({ as = 'button', icon, children, ...props }) {
  const className = 'text-mono-sm flex h-48 w-full items-center justify-center gap-10 border border-foreground/15 bg-surface text-foreground transition-colors duration-(--duration-quick) ease-(--ease-expo-out) hover:bg-foreground/5 disabled:opacity-50';

  return as === 'a' ? (
    <a className={className} {...props}>
      {icon}
      <span>{children}</span>
    </a>
  ) : (
    <button type="button" className={className} {...props}>
      {icon}
      <span>{children}</span>
    </button>
  );
}
