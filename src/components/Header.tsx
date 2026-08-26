import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import MobileNavigation from "@/components/MobileNavigation";
import { PRIMARY_NAV_LINKS } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 relative border-b border-silver/40 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="shrink-0">
          <BrandLogo showTagline={false} />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {PRIMARY_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-charcoal transition-colors hover:text-midnight"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/contact?source=header"
          className="hidden rounded-md bg-midnight px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-royal md:inline-flex"
        >
          Start Planning My Trip
        </Link>

        <MobileNavigation />
      </div>
    </header>
  );
}
