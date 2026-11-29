// Variable Mapping: k -> platformColumn, j -> kitsColumn, N -> socialLinks, S -> legalLinks
import { XLogo } from '@phosphor-icons/react';
import { LinkedinLogo } from '@phosphor-icons/react';
import { InstagramLogo } from '@phosphor-icons/react';
import { GithubLogo } from '@phosphor-icons/react';
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682

// NOTE: module id: 297428
export const platformColumn = {
  label: translate('common.footer.columns.platform'),
  links: [
    {
      label: translate('common.footer.platformLinks.howItWorks'),
      href: '/platform',
    },
    {
      label: translate('common.footer.platformLinks.documentation'),
      href: '/docs',
    },
    {
      label: translate('common.footer.platformLinks.mcpServer'),
      href: '/docs/guides/mcp',
    },
    {
      label: translate('common.footer.platformLinks.learnGsap'),
      href: '/learn',
    },
    {
      label: translate('common.footer.platformLinks.freeTools'),
      href: '/tools',
    },
    {
      label: translate('common.footer.platformLinks.compare'),
      href: '/compare',
    },
    {
      label: translate('common.footer.platformLinks.stateOfWebAnimation'),
      href: '/state-of-web-animation',
    },
    {
      label: translate('common.footer.platformLinks.changelog'),
      href: '/changelog',
    },
    {
      label: translate('common.footer.platformLinks.roadmap'),
      href: '/roadmap',
    },
    {
      label: translate('common.footer.platformLinks.pricing'),
      href: '/pricing',
    },
    {
      label: translate('common.footer.platformLinks.faqs'),
      href: '/faq',
    },
    {
      label: translate('common.footer.platformLinks.affiliates'),
      href: '/affiliate',
    },
  ],
};

// NOTE: module id: 297428
export const kitsColumn = {
  label: translate('common.footer.columns.kits'),
  links: [
    {
      label: translate('common.footer.kitsLinks.seeTheKits'),
      href: '/kits',
    },
    {
      label: translate('common.footer.kitsLinks.whatAKitIs'),
      href: '/kits',
    },
    {
      label: translate('common.footer.kitsLinks.kitVsLibrary'),
      href: '/kits',
    },
  ],
};

// NOTE: module id: 297428
export const socialLinks = [
  {
    label: 'X',
    href: 'https://x.com/juli_fella',
    Icon: XLogo,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/julianfella/',
    Icon: LinkedinLogo,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/goodfelladesign/',
    Icon: InstagramLogo,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/GoodFellaStudio',
    Icon: GithubLogo,
  },
];

// NOTE: module id: 297428
export const legalLinks = [
  {
    label: translate('common.footer.legalLinks.privacy'),
    href: '/privacy',
  },
  {
    label: translate('common.footer.legalLinks.terms'),
    href: '/terms',
  },
  {
    label: translate('common.footer.legalLinks.cookies'),
    href: '/cookies',
  },
  {
    label: translate('common.footer.legalLinks.refund'),
    href: '/refund',
  },
];
