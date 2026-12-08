import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Capital Gains Tax Calculator - Free Online | CalcTools",
  description: "Free UK capital gains tax calculator for 2024-25. Calculate CGT on property and other assets with £3,000 annual exempt amount and correct tax rates.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-capital-gains-tax" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
