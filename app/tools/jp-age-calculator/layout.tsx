import { Metadata } from "next";

export const metadata: Metadata = {
  title: "年齢計算 — 生年月日から年齢を計算 | CalcTools",
  description: "生年月日から年齢を計算。和暦入力・干支・星座・厄年チェック・数え年にも対応した無料オンラインツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-age-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
