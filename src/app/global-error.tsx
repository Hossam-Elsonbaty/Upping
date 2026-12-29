"use client";

import { Logo } from "@/components/ui/Logo";
import { display, inter } from "./fonts";
import "./globals.css";

export default function GlobalError({ reset }: { reset: () => void }) {
  const title = "Something went wrong";
  return (
    <html lang="en" className={`${display.variable} ${inter.variable}`}>
      <head><title>{title}</title></head>
      <body>
        <main style={{ padding: "4rem", textAlign: "center" }}>
          <Logo centered />
          <h1>{title}</h1>
          <button className="bg-green-900 text-sand-100" type="button" onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
