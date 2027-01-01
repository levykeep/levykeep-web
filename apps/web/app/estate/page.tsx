import type { Metadata } from "next";
import { Suspense } from "react";
import { EstateView } from "@/components/estate-view";

export const metadata: Metadata = { title: "Estate" };

export default function EstatePage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <EstateView />
    </Suspense>
  );
}
