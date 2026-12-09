import { Metadata } from "next";

export const metadata: Metadata = {
  title: "年次有給休暇計算 — 有給日数を自動計算 | CalcTools",
  description: "入社日から有給休暇の付与日数を自動計算。正社員・パートタイム対応。労働基準法に基づく年休計算ツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-paid-leave-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
