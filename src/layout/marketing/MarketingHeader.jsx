'use client';

/*
 * Variable Mapping: e -> latestAnimation, c -> pathname, h -> isStarterPage, u -> isV3Home,
 * p -> hasAccess, b -> isAuthenticated, w -> loading, y -> headerRef, T -> barRef,
 * R -> barContentRef, z -> navRef, C -> dropdownRef, A -> dropdownInnerRef,
 * M -> scrimRef, q -> panelRefs, H -> hoverTimer, O -> closeTimer, _ -> lastScrollY,
 * W -> activeKey, I -> setActiveKey, V -> activeKeyRef, F -> mobileOpen,
 * P -> setMobileOpen, D -> mobileGroup, $ -> setMobileGroup, U -> dropdownOpen,
 * B -> setDropdownOpen, Y -> marqueeShift, X -> setMarqueeShift, K -> headerTheme,
 * G -> scrollState, J -> offerLabel, Q -> padState, Z -> tintedBar,
 * ee -> categories, et -> items, er -> megaItems, ei -> previousKey, es -> pointer,
 * en -> clearHoverTimers, eo -> closeLater, el -> waitForPointer, ea -> hoverItem,
 * ec -> loadPreviews, eh -> setLoadPreviews, ed -> alignColumns
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
// UNRESOLVED: The linked logo component's name and original path are absent.
import { LogoLink } from '@/shared/brand/LogoLink'; // NOTE: module id: 635566
import NavLink from '@/components/navigations/NavLink'; // NOTE: module id: 520237
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { useBlackFridayOfferLabel } from '@/hooks/useBlackFridayOfferLabel'; // NOTE: module id: 335900
import { useCategories } from '@/hooks/useCategories'; // NOTE: module id: 87207
import { useUser } from '@/hooks/useUser'; // NOTE: module id: 201220
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
// UNRESOLVED: The image URL helper's name and original path are absent.
import { formatImageUrl } from '@/lib/utils/formatImageUrl'; // NOTE: module id: 632021
import { marketingNavItems } from '@/lib/config/marketingHeader.config'; // NOTE: module id: 76624
import { useHeaderTheme } from '@/hooks/useHeaderTheme'; // NOTE: module id: 76624
import { getTextLeft } from '@/lib/marketing/getTextLeft'; // NOTE: module id: 76624
import { isNavPathActive } from '@/lib/marketing/isNavPathActive'; // NOTE: module id: 76624
import { DesktopNavTrigger } from '@/layout/header/DesktopNavTrigger'; // NOTE: module id: 76624
import { MarketingMarquee } from '@/layout/header/MarketingMarquee'; // NOTE: module id: 76624
import { MobileNavGroup } from '@/layout/header/MobileNavGroup'; // NOTE: module id: 76624

// NOTE: module id: 76624
export default function MarketingHeader({ latestAnimation }) {
  const pathname = usePathname();
  const isStarterPage = pathname === '/starter-pack' || pathname === '/v3/starter-pack';
  const isV3Home = pathname === '/v3';
  const { hasAccess, isAuthenticated, loading } = useUser();
  const headerRef = useRef(null);
  const barRef = useRef(null);
  const barContentRef = useRef(null);
  const navRef = useRef(null);
  const dropdownRef = useRef(null);
  const dropdownInnerRef = useRef(null);
  const scrimRef = useRef(null);
  const panelRefs = useRef({});
  const hoverTimer = useRef(null);
  const closeTimer = useRef(null);
  const lastScrollY = useRef(0);
  const [activeKey, setActiveKey] = useState(null);
  const activeKeyRef = useRef(null);
  activeKeyRef.current = activeKey;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [marqueeShift, setMarqueeShift] = useState(0);
  const { headerTheme, scrollState } = useHeaderTheme(barRef);
  const offerLabel = useBlackFridayOfferLabel(translate);
  const padState = dropdownOpen || mobileOpen ? 'open' : scrollState === 'scrolled' ? 'scrolled' : 'top';
  const tintedBar = scrollState === 'scrolled' || mobileOpen || dropdownOpen;
  const categories = useCategories();
  const items = useMemo(() => {
    const categoryLinks = categories.map((category) => ({
      label: category.name,
      href: `/animations?category=${category.slug}`,
    }));
    return marketingNavItems.map((item) => item.mega?.columns ? {
      ...item,
      mega: {
        ...item.mega,
        columns: item.mega.columns.map((column) => {
          const expandedColumn = column.dynamic === 'categories' ? { ...column, links: categoryLinks } : column;
          return isAuthenticated ? expandedColumn : {
            ...expandedColumn,
            links: expandedColumn.links.filter((link) => link.href !== '/animations/saved'),
          };
        }),
      },
    } : item);
  }, [categories, isAuthenticated]);
  const megaItems = useMemo(() => items.filter((item) => item.mega), [items]);
  const previousKey = useRef(null);

  useLayoutEffect(() => {
    const oldKey = previousKey.current;
    if (oldKey === activeKey) return;
    previousKey.current = activeKey;
    const inner = dropdownInnerRef.current;
    const dropdown = dropdownRef.current;
    const scrim = scrimRef.current;
    if (!inner || !dropdown) return;

    const revealElements = [];
    megaItems.forEach((item) => {
      const panel = panelRefs.current[item.key];
      if (panel) {
        gsap.killTweensOf(panel);
        revealElements.push(...panel.querySelectorAll('[data-mm-reveal]'));
      }
    });
    gsap.killTweensOf([inner, scrim, ...revealElements]);

    if (activeKey === null) {
      let released = false;
      const oldPanel = oldKey ? panelRefs.current[oldKey] : null;
      if (oldPanel) gsap.to(oldPanel, { autoAlpha: 0, duration: 0.15, ease: 'power2.out' });
      gsap.to(inner, {
        height: 0,
        duration: 0.3,
        ease: 'expo.out',
        onUpdate: function () {
          if (!released && this.ratio >= 0.9) {
            released = true;
            setDropdownOpen(false);
          }
        },
        onComplete: () => {
          gsap.set(dropdown, { visibility: 'hidden', pointerEvents: 'none' });
          megaItems.forEach((item) => {
            const panel = panelRefs.current[item.key];
            if (panel) {
              gsap.set(panel, { visibility: 'hidden', opacity: 0, x: 0, pointerEvents: 'none' });
            }
          });
          if (!released) setDropdownOpen(false);
        },
      });
      gsap.to(scrim, { autoAlpha: 0, duration: 0.3, ease: 'expo.out' });
      return;
    }

    const panel = panelRefs.current[activeKey];
    if (!panel) return;
    const initialOpen = oldKey === null;
    const oldPanel = initialOpen ? null : panelRefs.current[oldKey];
    const direction = megaItems.findIndex((item) => item.key === activeKey) >=
      megaItems.findIndex((item) => item.key === oldKey) ? 1 : -1;
    setDropdownOpen(true);
    megaItems.forEach((item) => {
      const itemPanel = panelRefs.current[item.key];
      if (!itemPanel || itemPanel === oldPanel) return;
      const selected = item.key === activeKey;
      gsap.set(itemPanel, {
        visibility: selected ? 'visible' : 'hidden',
        opacity: +!!selected,
        x: 0,
        pointerEvents: selected ? 'auto' : 'none',
      });
    });
    gsap.set(dropdown, { visibility: 'visible', pointerEvents: 'auto' });
    gsap.to(inner, { height: panel.offsetHeight, duration: initialOpen ? 0.45 : 0.4, ease: 'expo.out' });
    gsap.to(scrim, { autoAlpha: 1, duration: 0.4, ease: 'expo.out' });

    const revealTargets = panel.querySelectorAll('[data-mm-reveal]');
    if (initialOpen) {
      gsap.fromTo(revealTargets, { y: 16, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out', stagger: 0.04, delay: 0.04,
      });
    } else {
      if (oldPanel) {
        gsap.set(oldPanel, { pointerEvents: 'none' });
        gsap.to(oldPanel, { autoAlpha: 0, x: -(16 * direction), duration: 0.2, ease: 'power2.out' });
      }
      gsap.fromTo(revealTargets, { x: 24 * direction, autoAlpha: 0 }, {
        x: 0, autoAlpha: 1, duration: 0.4, ease: 'expo.out', stagger: 0.03, delay: 0.06,
      });
    }
  }, [activeKey, megaItems]);

  useEffect(() => {
    if (!activeKey) {
      setMarqueeShift(0);
      return;
    }
    const frame = requestAnimationFrame(() => {
      const panel = panelRefs.current[activeKey];
      setMarqueeShift(panel ? panel.offsetHeight : 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [activeKey]);

  const clearHoverTimers = () => {
    clearTimeout(hoverTimer.current);
    clearTimeout(closeTimer.current);
  };
  const closeLater = () => {
    clearHoverTimers();
    closeTimer.current = setTimeout(() => setActiveKey(null), 100);
  };
  const pointer = useRef({ x: 0, y: 0, t: 0, v: 0 });

  useEffect(() => {
    const handlePointerMove = (event) => {
      const previous = pointer.current;
      const now = performance.now();
      const elapsed = now - previous.t;
      const speed = elapsed > 0 && elapsed < 100
        ? Math.hypot(event.clientX - previous.x, event.clientY - previous.y) / elapsed
        : 0;
      previous.v = 0.5 * previous.v + 0.5 * speed;
      previous.x = event.clientX;
      previous.y = event.clientY;
      previous.t = now;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const waitForPointer = (callback, startedAt = performance.now()) => {
    const previous = pointer.current;
    const now = performance.now();
    if (now - previous.t >= 45 || previous.v < 0.35 || now - startedAt >= 150) {
      callback();
    } else {
      hoverTimer.current = setTimeout(() => waitForPointer(callback, startedAt), 45);
    }
  };
  const hoverItem = (item) => {
    clearHoverTimers();
    if (item.mega) {
      if (activeKey !== item.key) waitForPointer(() => setActiveKey(item.key));
    } else if (activeKey) {
      waitForPointer(() => setActiveKey(null));
    }
  };
  const [loadPreviews, setLoadPreviews] = useState(false);

  useEffect(() => {
    if (activeKey) setLoadPreviews(true);
  }, [activeKey]);

  useEffect(() => {
    const handleKeyDown = (event) => event.key === 'Escape' && setActiveKey(null);
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setActiveKey(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleTransition = () => {
      clearTimeout(hoverTimer.current);
      clearTimeout(closeTimer.current);
      setActiveKey(null);
      setMobileOpen(false);
      headerRef.current?.classList.remove('is-hidden');
      document.documentElement.classList.remove('v2-header-hidden');
      lastScrollY.current = 0;
    };
    window.addEventListener('anm:transition', handleTransition);
    return () => window.removeEventListener('anm:transition', handleTransition);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const header = headerRef.current;
      if (!header) return;
      const scrollY = window.scrollY;
      if (activeKey) setActiveKey(null);
      let hidden = false;
      if (!mobileOpen && scrollY > 120) {
        hidden = scrollY > lastScrollY.current;
        header.classList.toggle('is-hidden', hidden);
      } else {
        header.classList.remove('is-hidden');
      }
      document.documentElement.classList.toggle('v2-header-hidden', hidden);
      lastScrollY.current = scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeKey, mobileOpen]);

  useEffect(() => () => {
    document.documentElement.classList.remove('v2-header-hidden');
  }, []);

  useEffect(() => () => clearHoverTimers(), []);

  const alignColumns = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    const triggers = Array.from(nav.children).filter((child) => child.tagName !== 'SPAN');
    Object.values(panelRefs.current).forEach((panel) => {
      const columns = panel ? Array.from(panel.querySelectorAll('[data-mm-col]')) : [];
      if (!columns.length) return;
      const anchorIndices = columns.length === 2 ? [0, 3] : [0, 2, 4];
      columns.forEach((column) => column.style.marginLeft = '0px');
      let left = columns[0].parentElement.getBoundingClientRect().left;
      columns.forEach((column, index) => {
        const trigger = triggers[anchorIndices[index]];
        const anchorLeft = trigger ? getTextLeft(trigger) : left + 48;
        const margin = Math.max(24 * !!index, anchorLeft - left);
        column.style.marginLeft = `${margin}px`;
        left += margin + column.getBoundingClientRect().width;
      });
    });
  }, []);

  useEffect(() => {
    alignColumns();
    document.fonts?.ready.then(alignColumns);
    window.addEventListener('resize', alignColumns);
    const observer = new ResizeObserver(() => activeKeyRef.current && alignColumns());
    document.querySelectorAll('[data-mm-col]').forEach((column) => observer.observe(column.parentElement));
    return () => {
      window.removeEventListener('resize', alignColumns);
      observer.disconnect();
    };
  }, [alignColumns]);

  useEffect(() => {
    if (!activeKey) return;
    alignColumns();
    let frame = requestAnimationFrame(() => frame = requestAnimationFrame(alignColumns));
    return () => cancelAnimationFrame(frame);
  }, [activeKey, alignColumns]);

  useEffect(() => {
    document.documentElement.classList.toggle('v2-scroll-locked', mobileOpen);
  }, [mobileOpen]);

  return (
    <>
      <header
        ref={headerRef}
        data-v2={true}
        data-theme={headerTheme}
        data-pad-state={isStarterPage ? 'top' : padState}
        style={{ top: 'var(--anm-ppp-offset, 0px)' }}
        className={cn('v2-header inset-x-0 top-0 z-[300] pt-[var(--v2-header-gap)]', isStarterPage ? 'absolute' : 'fixed')}
      >
        <div ref={barRef} className="v2-mm-bar">
          <div
            ref={barContentRef}
            className={cn(
              'v2-bar-padx v2-container flex h-full items-center justify-between transition-colors duration-300 ease-power3-out lg:grid lg:grid-cols-12 lg:gap-16',
              tintedBar ? (!isV3Home || mobileOpen || dropdownOpen ? 'bg-surface' : 'bg-background-muted') : 'bg-transparent',
            )}
          >
            <LogoLink className="lg:col-span-3" />
            {isStarterPage ? null : (
              <nav
                ref={navRef}
                onMouseEnter={() => {
                  clearHoverTimers();
                  setLoadPreviews(true);
                }}
                onMouseLeave={closeLater}
                className="relative hidden h-full items-center justify-center lg:col-span-4 lg:col-start-5 lg:flex"
              >
                {items.map((item) => item.mega ? (
                  <DesktopNavTrigger
                    key={item.key}
                    item={item}
                    href={item.triggerHref}
                    badge={item.badge}
                    active={activeKey === item.key || item.triggerHref && isNavPathActive(pathname, item.triggerHref)}
                    expanded={activeKey === item.key}
                    onMouseEnter={() => hoverItem(item)}
                    onClick={() => {
                      clearHoverTimers();
                      setActiveKey(null);
                    }}
                  />
                ) : (
                  <NavLink
                    key={item.key}
                    href={item.href}
                    variant="nav"
                    onMouseEnter={() => hoverItem(item)}
                    className={cn('text-mono h-full', isNavPathActive(pathname, item.href) ? 'text-foreground' : 'text-foreground-muted hover:text-foreground')}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            )}
            {isStarterPage ? null : (
              <div className="hidden items-center justify-end gap-20 lg:col-span-3 lg:col-start-10 lg:flex">
                {!loading && (
                  <NavLink href={hasAccess ? '/animations' : '/login'} variant="nav" className="text-mono text-foreground-muted hover:text-foreground">
                    {hasAccess ? translate('common.header.actions.account') : translate('common.header.actions.login')}
                  </NavLink>
                )}
                <Button href="/checkout?plan=solo&cycle=quarterly" size="sm" theme="brand">
                  {offerLabel || translate('common.header.actions.getAccess')}
                </Button>
              </div>
            )}
            {isStarterPage ? null : (
              <button
                type="button"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
                className="relative -mr-6 size-44 lg:hidden"
              >
                <span className={cn(
                  'absolute left-1/2 h-[1.5px] w-20 -translate-x-1/2 bg-foreground transition-transform duration-300',
                  mobileOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-[calc(50%-4px)]',
                )} />
                <span className={cn(
                  'absolute left-1/2 h-[1.5px] w-20 -translate-x-1/2 bg-foreground transition-transform duration-300',
                  mobileOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'top-[calc(50%+4px)]',
                )} />
              </button>
            )}
          </div>
        </div>
        <div ref={dropdownRef} className="v2-mm-dropdown" onMouseEnter={() => clearHoverTimers()} onMouseLeave={closeLater}>
          <div ref={dropdownInnerRef} className="v2-mm-dropdown-inner">
            {megaItems.map((item) => (
              <div
                key={item.key}
                ref={(element) => { panelRefs.current[item.key] = element; }}
                className="v2-mm-group"
              >
                <div className="grid grid-cols-12 gap-16 py-32">
                  <div data-mm-reveal={true} className="col-span-3 col-start-1 flex flex-col gap-16">
                    <p className="text-h4 text-foreground">{item.mega.intro.heading}</p>
                    <p className="text-body-sm text-foreground-muted">{item.mega.intro.text}</p>
                    <NavLink
                      href={item.mega.intro.cta.href}
                      onClick={() => setActiveKey(null)}
                      variant="nav"
                      className="text-mono-sm -mx-12 text-foreground"
                    >
                      {item.mega.intro.cta.label}
                    </NavLink>
                  </div>
                  <div className="col-span-5 col-start-4 flex">
                    {item.mega.columns.map((column) => (
                      <div key={column.label} data-mm-reveal={true} data-mm-col={true} className="flex shrink-0 flex-col">
                        <span className="text-mono-sm mb-8 text-foreground-muted">{column.label}</span>
                        {column.links.map((link) => (
                          <NavLink
                            key={link.label}
                            href={link.href}
                            variant="nav"
                            className="text-body-sm -mx-12 text-foreground"
                          >
                            {link.label}
                            {link.badge ? (
                              <span className="text-accent-2xs ml-8 inline-block bg-brand px-6 py-2 align-middle text-black">
                                {link.badge}
                              </span>
                            ) : null}
                          </NavLink>
                        ))}
                      </div>
                    ))}
                  </div>
                  {item.mega.featured ? (
                    <div data-mm-reveal={true} className="col-span-3 col-start-10">
                      <TransitionLink href={item.mega.featured.href} onClick={() => setActiveKey(null)} className="group flex flex-col gap-12">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-background-muted">
                          {loadPreviews ? (
                            <picture>
                              {item.mega.featured.image.avif ? (
                                <source srcSet={item.mega.featured.image.avif} type="image/avif" />
                              ) : null}
                              <img
                                src={item.mega.featured.image.jpg}
                                alt={item.mega.featured.image.alt}
                                className="block object-cover transition-transform duration-300 ease-(--ease-expo-out) group-hover:scale-[1.04] motion-reduce:transition-none"
                                style={{ width: '100%', height: '100%' }}
                              />
                            </picture>
                          ) : null}
                        </div>
                        <div className="flex flex-col gap-4">
                          <p className="text-body-sm text-foreground underline decoration-transparent underline-offset-4 transition-colors duration-200 ease-(--ease-expo-out) group-hover:decoration-foreground/40">
                            {item.mega.featured.title}
                          </p>
                        </div>
                      </TransitionLink>
                    </div>
                  ) : latestAnimation ? (
                    <div data-mm-reveal={true} className="col-span-3 col-start-10">
                      <TransitionLink href={`/animations/${latestAnimation.slug}`} onClick={() => setActiveKey(null)} className="group flex flex-col gap-12">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-background-muted">
                          {loadPreviews ? latestAnimation.preview_video_url ? (
                            <video
                              src={latestAnimation.preview_video_url}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="h-full w-full object-cover transition-transform duration-300 ease-(--ease-expo-out) group-hover:scale-[1.04] motion-reduce:transition-none"
                            />
                          ) : latestAnimation.preview_image_url ? (
                            <img
                              src={formatImageUrl(latestAnimation.preview_image_url, { width: 480 })}
                              alt=""
                              className="h-full w-full object-cover transition-transform duration-300 ease-(--ease-expo-out) group-hover:scale-[1.04] motion-reduce:transition-none"
                            />
                          ) : null : null}
                        </div>
                        <div className="flex flex-col gap-4">
                          <p className="text-mono-sm text-foreground-muted">{translate('common.header.latestComponentLabel')}</p>
                          <p className="text-body-sm text-foreground underline decoration-transparent underline-offset-4 transition-colors duration-200 ease-(--ease-expo-out) group-hover:decoration-foreground/40">
                            {latestAnimation.title}
                          </p>
                        </div>
                      </TransitionLink>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
        {isStarterPage || isV3Home ? null : (
          <MarketingMarquee scrolled={scrollState === 'scrolled'} shiftY={marqueeShift} />
        )}
        <div className="v2-mm-collapse group/panel v2-container absolute inset-x-0 top-full lg:hidden" data-open={mobileOpen} inert={!mobileOpen}>
          <div>
            <div data-lenis-prevent={true} className="h-[calc(100svh-var(--v2-header-h)-2*var(--v2-header-gap))] overflow-y-auto bg-surface">
              <div className="flex min-h-full flex-col px-16 pb-24 pt-8">
                {items.map((item, index) => (
                  <div
                    key={item.key}
                    style={{ '--i': index }}
                    className="translate-y-8 opacity-0 transition-[opacity,translate] duration-300 ease-(--ease-expo-out) group-data-[open=true]/panel:translate-y-0 group-data-[open=true]/panel:opacity-100 group-data-[open=true]/panel:delay-[calc(120ms+var(--i)*30ms)] motion-reduce:translate-y-0 motion-reduce:transition-none"
                  >
                    {item.mega ? (
                      <MobileNavGroup
                        item={item}
                        expanded={mobileGroup === item.key}
                        onToggle={() => setMobileGroup((group) => group === item.key ? null : item.key)}
                      />
                    ) : (
                      <TransitionLink href={item.href} className="text-h4 block border-b border-border-muted py-16 text-foreground">
                        {item.label}
                      </TransitionLink>
                    )}
                  </div>
                ))}
                <div className="mt-auto flex items-center justify-between gap-20 pt-32">
                  {!loading && (
                    <TransitionLink href={hasAccess ? '/animations' : '/login'} className="text-body py-12 text-foreground-muted">
                      {hasAccess ? translate('common.header.actions.account') : translate('common.header.actions.login')}
                    </TransitionLink>
                  )}
                  <Button href="/checkout?plan=solo&cycle=quarterly" size="sm" theme="brand">
                    {offerLabel || translate('common.header.actions.getAccess')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div ref={scrimRef} className="v2-mm-scrim" onClick={() => setActiveKey(null)} aria-hidden="true" />
      <div
        data-open={mobileOpen}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[290] bg-black/60 opacity-0 transition-opacity duration-300 ease-(--ease-expo-out) data-[open=true]:pointer-events-auto data-[open=true]:opacity-100 lg:hidden"
      />
    </>
  );
}
