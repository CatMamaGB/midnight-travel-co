"use client";

import { useState } from "react";
import Link from "next/link";
import { PRIMARY_NAV_LINKS } from "@/lib/site";

export default function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-midnight/15 text-midnight transition-colors hover:border-midnight hover:bg-cloud"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        onClick={() => setIsOpen((current) => !current)}
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-t border-silver/40 bg-white shadow-lg"
        >
          <nav className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4">
            {PRIMARY_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-3 text-sm font-medium text-charcoal transition-colors hover:bg-cloud hover:text-midnight"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact?source=mobile-header"
              className="mt-2 inline-flex min-h-11 justify-center rounded-md bg-midnight px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-royal"
              onClick={() => setIsOpen(false)}
            >
              Start Planning My Trip
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
