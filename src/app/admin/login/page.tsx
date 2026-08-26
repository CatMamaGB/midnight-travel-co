import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { getAdminSession } from "@/lib/adminAuth";

export const metadata: Metadata = {
  title: "Admin Login",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAdminSession();
  const { error } = await searchParams;

  if (session) {
    redirect("/admin");
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-16">
      <div className="w-full rounded-2xl bg-white p-8 shadow-sm">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-royal">
          Admin Portal
        </p>
        <h1 className="mb-4 text-4xl font-semibold tracking-tight text-midnight">
          Sign in with Google
        </h1>
        <p className="mb-8 leading-8 text-charcoal/80">
          Use the approved Google account to manage blogs, inquiries, and editable site content.
        </p>
        {error && (
          <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            This Google account is not authorized for the admin portal.
          </p>
        )}
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/admin" });
          }}
        >
          <button
            type="submit"
            className="inline-flex w-full justify-center rounded-md bg-midnight px-5 py-3 font-medium text-white transition-colors hover:bg-royal"
          >
            Continue with Google
          </button>
        </form>
      </div>
    </main>
  );
}
