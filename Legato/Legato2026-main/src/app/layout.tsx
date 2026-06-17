import type { Metadata } from "next";
import { Inter, Noto_Serif_KR, Playfair_Display } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/design-system/logo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const notoSerifKr = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-noto-serif-kr",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Legato — 세대를 잇는 신뢰 인프라",
  description: "Korea's first trust-grade digital legacy platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ko"
      className={`${inter.variable} ${notoSerifKr.variable} ${playfair.variable}`}
    >
      <body>
        <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center px-6 py-4">
            <Link href="/" aria-label="Legato 홈으로 이동">
              <Logo size={32} />
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
