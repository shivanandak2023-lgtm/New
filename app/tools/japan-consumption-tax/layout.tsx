import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Japan Consumption Tax - Free Online | CalcTools",
  description: "Calculate Japanese consumption tax with standard 10% and reduced 8% rates",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
