"use client";

import dynamic from "next/dynamic";

const AppRouter = dynamic(() => import("@/app/routes/app-router"), {
  ssr: false,
});

export default function ClientRouter() {
  return <AppRouter />;
}
