'use client';

/*
 * Variable Mapping: r -> sizeClasses, e -> children, n -> className, a -> href,
 * p -> size, c -> icon, d -> onClick, h -> fullWidth, l -> type, u -> disabled,
 * f -> props, w -> ref, g -> handleLinkClick, y -> buttonClassName
 */
import { forwardRef } from 'react';
import Link from 'next/link'; // UNRESOLVED: a project Link wrapper may have been used.
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { useLinkClick } from '@/hooks/useLinkClick'; // NOTE: module id: 995289

const sizeClasses = {
  xs: 'h-24 lg:h-28 px-10 lg:px-12 text-accent-xs gap-6',
  sm: 'h-32 lg:h-40 px-12 lg:px-16 text-mono gap-8',
  default: 'h-40 lg:h-48 px-16 lg:px-20 text-mono gap-10',
};

// NOTE: module id: 511757
export const SecondaryButton = forwardRef(function (
  {
    children,
    className,
    href,
    size = 'default',
    icon = null,
    onClick,
    fullWidth = false,
    type = 'button',
    disabled = false,
    ...props
  },
  ref,
) {
  const handleLinkClick = useLinkClick(href, { onClick });
  const buttonClassName = cn(
    sizeClasses[size] ?? sizeClasses.default,
    'inline-flex items-center justify-center',
    'border border-foreground/15 bg-surface text-foreground',
    'transition-colors duration-(--duration-quick) ease-(--ease-expo-out)',
    'hover:bg-foreground/5',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2',
    fullWidth && 'w-full',
    className,
  );

  return href ? (
    <Link ref={ref} href={href} className={buttonClassName} onClick={handleLinkClick} {...props}>
      {icon ? <span className="pointer-events-none flex shrink-0 items-center">{icon}</span> : null}
      <span className="pointer-events-none">{children}</span>
    </Link>
  ) : (
    <button
      ref={ref}
      type={type}
      className={buttonClassName}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {icon ? <span className="pointer-events-none flex shrink-0 items-center">{icon}</span> : null}
      <span className="pointer-events-none">{children}</span>
    </button>
  );
});
