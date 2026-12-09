import { Metadata } from "next";
export const metadata: Metadata = {
  title: "干支・星座・血液型占い — 性格診断 | CalcTools",
  description: "生年月日から干支・星座を調べ、血液型と合わせた性格診断。干支早見表・相性チャート付き。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-zodiac-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
