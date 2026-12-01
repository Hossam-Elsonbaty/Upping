import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});
const arabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Upping",
  description: "A bilingual beauty store for every day.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning
      className={`${inter.variable} ${arabic.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: "(()=>{const locale=window.location.pathname.split('/')[1];if(locale==='ar'||locale==='en'){document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';}})();" }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
