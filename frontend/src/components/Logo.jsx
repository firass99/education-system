import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Academia mark: an "A" whose crossbar is an open book, with an amber spark.
 * Same drawing as public/favicon.svg and the app icons.
 */
export function LogoMark({ className = 'h-9 w-9', light = false }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={light ? '#ffffff' : '#4f46e5'} />
      <g fill="none" stroke={light ? '#4f46e5' : '#ffffff'} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 24.5 16 7.8l7.5 16.7" strokeWidth="2.6" />
        <path d="M11.2 19c1.7-1 3.4-1 4.8.3 1.4-1.3 3.1-1.3 4.8-.3" strokeWidth="2.3" />
      </g>
      <circle cx="24.6" cy="7.4" r="2.4" fill="#fbbf24" />
    </svg>
  );
}

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="Academia, accueil">
      <LogoMark light={light} />
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
        Academia<span className="text-amber-400">.</span>
      </span>
    </Link>
  );
}
