import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Maternity Pay Calculator - Free Online | CalcTools",
  description: "Calculate Statutory Maternity Pay (SMP) in the UK. See weekly breakdown for 39 paid weeks plus total SMP entitlement.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
