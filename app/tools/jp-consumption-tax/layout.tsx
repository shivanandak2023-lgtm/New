import { Metadata } from "next";

export const metadata: Metadata = {
  title: "消費税計算機 — 税込・税抜価格を計算 | CalcTools",
  description: "消費税の税込・税抜価格を簡単計算。標準税率10%と軽減税率8%対応。複数品目の一括計算も可能な無料オンラインツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-consumption-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
