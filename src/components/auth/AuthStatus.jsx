'use client';

/*
 * Variable Mapping: e -> images, t -> icon, i -> heading, c -> body,
 * u -> detail, f -> primary, m -> secondary, h -> footer, x -> children
 */
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import Reveal from '@/components/animations/Reveal'; // NOTE: module id: 460391
import { LogoLink } from '@/shared/brand/LogoLink'; // NOTE: module id: 635566
import NavLink from '@/components/navigations/NavLink'; // NOTE: module id: 520237
import { AuthSecondaryAction } from '@/components/auth/AuthSecondaryAction'; // NOTE: module id: 430550
import { AuthStatusGrid } from '@/components/auth/AuthStatusGrid'; // NOTE: module id: 430550

// NOTE: module id: 430550
export { EmailSentDetails } from '@/components/auth/EmailSentDetails'; // NOTE: module id: 430550

// NOTE: module id: 430550
export { AuthStatusSteps } from '@/components/auth/AuthStatusSteps'; // NOTE: module id: 430550

// NOTE: module id: 430550
export function AuthStatus({
  images = [], icon = null, heading, body, detail = null,
  primary = null, secondary = null, footer = null, children = null,
}) {
  return (
    <div className="relative min-h-screen bg-background">
      <AuthStatusGrid images={images} />
      <Reveal className="relative flex min-h-screen flex-col gap-16 p-24 md:p-40" stagger={0.08}>
        <div className="flex items-center">
          <LogoLink />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[26rem] border border-foreground/15 bg-background p-32">
            {icon && <div className="mb-24 flex justify-center text-foreground-muted">{icon}</div>}
            <header className="mb-24 text-center">
              <h1 className="text-h3 m-0 text-foreground">{heading}</h1>
              {body && <p className="text-body-sm mt-12 text-foreground-reading">{body}</p>}
            </header>
            {detail && <div className="mb-24">{detail}</div>}
            {children}
            {(primary || secondary) && (
              <div className="flex flex-col gap-12">
                {primary && (
                  <Button
                    href={primary.href}
                    onClick={primary.onClick}
                    type={primary.href ? undefined : 'button'}
                    theme="brand"
                    size="sm"
                    className="w-full"
                    loading={primary.loading}
                    disabled={primary.disabled}
                  >
                    {primary.label}
                  </Button>
                )}
                {secondary && secondary.href ? (
                  <AuthSecondaryAction as="a" href={secondary.href} target={secondary.target} rel={secondary.rel} icon={secondary.icon}>
                    {secondary.label}
                  </AuthSecondaryAction>
                ) : secondary ? (
                  <AuthSecondaryAction onClick={secondary.onClick} icon={secondary.icon}>
                    {secondary.label}
                  </AuthSecondaryAction>
                ) : null}
              </div>
            )}
          </div>
        </div>
        <p className="text-center">
          <span className="text-mono-sm inline-block bg-background/85 px-16 py-8 text-foreground-muted">
            {footer || (
              <>
                {'Something off?'}
                {' '}
                <NavLink href="mailto:julian@annnimate.com" inline className="text-foreground">
                  Reply to any of our emails
                </NavLink>
                {' '}
                {'and we sort it by hand.'}
              </>
            )}
          </span>
        </p>
      </Reveal>
    </div>
  );
}
