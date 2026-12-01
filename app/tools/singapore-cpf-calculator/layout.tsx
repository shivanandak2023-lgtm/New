import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Singapore CPF Calculator - Free Online | CalcTools",
  description: "Calculate Singapore CPF contributions, OA/SA/MA allocation, and take-home pay by age group",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
