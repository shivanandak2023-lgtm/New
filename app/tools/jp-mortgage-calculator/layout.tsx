import { Metadata } from "next";
export const metadata: Metadata = {
  title: "住宅ローン計算 — 返済シミュレーション | CalcTools",
  description: "住宅ローンの月々の返済額をシミュレーション。ボーナス払い・繰上返済・金利比較に対応した無料計算ツール。",
  alternates: { canonical: "https://icalctools.com/tools/jp-mortgage-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
