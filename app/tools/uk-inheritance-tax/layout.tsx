import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Inheritance Tax Calculator - Free Online | CalcTools",
  description: "Calculate UK Inheritance Tax with nil-rate band, residence nil-rate band, and taper relief on gifts",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-inheritance-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
