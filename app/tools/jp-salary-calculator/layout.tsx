import { Metadata } from "next";

export const metadata: Metadata = {
  title: "給与手取り計算 — 年収から手取りを計算 | CalcTools",
  description: "年収から手取り額を計算。健康保険・厚生年金・雇用保険・所得税・住民税を自動計算する無料オンラインツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-salary-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
