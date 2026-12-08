import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Currency Converter - Free Online | CalcTools",
  description: "Convert between 15+ world currencies with live approximate rates",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/currency-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
