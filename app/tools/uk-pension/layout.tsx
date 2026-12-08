import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Pension Calculator - Free Online | CalcTools",
  description: "Project your UK pension pot at retirement with employer contributions and state pension",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-pension" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
