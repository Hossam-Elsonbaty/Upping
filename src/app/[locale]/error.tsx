"use client";

import { Logo } from "@/components/ui/Logo";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="container-shell py-24 text-center"><Logo centered /><h1 className="text-3xl font-bold">Something went wrong</h1><button type="button" onClick={reset} className="mt-6 min-h-11 rounded-full bg-green-900 px-6 text-sm font-bold text-sand-100">Try again</button></div>;
}
