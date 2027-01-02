import type { Metadata } from "next";
import { Anybody, Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./polish.css";
import "./dna.css";
import "./forma.css";
import { Translate } from "@/components/ui/Prefs";

const display = Anybody({ variable: "--font-display", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FORMA Studio",
  description: "Independent digital creative studio: web, identity, video and strategy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html suppressHydrationWarning
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><script dangerouslySetInnerHTML={{__html:`try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dark"}catch{}`}}/>{children}<Translate/></body>
    </html>
  );
}
