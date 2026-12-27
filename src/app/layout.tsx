import type { Metadata } from "next";
import "./globals.css";

import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
config.autoAddCss = false;

import Header from "@/app/_components/Header";

export const metadata: Metadata = {
  title: "CafeNote | ゆるっとブログ",
  description: "Built to learn Next.js and modern web development.",
};

type Props = {
  children: React.ReactNode;
};

const RootLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <html lang="ja">
      <body className="relative flex min-h-screen flex-col text-[#43302b] antialiased">
        {/* ▼ 背景画像 ＋ 白飛び＆ぼかしオーバーレイ */}
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/cafe-bg.jpeg')" }}
        />
        <div className="absolute inset-0 -z-10 bg-[#fbf7f0]/70 backdrop-blur-sm" />

        <Header />
        <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
          {children}
        </div>
        <footer className="border-t border-amber-200/80 bg-[#fffdf9]/80 py-4 text-center text-xs text-amber-900/60">
          &copy; 2026 CafeNote. Have a nice coffee break.
        </footer>
      </body>
    </html>
  );
};

export default RootLayout;
