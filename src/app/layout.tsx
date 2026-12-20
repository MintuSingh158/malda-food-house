import type { Metadata } from "next";
import { Geist, Geist_Mono, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import DragonPreloader from "@/components/preloader/DragonPreloader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const masterChinese = localFont({
  src: "../../public/master-chinese.otf",
  variable: "--font-master-chinese",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Malda Food House — Pure Special Chinese",
  description: "Malda Food House — Pure Special Chinese",
};

const PRELOADER_SKIP_SCRIPT = `
try {
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  var isBackForward = nav && nav.type === "back_forward";
  var sameOriginRef = false;
  if (document.referrer) {
    try { sameOriginRef = new URL(document.referrer).origin === window.location.origin; } catch (e) {}
  }
  var hasSeen = sessionStorage.getItem("mfh_preloader_seen") === "1";
  var hasHash = Boolean(window.location.hash);
  if (hasSeen || isBackForward || sameOriginRef || hasHash) {
    document.documentElement.dataset.mfhSkipPreloader = "1";
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${montserrat.variable} ${masterChinese.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SKIP_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#380002] text-[#FFF8F0]">
        <DragonPreloader />
        {children}
      </body>
    </html>
  );
}
