'use client';

/*
 * Variable Mapping: e -> label, i -> links, o -> expanded, s -> setExpanded,
 * l -> contentRef, a -> iconRef, c -> verticalStrokeRef, h -> timelineRef
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import NavLink from '@/components/navigations/NavLink'; // NOTE: module id: 520237

// NOTE: module id: 297428
export function FooterAccordion({ label, links }) {
  const [expanded, setExpanded] = useState(false);
  const contentRef = useRef(null);
  const iconRef = useRef(null);
  const verticalStrokeRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    gsap.set(content, { height: 0, overflow: 'hidden', force3D: true });
    const timeline = gsap.timeline({
      paused: true,
      defaults: { duration: 0.5, ease: 'expo.inOut' },
    });
    timeline.to(content, { height: 'auto' }, 0);
    if (iconRef.current) timeline.to(iconRef.current, { rotation: -180 }, 0);
    if (verticalStrokeRef.current) {
      timeline.to(verticalStrokeRef.current, { opacity: 0, duration: 0.25, ease: 'power2.inOut' }, 0.1);
    }
    timelineRef.current = timeline;
    return () => timeline.kill();
  }, []);

  useEffect(() => {
    if (timelineRef.current) {
      if (expanded) timelineRef.current.play();
      else timelineRef.current.reverse();
    }
  }, [expanded]);

  return (
    <div className="border-b border-foreground/10 last:border-b-0">
      <button
        type="button"
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-16 py-20 text-left text-foreground transition-colors duration-300"
      >
        <span className="text-mono-sm">{label}</span>
        <svg
          ref={iconRef}
          className="h-12 w-12 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path ref={verticalStrokeRef} d="M8 1V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M1 8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
        </svg>
      </button>
      <div ref={contentRef}>
        <ul className="flex flex-col pb-20">
          {links.map((link) => (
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
      </div>
    </div>
  );
}
