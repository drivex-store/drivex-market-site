import commonLocales from '@/lib/locales/common.json';
import landingLocales from '@/lib/locales/landing.json';
import pricingLocales from '@/lib/locales/pricing.json';
import kitsLocales from '@/lib/locales/kits.json';
import platformLocales from '@/lib/locales/platform.json';
import builtWithLocales from '@/lib/locales/built-with.json';
import faqLocales from '@/lib/locales/faq.json';
import starterPackLocales from '@/lib/locales/starter-pack.json';
import whatsNewLocales from '@/lib/locales/whats-new.json';
import contactLocales from '@/lib/locales/contact.json';
import seoLocales from '@/lib/locales/seo.json';
import affiliateLocales from '@/lib/locales/affiliate.json';
import packsLocales from '@/lib/locales/packs.json';
import studentsLocales from '@/lib/locales/students.json';
import affiliateV3Locales from '@/lib/locales/affiliate-v3.json';
import frameworksV3Locales from '@/lib/locales/frameworks-v3.json';
import homeV3Locales from '@/lib/locales/home-v3.json';
import kitsV3Locales from '@/lib/locales/kits-v3.json';
import packsV3Locales from '@/lib/locales/packs-v3.json';
import platformV3Locales from '@/lib/locales/platform-v3.json';
import pricingV3Locales from '@/lib/locales/pricing-v3.json';
import studentsV3Locales from '@/lib/locales/students-v3.json';

const locales = {
  common: commonLocales,
  landing: landingLocales,
  pricing: pricingLocales,
  kits: kitsLocales,
  platform: platformLocales,
  "built-with": builtWithLocales,
  faq: faqLocales,
  "starter-pack": starterPackLocales,
  "whats-new": whatsNewLocales,
  contact: contactLocales,
  seo: seoLocales,
  affiliate: affiliateLocales,
  packs: packsLocales,
  students: studentsLocales,
  "affiliate-v3": affiliateV3Locales,
  "frameworks-v3": frameworksV3Locales,
  "home-v3": homeV3Locales,
  "kits-v3": kitsV3Locales,
  "packs-v3": packsV3Locales,
  "platform-v3": platformV3Locales,
  "pricing-v3": pricingV3Locales,
  "students-v3": studentsV3Locales
};

export function translate(keyPath, variables) {
  const resolvedValue = keyPath.split(".").reduce((acc, currentKey) => {
    return acc == null ? acc : acc[currentKey];
  }, locales);

  if (resolvedValue == null) {
    return keyPath;
  }

  if (variables) {
    return String(resolvedValue).replace(/\{(\w+)\}/g, (match, varName) => {
      return variables[varName] != null ? String(variables[varName]) : match;
    });
  }

  return resolvedValue;
}

export { translate as t };
