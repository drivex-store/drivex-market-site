'use client';

/*
 * Variable Mapping: e -> children, l -> className, c -> href, d -> size, f -> theme,
 * p -> icon, m -> active, g -> loading, h -> disabled, _ -> onClick, v -> props,
 * b -> sizeClasses, y -> themeClasses, x -> isDisabled, w -> handleLinkClick,
 * S -> content, k -> buttonClassName, C -> activeState
 */
import Link from 'next/link'; // UNRESOLVED: Module 522016 may have wrapped Next Link.
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { buttonSizes, buttonThemes } from '@/lib/config/button.config'; // NOTE: module id: 687989
import { useLinkClick } from '@/hooks/useLinkClick'; // NOTE: module id: 995289
import { InlineLoader } from '@/components/ui/InlineLoader'; // NOTE: module id: 461376
import { SlideButtonLabel } from '@/components/ui/SlideButtonLabel'; // NOTE: module id: 991642

// NOTE: module id: 687989
export default function Button({
  children,
  className,
  href,
  size = 'default',
  theme = 'light',
  icon = null,
  active = false,
  loading = false,
  disabled = false,
  onClick,
  ...props
}) {
  const sizeClasses = buttonSizes[size] ?? buttonSizes.default;
  const themeClasses = buttonThemes[theme] ?? buttonThemes.light;
  const isDisabled = loading || disabled;
  const handleLinkClick = useLinkClick(href, { onClick });
  const content = (
    <span className={cn(
      'pointer-events-none flex w-full items-center justify-center',
      'transition-colors duration-(--duration-quick) ease-(--ease-expo-out)',
      sizeClasses.content,
      themeClasses,
    )}>
      {icon && !loading ? (
        <span className="pointer-events-none mr-6 flex items-center">{icon}</span>
      ) : null}
      {loading ? (
        <InlineLoader size={size === 'xs' ? '14' : '18'} color="currentColor" />
      ) : (
        <SlideButtonLabel>{children}</SlideButtonLabel>
      )}
    </span>
  );
  const buttonClassName = cn(
    sizeClasses.text,
    'group inline-flex min-w-0 shrink-0 cursor-pointer items-center justify-center',
    'whitespace-nowrap outline-none',
    'transition-transform duration-(--duration-quick) ease-(--ease-back-out)',
    'hover:scale-[0.95] data-[active=true]:scale-[0.95] disabled:hover:scale-100',
    'focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2',
    'disabled:cursor-default',
    className,
  );
  const activeState = active ? 'true' : undefined;

  return href ? (
    <Link
      href={href}
      className={buttonClassName}
      data-active={activeState}
      aria-busy={loading || undefined}
      onClick={handleLinkClick}
      {...props}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      className={buttonClassName}
      data-active={activeState}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  );
}
