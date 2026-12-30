"use client";

import { useState } from "react";
import { site } from "@/lib/site";

export function CopyEmailButton({
  className = "",
}: {
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      className={`tap cursor-pointer border-2 border-ink px-4 font-mono text-[12px] uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-cream ${className}`}
    >
      {copied ? "Copied email ✓" : "Copy email"}
    </button>
  );
}
