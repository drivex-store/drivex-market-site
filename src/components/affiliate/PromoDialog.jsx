'use client';

/*
 * Variable Mapping: e -> open, t -> onOpenChange, l -> media, r -> title,
 * m -> children, f -> facts, h -> primary, p -> secondary, g -> onAction,
 * A -> dismissLabel, v -> dialogRef, x -> externalLinkProps
 */
import { useRef } from 'react';
import { CloseIcon } from '@/shared/icons'; // NOTE: module id: 137410
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'; // NOTE: module id: 753145
import FactList from '@/components/ui/FactList'; // NOTE: module id: 567874
import { SecondaryButton } from '@/components/ui/SecondaryButton'; // NOTE: module id: 511757

// NOTE: module id: 634401
export function PromoDialog({
  open,
  onOpenChange,
  media,
  title,
  children,
  facts,
  primary,
  secondary,
  onAction,
  dismissLabel = 'Not now',
}) {
  const dialogRef = useRef(null);
  const externalLinkProps = (action) =>
    action?.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialogRef}
        showCloseButton={false}
        data-lenis-prevent={true}
        tabIndex={-1}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          dialogRef.current?.focus({ preventScroll: true });
        }}
        className="!rounded-none focus:outline-none !border-foreground/15 !bg-background !p-0 sm:!max-w-[560px] md:!max-w-[880px] max-h-[90vh] overflow-y-auto"
      >
        <DialogClose
          aria-label="Close"
          className="group/close absolute right-16 top-16 z-10 inline-flex size-40 items-center justify-center border border-foreground/15 bg-background text-foreground/70 transition-colors duration-(--duration-quick) ease-(--ease-expo-out) hover:border-foreground/40 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <CloseIcon className="size-18 transition-transform duration-(--duration-quick) ease-(--ease-back-out) group-hover/close:rotate-90" />
        </DialogClose>
        <div className="grid md:grid-cols-2">
          {media ? <div className="relative md:order-last">{media}</div> : null}
          <div className="flex flex-col gap-32 p-24 lg:gap-40 lg:p-40">
            <div className="flex flex-col gap-16">
              <DialogTitle className="text-h3 font-medium text-balance text-foreground">
                {title}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="text-body text-foreground-muted">{children}</div>
              </DialogDescription>
            </div>
            {facts?.length ? <FactList items={facts} /> : null}
            <div className="mt-auto flex flex-col gap-12">
              {primary ? (
                <Button
                  href={primary.href}
                  theme="brand"
                  className="w-full"
                  onClick={() => onAction?.('primary')}
                  {...externalLinkProps(primary)}
                >
                  {primary.label}
                </Button>
              ) : null}
              <div className="grid grid-cols-2 gap-12">
                {secondary ? (
                  <SecondaryButton
                    href={secondary.href}
                    fullWidth
                    onClick={() => onAction?.('secondary')}
                    {...externalLinkProps(secondary)}
                  >
                    {secondary.label}
                  </SecondaryButton>
                ) : null}
                <SecondaryButton
                  fullWidth
                  onClick={() => onOpenChange?.(false)}
                  className={secondary ? undefined : 'col-span-2'}
                >
                  {dismissLabel}
                </SecondaryButton>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
