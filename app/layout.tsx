import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";

const sans = Noto_Sans_KR({ weight: ["300", "400", "500", "700"], variable: "--font-sans", preload: false });
const serif = Noto_Serif_KR({ weight: ["600"], variable: "--font-serif", preload: false });

export const metadata: Metadata = {
  title: "오이마켓 · 오늘의 이웃",
  description: "쓰지 않는 물건을 동료에게. 팔지 않고, 건넵니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <div className="app">{children}</div>
      </body>
    </html>
  );
}
