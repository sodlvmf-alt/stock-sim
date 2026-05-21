import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FomoSim · 무료 모의투자 시뮬레이터",
    template: "%s · FomoSim",
  },
  description:
    "무료 주식 모의투자·종목 연습 시뮬레이터. 가상머니 매매, 차트, 과거 구간 수익 계산. 주식추천·투자권유 아님, 교육용.",
  keywords: [
    "주식",
    "종목",
    "모의투자",
    "주식 시뮬레이터",
    "모의투자 게임",
    "주식 연습",
    "가상투자",
    "FOMO",
    "TSLL",
    "주식 차트",
  ],
  openGraph: {
    title: "FomoSim · 무료 주식 모의투자 시뮬레이터",
    description:
      "주식·종목 모의투자 연습, 차트, 과거 시뮬레이션. 교육용 무료 서비스.",
    url: siteUrl,
    siteName: "FomoSim",
    locale: "ko_KR",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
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
