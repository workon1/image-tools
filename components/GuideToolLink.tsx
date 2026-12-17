"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
export function GuideToolLink({
  href,
  guide,
  className,
  ariaLabel,
  children,
}: {
  href: string;
  guide: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={className}
      onClick={() => track("guide_to_tool_click", { guide, tool: href.slice(1) })}
    >
      {children}
    </Link>
  );
}
