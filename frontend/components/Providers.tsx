"use client";

import type { ReactNode } from "react";
import { PortalProvider } from "@/lib/PortalContext";

export function Providers({ children }: { children: ReactNode }) {
  return <PortalProvider>{children}</PortalProvider>;
}
