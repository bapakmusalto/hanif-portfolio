import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAbout } from "@/lib/about";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageMode } from "@/lib/cms-storage";
import { getWork } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const storage = getStorageMode();

  return (
    <AdminShell
      initialAuth={authed}
      isDev={process.env.NODE_ENV !== "production"}
      storage={storage}
      initialWork={authed ? getWork() : []}
      initialAbout={
        authed
          ? getAbout()
          : {
              headline: "",
              bio: [""],
              quickFacts: [],
              principles: [],
              experience: [],
            }
      }
    />
  );
}
