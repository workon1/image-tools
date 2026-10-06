"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
export function GuideToolLink({
  href,
  guide,
  children,
}: {
  href: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} onClick={() => track("guide_to_tool_click", { guide, tool: href.slice(1) })}>
      {children}
    </Link>
  );
}
