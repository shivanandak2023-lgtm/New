import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK VAT Calculator - Free Online | CalcTools",
  description: "Free UK VAT calculator. Add or remove VAT at 20%, 5%, or 0% rates. Calculate net, VAT amount, and gross with flat rate scheme support for small businesses.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-vat-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
