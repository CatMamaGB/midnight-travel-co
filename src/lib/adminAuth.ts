import { redirect } from "next/navigation";
import { auth, isAllowedAdminEmail } from "@/auth";

export async function getAdminSession() {
  const session = await auth();

  if (!isAllowedAdminEmail(session?.user?.email)) {
    return null;
  }

  return session;
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
