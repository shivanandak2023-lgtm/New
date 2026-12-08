import { Metadata } from "next";

export const metadata: Metadata = {
  title: "CPP Calculator (Canada) - Free Online | CalcTools",
  description: "Calculate Canada Pension Plan contributions and retirement benefits",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/canada-cpp-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
