import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Maternity Pay Calculator - Free Online | CalcTools",
  description: "Calculate Statutory Maternity Pay (SMP) in the UK. See weekly breakdown for 39 paid weeks plus total SMP entitlement.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-maternity-pay" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
