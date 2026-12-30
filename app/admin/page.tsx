import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getStorageMode,
  listCmsWorkItems,
  readCmsAbout,
} from "@/lib/cms-storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const storage = getStorageMode();

  const [initialWork, initialAbout] = authed
    ? await Promise.all([listCmsWorkItems(), readCmsAbout()])
    : [
        [],
        {
          headline: "",
          bio: [""],
          quickFacts: [],
          principles: [],
          experience: [],
        },
      ];

  return (
    <AdminShell
      initialAuth={authed}
      isDev={process.env.NODE_ENV !== "production"}
      storage={storage}
      initialWork={initialWork}
      initialAbout={initialAbout}
    />
  );
}
