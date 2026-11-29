/*
 * Variable Mapping: e -> barRef, t -> pathname, n -> scrollState, o -> setScrollState,
 * s -> isMenuOpen, l -> setMenuOpen, a -> headerTheme, c -> setHeaderTheme,
 * h -> scrollLocked, d -> readThemeAt, u -> transitionActive,
 * m -> headerState, f -> toggleMenu, p -> closeMenu
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const headerThemes = ['light', 'dark', 'brand'];

// NOTE: module id: 76624
export function useHeaderTheme(barRef) {
  const pathname = usePathname();
  const [scrollState, setScrollState] = useState('top');
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [headerTheme, setHeaderTheme] = useState('dark');
  const scrollLocked = useRef(false);

  const readThemeAt = useCallback((offset) => {
    const sections = document.querySelectorAll('main [data-theme]');
    if (sections.length === 0) return;
    const currentSection = Array.from(sections).find((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= offset && bounds.bottom > offset;
    });
    const theme = (currentSection ?? sections[0])?.dataset.theme;
    if (theme && headerThemes.includes(theme)) setHeaderTheme(theme);
  }, []);

  const transitionActive = useRef(false);

  useEffect(() => {
    let timer = 0;
    const handleTransition = (event) => {
      transitionActive.current = true;
      clearTimeout(timer);
      timer = setTimeout(() => transitionActive.current = false, 4000);
      setScrollState('top');
      const theme = event.detail?.theme;
      if (theme && headerThemes.includes(theme)) setHeaderTheme(theme);
    };
    window.addEventListener('anm:transition', handleTransition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('anm:transition', handleTransition);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!transitionActive.current) {
        setScrollState(window.scrollY > 50 ? 'scrolled' : 'top');
        if (barRef.current) readThemeAt(barRef.current.offsetTop);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [readThemeAt, barRef]);

  useEffect(() => {
    let disposed = false;
    transitionActive.current = false;
    const sync = () => {
      if (!disposed && barRef.current) {
        setScrollState(window.scrollY > 50 ? 'scrolled' : 'top');
        readThemeAt(barRef.current.offsetTop);
      }
    };
    const header = barRef.current?.closest('.v2-header');
    header?.classList.add('no-transition');
    sync();
    const frame = requestAnimationFrame(() => {
      sync();
      requestAnimationFrame(() => header?.classList.remove('no-transition'));
    });
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    const timer = setTimeout(() => observer.disconnect(), 800);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearTimeout(timer);
      header?.classList.remove('no-transition');
    };
  }, [pathname, readThemeAt, barRef]);

  const headerState = useMemo(() => isMenuOpen ? 'menuOpen' : scrollState, [isMenuOpen, scrollState]);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  useEffect(() => {
    if (isMenuOpen) {
      document.documentElement.classList.add('v2-scroll-locked');
      window.lenis?.stop?.();
      scrollLocked.current = true;
    } else if (scrollLocked.current) {
      document.documentElement.classList.remove('v2-scroll-locked');
      window.lenis?.start?.();
      scrollLocked.current = false;
    }
  }, [isMenuOpen]);

  return { scrollState, isMenuOpen, headerState, headerTheme, toggleMenu, closeMenu };
}
