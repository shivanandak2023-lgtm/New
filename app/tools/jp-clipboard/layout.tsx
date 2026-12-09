import { Metadata } from "next";
export const metadata: Metadata = {
  title: "オンラインクリップボード — テキスト＆ファイル共有 | CalcTools",
  description: "4桁のコードでデバイス間でテキスト、PDF、画像を簡単に共有。登録不要、アプリ不要の無料ツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-clipboard" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
