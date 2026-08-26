import Link from "next/link";
import { auth, isAllowedAdminEmail, signOut } from "@/auth";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/content", label: "Site Content" },
  { href: "/admin/audit", label: "Audit" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const isAdmin = isAllowedAdminEmail(session?.user?.email);

  return (
    <section className="min-h-screen bg-cloud">
      {isAdmin && (
        <div className="border-b border-silver/50 bg-midnight text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <nav className="flex flex-wrap gap-3">
              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-md border border-white/30 px-3 py-2 text-sm font-medium transition-colors hover:bg-white hover:text-midnight"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}
      {children}
    </section>
  );
}
