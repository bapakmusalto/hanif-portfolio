"use client";

import { usePathname } from "next/navigation";
import { MinnowFooter } from "@/components/pixel/minnow-footer";
import { MoonFooter } from "@/components/pixel/moon-footer";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  if (pathname === "/work") {
    return <MoonFooter />;
  }
  return <MinnowFooter />;
}
