import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Demo Sync · Karumi",
  description:
    "Unofficial Demo Sync prototype: spot PR UI changes that would break live product demos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${fraunces.variable}`}
        style={
          {
            fontFamily: "var(--font-body)",
            ["--font-display" as string]:
              "var(--font-fraunces), Fraunces, serif",
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
