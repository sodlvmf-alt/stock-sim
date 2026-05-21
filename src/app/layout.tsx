import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fomosim.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FomoSim · 무료 모의투자 시뮬레이터",
    template: "%s · FomoSim",
  },
  description:
    "가상머니 1,000만 원으로 연습하는 주식 모의투자. 과거 구간 수익 시뮬레이션, 수익률 랭킹. 교육용 무료 서비스.",
  keywords: [
    "모의투자",
    "주식 시뮬레이터",
    "모의투자 게임",
    "FOMO",
    "가상투자",
    "TSLL 시뮬레이션",
  ],
  openGraph: {
    title: "FomoSim · 무료 모의투자 시뮬레이터",
    description: "가상머니로 연습하는 주식 모의투자 · 과거 시뮬레이션",
    url: siteUrl,
    siteName: "FomoSim",
    locale: "ko_KR",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
