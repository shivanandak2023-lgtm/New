import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Rental Yield Calculator - Free Online | CalcTools",
  description: "Free UK rental yield calculator. Calculate gross yield, net yield, annual profit, ROI, and buy-to-let mortgage cash flow for investment properties.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-rental-yield" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
