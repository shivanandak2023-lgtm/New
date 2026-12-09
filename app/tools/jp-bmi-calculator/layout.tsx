import { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI計算 — 肥満度をチェック | CalcTools",
  description: "BMIと適正体重・美容体重・シンデレラ体重を計算。日本肥満学会（JASSO）の基準で肥満度を判定する無料オンラインツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-bmi-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
