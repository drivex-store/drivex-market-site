'use client';

// Variable Mapping: u -> href, e -> onClick, n -> children, l -> props, i -> ref, a -> handleClick
import { forwardRef } from 'react';
import Link from 'next/link'; // UNRESOLVED: Module 522016 may have been a project Link wrapper.
import { useLinkClick } from '@/hooks/useLinkClick'; // NOTE: module id: 995289

// NOTE: module id: 101836
const TransitionLink = forwardRef(function ({ href, onClick, children, ...props }, ref) {
  const handleClick = useLinkClick(href, { onClick });
  return <Link ref={ref} href={href} onClick={handleClick} {...props}>{children}</Link>;
});

// NOTE: module id: 101836
export default TransitionLink;
