'use client';

import { useMemo } from 'react';
import { AnnnimateLogo } from '@/shared/brand/AnnnimateLogo';
import { FooterArtwork } from '@/shared/brand/FooterArtwork';
import NavLink from '@/components/navigations/NavLink';
import TransitionLink from '@/components/navigations/TransitionLink';
import NewsletterSignup, { NewsletterEyebrow } from '@/layout/newsletter/NewsletterSignup';
import { useCategories } from '@/hooks/useCategories';
import { translate } from '@/lib/i18n/translate';
import {
  kitsColumn,
  legalLinks,
  platformColumn,
  socialLinks,
} from '@/lib/config/marketingFooter.config';
import { AskAI } from '@/layout/footer/AskAI';
import { FooterAccordion } from '@/layout/footer/FooterAccordion';
import { FooterStatus } from '@/layout/footer/FooterStatus';
import { LandingDivider } from '@/layout/footer/LandingDivider';
import { StudioClock } from '@/layout/footer/StudioClock';

const socialIconLinkClass =
  'flex size-40 items-center justify-center text-foreground transition-colors lg:size-32 duration-(--duration-fast) ease-(--ease-expo-out) hover:text-foreground-muted';
const desktopNavColumnClass = 'hidden lg:col-span-2 lg:block';
const legalLinkClass = 'text-mono-sm -mx-12 -my-6 text-foreground';
const cookieButtonClass =
  'text-mono-sm inline-flex items-center text-foreground-muted transition-colors duration-300 ease-out hover:text-foreground';

function buildFooterColumns(categories) {
  return [
    platformColumn,
    {
      label: translate('common.footer.columns.library'),
      links: [
        { label: translate('common.footer.libraryLinks.allComponents'), href: '/animations' },
        ...categories.map((category) => ({
          label: category.name,
          href: `/animations?category=${category.slug}`,
        })),
        { label: translate('common.footer.libraryLinks.showcase'), href: '/showcase' },
      ],
    },
    kitsColumn,
  ];
}

function openCookiePreferences() {
  window.dispatchEvent(new CustomEvent('annnimate:open-cookie-preferences'));
}

function SocialLinkItem({ link }) {
  const { label, href, Icon } = link;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={socialIconLinkClass}
    >
      <Icon className="size-20" aria-hidden="true" />
    </a>
  );
}

function DesktopFooterColumn({ column, index }) {
  return (
    <nav
      aria-label={column.label}
      className={index === 0 ? `${desktopNavColumnClass} lg:col-start-7` : desktopNavColumnClass}
    >
      <p className="text-mono-sm mb-24 text-foreground-muted">{column.label}</p>
      <ul className="flex flex-col">
        {column.links.map((link) => (
          <li key={link.label}>
            <NavLink
              href={link.href}
              variant="nav"
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="text-body-sm -mx-12 text-foreground"
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function MarketingFooter({ latestAnimation }) {
  const categories = useCategories();
  const columns = useMemo(() => buildFooterColumns(categories), [categories]);
  const copyrightText = translate('common.footer.copyright', { year: new Date().getFullYear() });

  return (
    <footer
      data-theme="dark"
      className="annnimate-footer relative bg-background px-8 pb-8 lg:px-32 lg:pb-32"
    >
      <div
        data-theme="light"
        className="relative z-[20] overflow-hidden bg-background px-16 py-24 text-foreground lg:p-48"
      >
        <div className="mx-auto w-full max-w-[calc(var(--v2-max,1920px)-64px)] py-24">
          <div className="grid grid-cols-12 items-center gap-16">
            <div className="col-span-12 md:col-span-7">
              <FooterStatus latest={latestAnimation} />
            </div>
            <div className="col-span-12 md:col-span-5 md:justify-self-end">
              <div className="flex flex-wrap items-center gap-x-24 gap-y-12">
                <AskAI />
                <span className="hidden md:inline">
                  <StudioClock />
                </span>
              </div>
            </div>
          </div>
        </div>
        <LandingDivider />
        <div className="mx-auto w-full max-w-[calc(var(--v2-max,1920px)-64px)] py-32 lg:py-64">
          <div className="grid grid-cols-12 gap-16 gap-y-64">
            <div className="col-span-12 flex flex-col gap-32 lg:col-span-5">
              <TransitionLink href="/" aria-label="Annnimate home" className="inline-block w-fit">
                <AnnnimateLogo height={20} className="text-foreground" />
              </TransitionLink>
              <NewsletterSignup
                source="footer"
                idPrefix="footer"
                eyebrow={<NewsletterEyebrow />}
                inputSize="lg"
              />
              <div className="flex flex-wrap items-center gap-x-12 gap-y-16">
                {socialLinks.map((link) => (
                  <SocialLinkItem key={link.label} link={link} />
                ))}
                <NavLink href="/contact" variant="nav" className="text-mono-sm text-foreground">
                  {translate('common.footer.contact')}
                </NavLink>
              </div>
              <FooterArtwork
                fit="width"
                tone="muted"
                playOnView
                aria-hidden="true"
                className="mt-auto w-1/2 pt-32 lg:w-full"
              />
            </div>
            <div className="col-span-12 flex flex-col lg:hidden">
              {columns.map((column) => (
                <FooterAccordion key={column.label} label={column.label} links={column.links} />
              ))}
            </div>
            {columns.map((column, index) => (
              <DesktopFooterColumn key={column.label} column={column} index={index} />
            ))}
          </div>
        </div>
        <LandingDivider />
        <div className="mx-auto w-full max-w-[calc(var(--v2-max,1920px)-64px)] pt-24">
          <div className="flex flex-col items-start justify-between gap-12 md:flex-row md:items-center">
            <div className="text-mono-sm flex flex-wrap items-center gap-x-8 gap-y-4 text-foreground-muted">
              <span>{copyrightText}</span>
              <span className="opacity-40">·</span>
              <span>{translate('common.footer.builtBy')}</span>
              <NavLink
                href="https://good-fella.com"
                variant="nav"
                target="_blank"
                rel="noopener noreferrer"
                className={legalLinkClass}
              >
                {translate('common.footer.builtByName')}
              </NavLink>
            </div>
            <div className="flex flex-wrap items-center gap-x-32 gap-y-12">
              {legalLinks.map((link) => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  variant="nav"
                  className={legalLinkClass}
                >
                  {link.label}
                </NavLink>
              ))}
              <button type="button" onClick={openCookiePreferences} className={cookieButtonClass}>
                {translate('common.footer.cookiePreferences')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
