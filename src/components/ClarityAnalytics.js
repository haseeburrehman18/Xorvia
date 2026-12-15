"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Clarity from "@microsoft/clarity";

const projectId =
  process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "ztlcmleq5v";

export default function ClarityAnalytics() {
  const pathname = usePathname();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || pathname === "/auth/google/callback") return;

    Clarity.init(projectId);
    initialized.current = true;
  }, [pathname]);

  return null;
}
